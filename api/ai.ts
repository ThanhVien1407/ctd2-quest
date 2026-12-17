declare const process: {
  env: Record<string, string | undefined>;
};

export interface ApiHistoryMessage {
  role: 'user' | 'model' | 'assistant';
  text: string;
}

export interface AiRequestBody {
  prompt?: string;
  context?: string;
  systemInstruction?: string;
  history?: ApiHistoryMessage[];
  mode?: 'chat' | 'translate' | 'test' | 'status';
  userApiKey?: string;
}

interface NodeIncomingRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array | string>;
}

interface NodeServerResponse {
  status: (code: number) => NodeServerResponse;
  setHeader: (name: string, value: string) => void;
  json: (payload: unknown) => void;
  end: (chunk?: string) => void;
}

interface GeminiModelEntry {
  name?: string;
  supportedGenerationMethods?: string[];
}

interface GeminiCallResult {
  ok: boolean;
  status: number;
  text?: string;
  model?: string;
  errorMessage?: string;
}

const PRIMARY_MODEL = 'gemini-3.8-flash';
const RETRY_DELAYS_MS = [800, 1600];
const MODEL_CACHE_TTL_MS = 12 * 60 * 1000; // 12 minutes
const MAX_FALLBACK_MODELS = 3;

const NON_TEXT_MODEL_RE = /(?:image|tts|audio|live|embedding|aqa|robotics|vision)/i;

// Module-level serverless memory cache for discovered fallback flash/flash-lite models
const discoveredModelsCache = new Map<string, { models: string[]; expiresAt: number }>();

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

  // Prefer stable / non-experimental models within the same version tier
  if (!lower.includes('exp') && !lower.includes('preview')) {
    score += 20;
  } else if (lower.includes('preview')) {
    score += 10;
  }

  // Prefer flash-lite / flash cleanly; slightly prefer standard flash over lite when version ties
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

  // 1. Standard generateContent API: candidates[0].content.parts (skip thought: true)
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

async function discoverFallbackFlashModels(apiKey: string): Promise<string[]> {
  const cacheKey = getKeyFingerprint(apiKey);
  const now = Date.now();
  const cached = discoveredModelsCache.get(cacheKey);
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

    discoveredModelsCache.set(cacheKey, {
      models: uniqueSorted,
      expiresAt: now + MODEL_CACHE_TTL_MS,
    });
    return uniqueSorted;
  } catch {
    return [];
  }
}

async function parseJsonBody(req: NodeIncomingRequest): Promise<AiRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as AiRequestBody;
  }
  if (typeof req.body === 'string') {
    const trimmed = req.body.trim();
    return trimmed ? (JSON.parse(trimmed) as AiRequestBody) : {};
  }
  if (typeof req[Symbol.asyncIterator] === 'function') {
    const chunks: string[] = [];
    const decoder = new TextDecoder();
    for await (const chunk of req as AsyncIterable<Uint8Array | string>) {
      if (typeof chunk === 'string') {
        chunks.push(chunk);
      } else {
        chunks.push(decoder.decode(chunk, { stream: true }));
      }
    }
    const raw = chunks.join('').trim();
    return raw ? (JSON.parse(raw) as AiRequestBody) : {};
  }
  return {};
}

async function callGeminiModelOnce(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>
): Promise<GeminiCallResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const rawText = await response.text();
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const errObj = parsed?.error as { message?: string; status?: string } | undefined;
    const msg =
      errObj?.message ||
      `Gemini API returned HTTP ${response.status}${rawText ? `: ${rawText.slice(0, 140)}` : ''}`;
    return {
      ok: false,
      status: response.status,
      model,
      errorMessage: msg,
    };
  }

  const { text, finishReason } = extractGeminiResponseText(parsed);

  if (!text) {
    return {
      ok: false,
      status: 502,
      model,
      errorMessage: finishReason
        ? `Gemini API (${model}) trả về phản hồi rỗng (finishReason: ${finishReason}).`
        : `Gemini API (${model}) trả về phản hồi rỗng.`,
    };
  }

  return {
    ok: true,
    status: 200,
    model,
    text,
  };
}

async function callGeminiModelWithRetry(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>
): Promise<GeminiCallResult> {
  let lastResult = await callGeminiModelOnce(model, apiKey, payload);

  for (let retryIdx = 0; retryIdx < RETRY_DELAYS_MS.length; retryIdx += 1) {
    if (lastResult.ok) return lastResult;
    if (lastResult.status !== 503 && lastResult.status !== 429) {
      return lastResult;
    }
    await sleep(RETRY_DELAYS_MS[retryIdx]);
    lastResult = await callGeminiModelOnce(model, apiKey, payload);
  }

  return lastResult;
}

function isFallbackEligibleStatus(status: number): boolean {
  return status === 503 || status === 404 || status === 429 || status === 502;
}

async function executeWithDynamicFallback(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<GeminiCallResult> {
  const triedModels = new Set<string>([PRIMARY_MODEL]);
  let lastResult = await callGeminiModelWithRetry(PRIMARY_MODEL, apiKey, payload);

  if (lastResult.ok || !isFallbackEligibleStatus(lastResult.status)) {
    return lastResult;
  }

  const discovered = await discoverFallbackFlashModels(apiKey);
  let fallbackAttempts = 0;

  for (const candidateModel of discovered) {
    if (triedModels.has(candidateModel)) continue;
    if (fallbackAttempts >= MAX_FALLBACK_MODELS) break;

    triedModels.add(candidateModel);
    fallbackAttempts += 1;

    lastResult = await callGeminiModelWithRetry(candidateModel, apiKey, payload);
    if (lastResult.ok || !isFallbackEligibleStatus(lastResult.status)) {
      return lastResult;
    }
  }

  return lastResult;
}

export default async function handler(
  req: NodeIncomingRequest,
  res: NodeServerResponse
): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({
      ok: false,
      fromServerless: true,
      status: 405,
      errorMessage: 'Method Not Allowed. Use POST /api/ai.',
    });
    return;
  }

  let body: AiRequestBody = {};
  try {
    body = await parseJsonBody(req);
  } catch {
    res.status(400).json({
      ok: false,
      fromServerless: true,
      status: 400,
      errorMessage: 'Invalid JSON request body.',
    });
    return;
  }

  const serverKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.VITE_GEMINI_API_KEY?.trim() || '';

  if (body.mode === 'status') {
    res.status(200).json({
      ok: true,
      fromServerless: true,
      hasServerKey: Boolean(serverKey),
    });
    return;
  }

  const apiKey = body.userApiKey?.trim() || serverKey;

  if (!apiKey) {
    res.status(401).json({
      ok: false,
      fromServerless: true,
      status: 401,
      errorMessage:
        'Chưa có khóa Gemini API (chưa cấu hình GEMINI_API_KEY trên Vercel và chưa nhập khóa cá nhân trong ⚙️).',
    });
    return;
  }

  const rawPrompt = (body.prompt || '').trim();
  if (!rawPrompt && body.mode !== 'test') {
    res.status(400).json({
      ok: false,
      fromServerless: true,
      status: 400,
      errorMessage: 'Thiếu nội dung câu hỏi (prompt).',
    });
    return;
  }

  let effectivePrompt = rawPrompt;
  let generationConfig: Record<string, unknown> = {
    temperature: 0.45,
    maxOutputTokens: 1200,
  };

  if (body.mode === 'test') {
    effectivePrompt = 'Reply with the single word: OK';
    generationConfig = {
      temperature: 0,
      maxOutputTokens: 256,
    };
  } else if (body.mode === 'translate') {
    const ctxLine =
      body.context && body.context.trim() && body.context.trim() !== rawPrompt
        ? `Context sentence: "${body.context.trim()}"`
        : '';
    effectivePrompt = [
      'Translate the selected English word or academic phrase into concise Vietnamese for a UEH university student.',
      'Return STRICTLY a valid JSON object with exact keys: {"vietnamese": "...", "ipa": "...", "partOfSpeech": "...", "shortNote": "..."}.',
      '- "vietnamese": concise, natural Vietnamese meaning (2-14 words).',
      '- "ipa": standard IPA transcription if single word or short term, otherwise "".',
      '- "partOfSpeech": e.g. "n.", "v.", "adj.", "adv.", "noun phrase", "collocation".',
      '- "shortNote": 1 brief Vietnamese academic usage note (under 16 words).',
      'Do NOT wrap in markdown code fences.',
      `Target phrase: "${rawPrompt}"`,
      ctxLine,
    ]
      .filter(Boolean)
      .join('\n');
    generationConfig = {
      temperature: 0.2,
      maxOutputTokens: 512,
      responseMimeType: 'application/json',
    };
  }

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (Array.isArray(body.history) && body.mode !== 'translate' && body.mode !== 'test') {
    for (const msg of body.history.slice(-8)) {
      if (!msg?.text?.trim()) continue;
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text.trim() }],
      });
    }
  }

  contents.push({
    role: 'user',
    parts: [{ text: effectivePrompt }],
  });

  const geminiPayload: Record<string, unknown> = {
    contents,
    generationConfig,
  };

  if (body.systemInstruction?.trim() && body.mode !== 'translate' && body.mode !== 'test') {
    geminiPayload.systemInstruction = {
      parts: [{ text: body.systemInstruction.trim() }],
    };
  }

  try {
    const result = await executeWithDynamicFallback(apiKey, geminiPayload);

    if (!result.ok) {
      // Return non-404 HTTP status when serverless itself ran so client distinguishes missing /api/ai route from upstream Gemini 404
      const httpCode = result.status === 404 ? 502 : result.status || 500;
      res.status(httpCode).json({
        ok: false,
        fromServerless: true,
        status: result.status,
        errorMessage: result.errorMessage || `Gemini HTTP ${result.status}`,
      });
      return;
    }

    res.status(200).json({
      ok: true,
      fromServerless: true,
      text: result.text,
      model: result.model || PRIMARY_MODEL,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi kết nối mạng tới Gemini API.';
    res.status(500).json({
      ok: false,
      fromServerless: true,
      status: 500,
      errorMessage: message,
    });
  }
}
