/**
 * Vercel serverless entry point for the Claimora API.
 *
 * `vercel.json` rewrites every path here. The Express app is created once per
 * warm instance; the MongoDB connection is opened lazily and reused across
 * invocations. Unlike local development, a database failure returns 503
 * instead of falling back to an in-memory MongoDB.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { app } from '../src/app.js';
import { connectDB, mongoose } from '../src/config/db.js';

let dbPromise: Promise<string> | null = null;

async function ensureDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (!dbPromise) {
    dbPromise = connectDB(undefined, { fallbackToMemory: false }).finally(() => {
      if (mongoose.connection.readyState !== 1) dbPromise = null;
    });
  }
  await dbPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await ensureDatabase();
  } catch {
    res.statusCode = 503;
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        error: { code: 'DATABASE_UNAVAILABLE', message: 'Database is not reachable. Try again shortly.' },
      })
    );
    return;
  }
  return app(req as never, res as never);
}
