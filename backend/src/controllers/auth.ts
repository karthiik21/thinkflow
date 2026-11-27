import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import { AuthRequest } from '../middleware/auth.js';

function setSession(res: Response, userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');
  const token = jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export async function register(req: AuthRequest, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
  const { username, email, password } = parsed.data;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ success: false, message: 'Email is already registered' });
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ username, email, password: hash });
  setSession(res, user.id);
  res.status(201).json({ success: true, data: { id: user.id, username: user.username, email: user.email } });
}

export async function login(req: AuthRequest, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
  const { email, password } = parsed.data;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  setSession(res, user.id);
  res.json({ success: true, data: { id: user.id, username: user.username, email: user.email } });
}

export function logout(_req: AuthRequest, res: Response) {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out' });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt } });
}
