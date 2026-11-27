import { Request, Response, NextFunction } from 'express';

export function errorHandler(error: any, _req: Request, res: Response, _next: NextFunction) {
  const status = error.status || 500;
  const message = status === 500 ? 'Internal server error' : error.message;
  res.status(status).json({ success: false, message });
}
