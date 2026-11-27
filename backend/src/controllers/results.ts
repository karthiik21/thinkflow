import { Response } from 'express';
import mongoose from 'mongoose';
import { Result } from '../models/Result.js';
import { AuthRequest } from '../middleware/auth.js';

export async function myResults(req: AuthRequest, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter: any = { userId: req.userId };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  const sort: any = req.query.sort === 'highest' ? { percentage: -1 } : { completedAt: -1 };
  const [items, total] = await Promise.all([
    Result.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Result.countDocuments(filter)
  ]);
  res.json({ success: true, data: { items, page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function getResult(req: AuthRequest, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid result ID' });
  const result = await Result.findOne({ _id: req.params.id, userId: req.userId }).lean();
  if (!result) return res.status(404).json({ success: false, message: 'Result not found' });
  res.json({ success: true, data: result });
}
