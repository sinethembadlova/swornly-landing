import type { IncomingMessage, ServerResponse } from 'http';
import app, { connectToDatabase } from '../src/server';

function isHealthRequest(url?: string): boolean {
  const path = url?.split('?')[0] ?? '';
  return path === '/health' || path === '/api/health';
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (!isHealthRequest(req.url)) {
    await connectToDatabase();
  }

  app(req, res);
}
