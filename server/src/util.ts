import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) { super(message); }
}

export const notFound: RequestHandler = () => { throw new HttpError(404, 'Not found'); };

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const i of err.issues) fields[String(i.path[0] ?? 'form')] ??= i.message;
    return void res.status(400).json({ error: 'Please check the highlighted fields.', fields });
  }
  if (err instanceof HttpError) return void res.status(err.status).json({ error: err.message, fields: err.fields });
  if (err?.name === 'CastError') return void res.status(404).json({ error: 'Not found' });
  if (err?.code === 11000) return void res.status(409).json({ error: 'A record with this value already exists.' });
  if (err?.name === 'MulterError') return void res.status(400).json({ error: 'Image must be a single file under 8 MB.' });
  if (err?.type === 'entity.parse.failed') return void res.status(400).json({ error: 'Invalid request.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
};

/** Today's date (YYYY-MM-DD) in India, optionally offset by days. */
export const istDate = (offsetDays = 0) =>
  new Date(Date.now() + offsetDays * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
