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

const PRIMARY_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-2.0-flash';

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

async function callGeminiModel(
  model: string,
  apiKey: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; status: number; text?: string; errorMessage?: string }> {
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
      errorMessage: msg,
    };
  }

  const candidates = parsed?.candidates as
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
      errorMessage: 'Gemini API trả về phản hồi rỗng.',
    };
  }

  return {
    ok: true,
    status: 200,
    text,
  };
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
    maxOutputTokens: 1100,
  };

  if (body.mode === 'test') {
    effectivePrompt = 'Reply with the single word: OK';
    generationConfig = {
      temperature: 0,
      maxOutputTokens: 16,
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
      maxOutputTokens: 260,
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
    let usedModel = PRIMARY_MODEL;
    let result = await callGeminiModel(PRIMARY_MODEL, apiKey, geminiPayload);

    if (!result.ok && result.status === 404) {
      usedModel = FALLBACK_MODEL;
      result = await callGeminiModel(FALLBACK_MODEL, apiKey, geminiPayload);
    }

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
      model: usedModel,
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
