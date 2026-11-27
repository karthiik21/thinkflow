import { Response } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Quiz } from '../models/Quiz.js';
import { Result } from '../models/Result.js';
import { AuthRequest } from '../middleware/auth.js';

export async function profile(req: AuthRequest, res: Response) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const results = await Result.find({ userId: req.userId }).sort({ completedAt: -1 }).lean();
  res.json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
      totalAttempts: results.length,
      completedQuizzes: new Set(results.map(r => String(r.quizId))).size,
      averageScore: results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0,
      highestScore: results.length ? Math.max(...results.map(r => r.percentage)) : 0,
      recentActivity: results.slice(0, 5)
    }
  });
}

export async function updateProfile(req: AuthRequest, res: Response) {
  const parsed = z.object({ username: z.string().trim().min(2).max(40) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
  const user = await User.findByIdAndUpdate(req.userId, { username: parsed.data.username }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: { id: user.id, username: user.username, email: user.email } });
}

export async function dashboard(req: AuthRequest, res: Response) {
  const [results, quizCount, user] = await Promise.all([
    Result.find({ userId: req.userId }).sort({ completedAt: -1 }).lean(),
    Quiz.countDocuments(),
    User.findById(req.userId)
  ]);
  const avg = results.length ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length : 0;
  const best = results.length ? Math.max(...results.map(r => r.percentage)) : 0;
  const byDifficulty = ['Easy', 'Moderate', 'Difficult'].map(difficulty => {
    const rows = results.filter(r => r.difficulty === difficulty);
    return { difficulty, average: rows.length ? Math.round(rows.reduce((s, r) => s + r.percentage, 0) / rows.length) : 0 };
  });
  const categories = [...new Set(results.map(r => r.category))].map(category => {
    const rows = results.filter(r => r.category === category);
    return { category, average: Math.round(rows.reduce((s, r) => s + r.percentage, 0) / rows.length) };
  });
  res.json({
    success: true,
    data: {
      username: user?.username,
      totalAvailable: quizCount,
      completedQuizzes: new Set(results.map(r => String(r.quizId))).size,
      totalAttempts: results.length,
      averagePercentage: Math.round(avg),
      highestPercentage: best,
      recentActivity: results.slice(0, 5),
      categories,
      byDifficulty
    }
  });
}
