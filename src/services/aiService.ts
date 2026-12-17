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

const PRIMARY_MODEL = 'gemini-3.8-flash';
const FALLBACK_MODEL = 'gemini-3.8-flash';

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
    maxOutputTokens: 1100,
  };

  if (mode === 'test') {
    effectivePrompt = 'Reply with the single word: OK';
    generationConfig = { temperature: 0, maxOutputTokens: 16 };
  } else if (mode === 'translate') {
    generationConfig = {
      temperature: 0.2,
      maxOutputTokens: 260,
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

  const invokeModel = async (model: string): Promise<AiCallResult> => {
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
        status: res.status,
        errorMessage: errObj?.message || `Gemini REST HTTP ${res.status}`,
        attemptedRemote: true,
      };
    }

    const candidates = data?.candidates as
      | Array<{ content?: { parts?: Array<{ text?: string }> } }>
      | undefined;
    const text =
      candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    if (!text) {
      return {
        ok: false,
        status: 502,
        errorMessage: 'Gemini API trả về nội dung rỗng.',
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

  try {
    let result = await invokeModel(PRIMARY_MODEL);
    if (!result.ok && result.status === 404) {
      result = await invokeModel(FALLBACK_MODEL);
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
