import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleExtractNoticeRequest } from '../server/aiService.js';

interface VercelRequest extends IncomingMessage {
  body?: Record<string, unknown> | string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : ((req.body ?? {}) as Record<string, unknown>);

    const result = await handleExtractNoticeRequest(body);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Document extraction failed';
    res.status(500).json({ error: message });
  }
}
