import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extractText, getDocumentProxy } from 'unpdf';

interface ProviderKeys {
  groq?: string;
  google?: string;
  openrouter?: string;
}

function loadServerKeys(): ProviderKeys {
  const keys: ProviderKeys = {
    groq: process.env.GROQ_API_KEY,
    google: process.env.GOOGLE_AI_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY,
  };

  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim();
        if (k === 'GROQ_API_KEY' && v) keys.groq = v;
        if (k === 'GOOGLE_AI_API_KEY' && v) keys.google = v;
        if (k === 'OPENROUTER_API_KEY' && v) keys.openrouter = v;
      }
    }
  } catch {
    // fallback to process.env only
  }

  return keys;
}

interface ChatTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Model returned non-JSON response');
  }
}

/**
 * Speed-first multi-provider LLM router:
 * 1. Groq openai/gpt-oss-120b (~630ms)
 * 2. Groq openai/gpt-oss-20b (~1000ms)
 * 3. Google AI Studio gemini-flash-lite-latest (~1600ms)
 * 4. OpenRouter openrouter/auto (~2500ms)
 */
async function callFastestJsonLLM(
  messages: ChatTurn[],
  maxTokens = 1400
): Promise<Record<string, unknown>> {
  const keys = loadServerKeys();
  const errors: string[] = [];

  // 1 & 2. Groq (fastest live inference)
  if (keys.groq) {
    for (const model of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']) {
      try {
        const res = await fetchWithTimeout(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${keys.groq}`,
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: 0.2,
              max_tokens: maxTokens,
              response_format: { type: 'json_object' },
            }),
          },
          12000
        );
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
          error?: { message?: string };
        };
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${data.error?.message ?? 'Groq error'}`);
        }
        const content = data.choices?.[0]?.message?.content;
        if (!content) throw new Error('Empty response content');
        return extractJsonObject(content) as Record<string, unknown>;
      } catch (err) {
        errors.push(`groq/${model}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 3. Google AI Studio (Gemini Flash Lite Latest)
  if (keys.google) {
    try {
      const systemMsg = messages.find((m) => m.role === 'system')?.content ?? '';
      const contents = messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

      const res = await fetchWithTimeout(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': keys.google,
          },
          body: JSON.stringify({
            ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg }] } } : {}),
            contents,
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: maxTokens,
              responseMimeType: 'application/json',
            },
          }),
        },
        15000
      );

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        error?: { message?: string };
      };
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${data.error?.message ?? 'Google AI error'}`);
      }
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty Google AI response');
      return extractJsonObject(text) as Record<string, unknown>;
    } catch (err) {
      errors.push(`google: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 4. OpenRouter (auto router fallback)
  if (keys.openrouter) {
    try {
      const res = await fetchWithTimeout(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${keys.openrouter}`,
            'HTTP-Referer': 'http://localhost:5173',
            'X-Title': 'CampusPulse AI',
          },
          body: JSON.stringify({
            model: 'openrouter/auto',
            messages,
            temperature: 0.2,
            max_tokens: maxTokens,
          }),
        },
        18000
      );

      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        error?: { message?: string };
      };
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${data.error?.message ?? 'OpenRouter error'}`);
      }
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error('Empty OpenRouter response');
      return extractJsonObject(content) as Record<string, unknown>;
    } catch (err) {
      errors.push(`openrouter: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  throw new Error(`All AI providers failed (${errors.join(' | ')})`);
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 15 * 1024 * 1024; // 15 MB for PDF uploads

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Uploaded file exceeds 15 MB limit.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function handleAssistantRequest(body: Record<string, unknown>) {
  const question = String(body.question ?? '').trim();
  if (!question) {
    throw new Error('Question is required.');
  }

  const history = Array.isArray(body.history)
    ? (body.history as { role: string; content: string }[]).slice(-6)
    : [];

  const ctx = (body.context ?? {}) as {
    student?: { name?: string; id?: string; department?: string; semester?: string };
    today?: string;
    events?: unknown[];
    tasks?: unknown[];
    notices?: unknown[];
    articles?: unknown[];
  };

  const systemPrompt = `You are CampusPulse AI, an intelligent, concise, and trustworthy campus assistant for ${ctx.student?.name ?? 'a university student'} (${ctx.student?.department ?? 'Computer Science'}, ${ctx.student?.semester ?? 'Fall 2026'}).
Today's date is ${ctx.today ?? '2026-12-09'}.

STRICT RULES:
1. Ground all campus-specific facts (exam dates, halls, registration documents, deadlines, policies, fees, events) strictly in the CAMPUS WORKSPACE CONTEXT provided below.
2. NEVER fabricate campus schedules, office room numbers, fees, or circular policies that are not present in the context. If a specific campus fact is not in the provided documents, state clearly that it is not in the currently indexed campus notices and suggest uploading the relevant circular in Notice Intelligence.
3. For general study, planning, or academic questions (e.g., exam prep tips, time management, explaining a CS concept), answer helpfully and naturally.
4. Keep formatting crisp, scannable, and professional using short paragraphs, **bold** key dates/items, \`inline code\` for circular codes/task IDs, and bullet points (•).
5. Always return STRICT JSON matching this exact schema:
{
  "answer": "markdown string response",
  "citations": [
    {
      "id": "unique-id",
      "documentTitle": "exact source document filename or title from context",
      "documentCode": "reference code like COE/EXAM/2026-114",
      "section": "relevant section name",
      "pageNumber": 1,
      "excerpt": "short grounded quote or factual summary from the source",
      "category": "Examinations | Administrative | Academic | Campus Event | Uploaded Notice"
    }
  ],
  "documentRefs": [
    { "title": "source filename", "code": "ref code", "pages": "p. 1 or pp. 1–2" }
  ]
}
Include citations and documentRefs ONLY when you actually referenced a document/circular from context (otherwise return empty arrays []).

CAMPUS WORKSPACE CONTEXT:
${JSON.stringify(
    {
      events: ctx.events ?? [],
      tasks: ctx.tasks ?? [],
      notices: ctx.notices ?? [],
      knowledgeGuides: ctx.articles ?? [],
    },
    null,
    0
  ).slice(0, 24000)}`;

  const messages: ChatTurn[] = [
    { role: 'system', content: systemPrompt },
    ...history
      .filter((h) => h.role === 'user' || h.role === 'assistant')
      .map((h) => ({
        role: h.role as 'user' | 'assistant',
        content: String(h.content ?? '').slice(0, 1500),
      })),
    { role: 'user', content: question },
  ];

  const result = await callFastestJsonLLM(messages, 1400);

  return {
    answer:
      typeof result.answer === 'string' && result.answer.trim()
        ? result.answer.trim()
        : 'I could not generate a response for that question. Please try rephrasing.',
    citations: Array.isArray(result.citations) ? result.citations.slice(0, 4) : [],
    documentRefs: Array.isArray(result.documentRefs) ? result.documentRefs.slice(0, 4) : [],
  };
}

export async function handleExtractNoticeRequest(body: Record<string, unknown>) {
  const fileName = String(body.fileName ?? 'Uploaded_Notice').trim();
  const fileType = body.fileType === 'pdf' ? 'pdf' : 'txt';
  let extractedText = String(body.text ?? '').trim();
  let pageCount = 1;

  if (fileType === 'pdf' && typeof body.base64Pdf === 'string' && body.base64Pdf.length > 0) {
    const buffer = Buffer.from(body.base64Pdf, 'base64');
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    pageCount = pdf.numPages || 1;
    const { text } = await extractText(pdf, { mergePages: false });
    extractedText = text
      .map((pageTxt, idx) => `--- Page ${idx + 1} ---\n${pageTxt}`)
      .join('\n\n')
      .trim();
  } else if (extractedText) {
    pageCount = Math.max(1, Math.ceil(extractedText.length / 2800));
  }

  if (!extractedText) {
    extractedText = `Uploaded file "${fileName}" contained no selectable text layer (it may be a scanned image PDF).`;
  }

  const systemPrompt = `You are CampusPulse Notice Intelligence. Extract structured, factual information from the uploaded university notice/circular below.
NEVER invent dates, fees, or rules that are not in the document text. If a field has no matching information in the text, return a concise factual statement or empty array.
Return STRICT JSON matching this exact schema:
{
  "noticeTitle": "clear concise title of the notice",
  "issuingDepartment": "issuing office or department",
  "referenceNumber": "circular reference number if present, else a clean short ID like DOC/2026-01",
  "publishedDate": "YYYY-MM-DD if stated, else 2026-12-09",
  "summary": "2-sentence natural executive summary",
  "importantAnnouncements": ["bullet 1", "bullet 2"],
  "importantDates": [
    { "label": "event or milestone", "date": "YYYY-MM-DD or date text", "detail": "time/location/context" }
  ],
  "submissionDeadlines": [
    {
      "task": "specific required submission",
      "deadline": "YYYY-MM-DD if determinable, else date text",
      "priority": "high | medium | low",
      "submissionChannel": "portal, office, or email"
    }
  ],
  "requiredStudentActions": [
    { "step": "clear actionable step", "owner": "Student | Team Lead | Advisor", "completed": false }
  ],
  "eligibilityCriteria": ["criterion 1"],
  "sourcePageReferences": [
    { "page": 1, "section": "section title or area", "snippet": "short verbatim excerpt <= 140 chars" }
  ],
  "extractionConfidence": 0.95
}`;

  const result = await callFastestJsonLLM(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `FILENAME: ${fileName}\nPAGE COUNT: ${pageCount}\n\nDOCUMENT TEXT:\n${extractedText.slice(0, 22000)}`,
      },
    ],
    1800
  );

  return {
    pageCount,
    rawTextPreview: extractedText.slice(0, 30000),
    extracted: {
      noticeTitle: String(result.noticeTitle ?? fileName.replace(/\.(pdf|txt)$/i, '')),
      issuingDepartment: String(result.issuingDepartment ?? 'Campus Administration'),
      referenceNumber: String(result.referenceNumber ?? 'DOC/2026-01'),
      publishedDate: String(result.publishedDate ?? '2026-12-09'),
      summary: String(result.summary ?? 'Structured summary extracted from uploaded document.'),
      importantAnnouncements: Array.isArray(result.importantAnnouncements)
        ? result.importantAnnouncements
        : [],
      importantDates: Array.isArray(result.importantDates) ? result.importantDates : [],
      submissionDeadlines: Array.isArray(result.submissionDeadlines)
        ? result.submissionDeadlines
        : [],
      requiredStudentActions: Array.isArray(result.requiredStudentActions)
        ? result.requiredStudentActions
        : [],
      eligibilityCriteria: Array.isArray(result.eligibilityCriteria)
        ? result.eligibilityCriteria
        : [],
      sourcePageReferences: Array.isArray(result.sourcePageReferences)
        ? result.sourcePageReferences
        : [{ page: 1, section: 'Document Overview', snippet: extractedText.slice(0, 120) }],
      extractionConfidence:
        typeof result.extractionConfidence === 'number' ? result.extractionConfidence : 0.94,
    },
  };
}

export function campusPulseApiMiddleware() {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const urlPath = (req.url ?? '').split('?')[0];
    if (req.method !== 'POST' || (urlPath !== '/api/assistant' && urlPath !== '/api/extract-notice')) {
      next();
      return;
    }

    try {
      const body = await readJsonBody(req);
      if (urlPath === '/api/assistant') {
        const output = await handleAssistantRequest(body);
        sendJson(res, 200, output);
        return;
      }
      if (urlPath === '/api/extract-notice') {
        const output = await handleExtractNoticeRequest(body);
        sendJson(res, 200, output);
        return;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal AI processing error';
      sendJson(res, 500, { error: msg });
    }
  };
}
