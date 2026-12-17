export interface AiHistoryItem {
  role: 'user' | 'model';
  text: string;
}

export interface AiCallResult {
  ok: boolean;
  text?: string;
  model?: string;
  status?: number;
  errorMessage?: string;
  /** True when an actual remote call (Serverless or direct Gemini REST) was attempted with a key or active endpoint */
  attemptedRemote?: boolean;
}

export interface SmartTranslationResult {
  ok: boolean;
  vietnamese?: string;
  ipa?: string;
  partOfSpeech?: string;
  shortNote?: string;
  model?: string;
  status?: number;
  errorMessage?: string;
}

interface GeminiModelEntry {
  name?: string;
  supportedGenerationMethods?: string[];
}

const PRIMARY_MODEL = 'gemini-3.8-flash';
const RETRY_DELAYS_MS = [800, 1600];
const MODEL_CACHE_TTL_MS = 12 * 60 * 1000; // 12 minutes
const MAX_FALLBACK_MODELS = 3;

const NON_TEXT_MODEL_RE = /(?:image|tts|audio|live|embedding|aqa|robotics|vision)/i;

// Module-level client memory cache for dynamically discovered fallback flash/flash-lite models
const clientDiscoveredModelsCache = new Map<string, { models: string[]; expiresAt: number }>();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getKeyFingerprint(apiKey: string): string {
  return apiKey.length > 10 ? `${apiKey.slice(0, 6)}:${apiKey.slice(-4)}` : apiKey;
}

function parseModelVersion(modelName: string): { major: number; minor: number } {
  const match = modelName.match(/gemini-(\d+)(?:\.(\d+))?/i);
  if (!match) return { major: 0, minor: 0 };
  return {
    major: Number(match[1]) || 0,
    minor: Number(match[2]) || 0,
  };
}

function scoreDiscoveredModel(modelName: string): number {
  const lower = modelName.toLowerCase();
  const { major, minor } = parseModelVersion(lower);
  let score = major * 1000 + minor * 100;

  if (!lower.includes('exp') && !lower.includes('preview')) {
    score += 20;
  } else if (lower.includes('preview')) {
    score += 10;
  }

  if (lower.includes('flash-lite')) {
    score += 5;
  } else if (lower.includes('flash')) {
    score += 8;
  }

  // Deprioritize older/deprecated 2.0/2.5 models when newer versions exist
  if (lower === 'gemini-2.0-flash' || lower.startsWith('gemini-2.0-')) {
    score -= 200;
  } else if (lower === 'gemini-2.5-flash') {
    score -= 10;
  }

  return score;
}

export function extractGeminiResponseText(parsed: Record<string, unknown> | null): {
  text: string;
  finishReason?: string;
} {
  if (!parsed) return { text: '' };

  // 1. Standard generateContent API: iterate all parts, skip thought: true
  const candidates = parsed.candidates as
    | Array<{
        finishReason?: string;
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>
    | undefined;

  const firstCandidate = candidates?.[0];
  const parts = firstCandidate?.content?.parts;
  if (Array.isArray(parts)) {
    const visibleParts: string[] = [];
    for (const part of parts) {
      if (!part || part.thought === true) continue;
      if (typeof part.text === 'string' && part.text.length > 0) {
        visibleParts.push(part.text);
      }
    }
    const joined = visibleParts.join('').trim();
    if (joined) {
      return { text: joined, finishReason: firstCandidate?.finishReason };
    }
  }

  // 2. Graceful support for Interactions API `outputs`
  const outputs = parsed.outputs as
    | Array<{ type?: string; text?: string; thought?: boolean; content?: string }>
    | undefined;
  if (Array.isArray(outputs)) {
    const outputTexts: string[] = [];
    for (const item of outputs) {
      if (!item || item.thought === true || item.type === 'thought') continue;
      if (typeof item.text === 'string' && item.text.length > 0) {
        outputTexts.push(item.text);
      } else if (typeof item.content === 'string' && item.content.length > 0) {
        outputTexts.push(item.content);
      }
    }
    const joined = outputTexts.join('').trim();
    if (joined) {
      return { text: joined, finishReason: firstCandidate?.finishReason };
    }
  }

  return { text: '', finishReason: firstCandidate?.finishReason };
}

async function discoverClientFallbackFlashModels(apiKey: string): Promise<string[]> {
  const cacheKey = getKeyFingerprint(apiKey);
  const now = Date.now();
  const cached = clientDiscoveredModelsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.models;
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) {
      return [];
    }

    const data = (await res.json()) as { models?: GeminiModelEntry[] };
    const entries = Array.isArray(data?.models) ? data.models : [];

    const candidates = entries
      .filter((entry) => {
        const methods = entry.supportedGenerationMethods;
        if (!Array.isArray(methods) || !methods.includes('generateContent')) return false;
        const shortName = (entry.name || '').replace(/^models\//i, '').trim();
        if (!shortName) return false;
        const lower = shortName.toLowerCase();
        if (!lower.includes('flash')) return false;
        if (NON_TEXT_MODEL_RE.test(lower)) return false;
        return true;
      })
      .map((entry) => (entry.name || '').replace(/^models\//i, '').trim());

    const uniqueSorted = Array.from(new Set(candidates)).sort(
      (a, b) => scoreDiscoveredModel(b) - scoreDiscoveredModel(a)
    );

    clientDiscoveredModelsCache.set(cacheKey, {
      models: uniqueSorted,
      expiresAt: now + MODEL_CACHE_TTL_MS,
    });
    return uniqueSorted;
  } catch {
    return [];
  }
}

function getClientFallbackKey(userApiKey?: string): string {
  const fromUser = userApiKey?.trim();
  if (fromUser) return fromUser;
  const envKey = (import.meta.env?.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  return envKey || '';
}

function buildTranslatePrompt(text: string, contextSentence?: string): string {
  const ctx = contextSentence && contextSentence !== text ? ` (Context: "${contextSentence}")` : '';
  return [
    'Translate the selected English word or academic phrase into concise Vietnamese for a UEH university student.',
    'Return STRICTLY a valid JSON object with exact keys: {"vietnamese": "...", "ipa": "...", "partOfSpeech": "...", "shortNote": "..."}.',
    '- "vietnamese": concise, natural Vietnamese meaning (2-14 words).',
    '- "ipa": standard IPA transcription if single word or short term, otherwise "".',
    '- "partOfSpeech": e.g. "n.", "v.", "adj.", "adv.", "noun phrase", "collocation".',
    '- "shortNote": 1 brief Vietnamese academic usage note (under 16 words).',
    'Do NOT wrap in markdown code fences.',
    `Input: "${text}"${ctx}`,
  ].join('\n');
}

function isFallbackEligibleStatus(status?: number): boolean {
  return status === 503 || status === 404 || status === 429 || status === 502;
}

async function callGeminiDirectFromClient(params: {
  prompt: string;
  systemInstruction?: string;
  history?: AiHistoryItem[];
  mode?: 'chat' | 'translate' | 'test';
  apiKey: string;
}): Promise<AiCallResult> {
  const { apiKey, mode = 'chat' } = params;

  let effectivePrompt = params.prompt;
  let generationConfig: Record<string, unknown> = {
    temperature: 0.45,
    maxOutputTokens: 1200,
  };

  if (mode === 'test') {
    effectivePrompt = 'Reply with the single word: OK';
    generationConfig = { temperature: 0, maxOutputTokens: 256 };
  } else if (mode === 'translate') {
    generationConfig = {
      temperature: 0.2,
      maxOutputTokens: 512,
      responseMimeType: 'application/json',
    };
  }

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  if (Array.isArray(params.history) && mode === 'chat') {
    for (const h of params.history.slice(-8)) {
      if (!h.text?.trim()) continue;
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text.trim() }],
      });
    }
  }
  contents.push({
    role: 'user',
    parts: [{ text: effectivePrompt }],
  });

  const payload: Record<string, unknown> = {
    contents,
    generationConfig,
  };

  if (params.systemInstruction?.trim() && mode === 'chat') {
    payload.systemInstruction = {
      parts: [{ text: params.systemInstruction.trim() }],
    };
  }

  const invokeModelOnce = async (model: string): Promise<AiCallResult> => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const raw = await res.text();
    let data: Record<string, unknown> | null = null;
    try {
      data = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const errObj = data?.error as { message?: string } | undefined;
      return {
        ok: false,
        model,
        status: res.status,
        errorMessage: errObj?.message || `Gemini REST HTTP ${res.status}`,
        attemptedRemote: true,
      };
    }

    const { text, finishReason } = extractGeminiResponseText(data);

    if (!text) {
      return {
        ok: false,
        model,
        status: 502,
        errorMessage: finishReason
          ? `Gemini API (${model}) trả về nội dung rỗng (finishReason: ${finishReason}).`
          : `Gemini API (${model}) trả về nội dung rỗng.`,
        attemptedRemote: true,
      };
    }

    return {
      ok: true,
      text,
      model,
      status: 200,
      attemptedRemote: true,
    };
  };

  const invokeModelWithRetry = async (model: string): Promise<AiCallResult> => {
    let lastResult = await invokeModelOnce(model);

    for (let retryIdx = 0; retryIdx < RETRY_DELAYS_MS.length; retryIdx += 1) {
      if (lastResult.ok) return lastResult;
      if (lastResult.status !== 503 && lastResult.status !== 429) {
        return lastResult;
      }
      await sleep(RETRY_DELAYS_MS[retryIdx]);
      lastResult = await invokeModelOnce(model);
    }

    return lastResult;
  };

  try {
    const triedModels = new Set<string>([PRIMARY_MODEL]);
    let result = await invokeModelWithRetry(PRIMARY_MODEL);

    if (result.ok || !isFallbackEligibleStatus(result.status)) {
      return result;
    }

    const discovered = await discoverClientFallbackFlashModels(apiKey);
    let fallbackAttempts = 0;

    for (const candidateModel of discovered) {
      if (triedModels.has(candidateModel)) continue;
      if (fallbackAttempts >= MAX_FALLBACK_MODELS) break;

      triedModels.add(candidateModel);
      fallbackAttempts += 1;

      result = await invokeModelWithRetry(candidateModel);
      if (result.ok || !isFallbackEligibleStatus(result.status)) {
        return result;
      }
    }

    return result;
  } catch (err) {
    return {
      ok: false,
      status: 0,
      errorMessage: err instanceof Error ? err.message : 'Lỗi kết nối mạng tới Gemini API.',
      attemptedRemote: true,
    };
  }
}

async function postToServerlessOrFallback(params: {
  prompt: string;
  context?: string;
  systemInstruction?: string;
  history?: AiHistoryItem[];
  mode: 'chat' | 'translate' | 'test';
  userApiKey?: string;
}): Promise<AiCallResult> {
  const clientKey = getClientFallbackKey(params.userApiKey);

  // ALWAYS try POST /api/ai first (on Vercel, GEMINI_API_KEY lives in server env!)
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: params.prompt,
        context: params.context,
        systemInstruction: params.systemInstruction,
        history: params.history,
        mode: params.mode,
        userApiKey: clientKey || undefined,
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.toLowerCase().includes('application/json');

    if (isJson) {
      const data = (await res.json()) as {
        ok?: boolean;
        fromServerless?: boolean;
        text?: string;
        model?: string;
        status?: number;
        errorMessage?: string;
      };

      // Confirmed response from our Vercel Serverless handler
      if (data && (data.fromServerless || typeof data.ok === 'boolean')) {
        if (data.ok && data.text) {
          return {
            ok: true,
            text: data.text,
            model: data.model || PRIMARY_MODEL,
            status: 200,
            attemptedRemote: true,
          };
        }
        return {
          ok: false,
          status: data.status || res.status || 500,
          errorMessage: data.errorMessage || `Lỗi máy chủ AI (HTTP ${res.status})`,
          attemptedRemote: true,
        };
      }
    }

    // If /api/ai returned 404 or non-JSON (e.g., local Vite `npm run dev` without Vercel CLI), fall through to direct client REST
    if (res.status !== 404 && isJson) {
      return {
        ok: false,
        status: res.status,
        errorMessage: `API trả về HTTP ${res.status}`,
        attemptedRemote: true,
      };
    }
  } catch {
    // Network error reaching /api/ai in local dev -> fall through to direct client REST fallback
  }

  // Fallback for local Vite dev without `/api/ai` serverless runtime
  if (!clientKey) {
    return {
      ok: false,
      status: 401,
      errorMessage:
        'Chưa có Gemini API Key (môi trường local không có /api/ai serverless — hãy dán khóa trong ⚙️ Cài đặt).',
      attemptedRemote: false,
    };
  }

  return callGeminiDirectFromClient({
    prompt:
      params.mode === 'translate'
        ? buildTranslatePrompt(params.prompt, params.context)
        : params.prompt,
    systemInstruction: params.systemInstruction,
    history: params.history,
    mode: params.mode,
    apiKey: clientKey,
  });
}

export async function checkAiServerStatus(): Promise<{
  endpointAvailable: boolean;
  hasServerKey: boolean;
}> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'status' }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.toLowerCase().includes('application/json')) {
      return { endpointAvailable: false, hasServerKey: false };
    }
    const data = (await res.json()) as { ok?: boolean; hasServerKey?: boolean };
    return {
      endpointAvailable: Boolean(data?.ok),
      hasServerKey: Boolean(data?.hasServerKey),
    };
  } catch {
    return { endpointAvailable: false, hasServerKey: false };
  }
}

export async function testGeminiConnection(userApiKey?: string): Promise<AiCallResult> {
  const clientKey = getClientFallbackKey(userApiKey);
  const res = await postToServerlessOrFallback({
    prompt: 'OK',
    mode: 'test',
    userApiKey: clientKey,
  });
  return res;
}

export async function askFoxyAi(params: {
  prompt: string;
  contextText?: string;
  systemInstruction?: string;
  history?: AiHistoryItem[];
  userApiKey?: string;
}): Promise<AiCallResult> {
  const fullPrompt = params.contextText?.trim()
    ? `${params.prompt.trim()}\n\n[Ngữ cảnh / Bài làm đính kèm]:\n${params.contextText.trim()}`
    : params.prompt.trim();

  return postToServerlessOrFallback({
    prompt: fullPrompt,
    systemInstruction: params.systemInstruction,
    history: params.history,
    mode: 'chat',
    userApiKey: params.userApiKey,
  });
}

function parseJsonTranslation(rawText: string): {
  vietnamese?: string;
  ipa?: string;
  partOfSpeech?: string;
  shortNote?: string;
} | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const obj = JSON.parse(cleaned) as Record<string, unknown>;
    const vietnamese = typeof obj.vietnamese === 'string' ? obj.vietnamese.trim() : '';
    if (!vietnamese) return null;
    return {
      vietnamese,
      ipa: typeof obj.ipa === 'string' ? obj.ipa.trim() : undefined,
      partOfSpeech:
        typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech.trim() : undefined,
      shortNote: typeof obj.shortNote === 'string' ? obj.shortNote.trim() : undefined,
    };
  } catch {
    // Try extracting embedded {...} block
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const obj = JSON.parse(match[0]) as Record<string, unknown>;
        const vietnamese = typeof obj.vietnamese === 'string' ? obj.vietnamese.trim() : '';
        if (vietnamese) {
          return {
            vietnamese,
            ipa: typeof obj.ipa === 'string' ? obj.ipa.trim() : undefined,
            partOfSpeech:
              typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech.trim() : undefined,
            shortNote: typeof obj.shortNote === 'string' ? obj.shortNote.trim() : undefined,
          };
        }
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function translateTextSmart(
  text: string,
  contextSentence?: string,
  userApiKey?: string
): Promise<SmartTranslationResult> {
  const cleanText = text.trim();
  const cleanContext =
    contextSentence && contextSentence.trim() !== cleanText
      ? contextSentence.trim()
      : undefined;

  const res = await postToServerlessOrFallback({
    prompt: cleanText,
    context: cleanContext,
    mode: 'translate',
    userApiKey,
  });

  if (!res.ok || !res.text) {
    return {
      ok: false,
      status: res.status,
      errorMessage: res.errorMessage,
    };
  }

  const parsed = parseJsonTranslation(res.text);
  if (parsed?.vietnamese) {
    return {
      ok: true,
      vietnamese: parsed.vietnamese,
      ipa: parsed.ipa || undefined,
      partOfSpeech: parsed.partOfSpeech || undefined,
      shortNote: parsed.shortNote || undefined,
      model: res.model,
    };
  }

  // Fallback if model returned plain Vietnamese text instead of JSON
  const plain = res.text.replace(/^["']|["']$/g, '').trim();
  if (plain && plain.length < 180) {
    return {
      ok: true,
      vietnamese: plain,
      model: res.model,
    };
  }

  return {
    ok: false,
    status: 502,
    errorMessage: 'Không phân tích được JSON bản dịch từ AI.',
  };
}
