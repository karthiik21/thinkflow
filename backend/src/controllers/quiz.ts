import { Response } from 'express';
import mongoose from 'mongoose';
import { Quiz } from '../models/Quiz.js';
import { Attempt } from '../models/Attempt.js';
import { Result } from '../models/Result.js';
import { AuthRequest } from '../middleware/auth.js';
import { calculateScore } from '../utils/score.js';

export async function listQuizzes(_req: AuthRequest, res: Response) {
  const quizzes = await Quiz.find().select('title category difficulty description').lean();
  res.json({ success: true, data: quizzes });
}

export async function categories(_req: AuthRequest, res: Response) {
  const quizzes = await Quiz.find().select('category difficulty');
  const categories = [...new Set(quizzes.map(q => q.category))];
  res.json({ success: true, data: categories.map(name => ({
    name,
    difficulties: quizzes.filter(q => q.category === name).map(q => q.difficulty)
  })) });
}

export async function getQuiz(req: AuthRequest, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid quiz ID' });
  const quiz = await Quiz.findById(req.params.id).select('-questions.correctAnswer -questions.explanation');
  if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
  res.json({ success: true, data: quiz });
}

export async function getQuestions(req: AuthRequest, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid quiz ID' });
  const quiz = await Quiz.findById(req.params.id).select('title category difficulty questions.questionText questions.options');
  if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
  await Attempt.deleteMany({ userId: req.userId, quizId: quiz.id, submitted: false, expiresAt: { $lte: new Date() } });
  let attempt = await Attempt.findOne({ userId: req.userId, quizId: quiz.id, submitted: false, expiresAt: { $gt: new Date() } });
  if (!attempt) {
    attempt = await Attempt.create({
      userId: req.userId,
      quizId: quiz.id,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });
  }
  const questions = quiz.questions.map(q => ({
    id: q._id,
    questionText: q.questionText,
    options: q.options,
    category: quiz.category,
    difficulty: quiz.difficulty
  }));
  res.json({ success: true, data: { attemptId: attempt.id, expiresAt: attempt.expiresAt, questions } });
}

export async function submitQuiz(req: AuthRequest, res: Response) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid quiz ID' });
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
  const attempt = await Attempt.findOneAndUpdate(
    { _id: req.body.attemptId, userId: req.userId, quizId: quiz.id, submitted: false },
    { $set: { submitted: true } },
    { new: true }
  );
  if (!attempt) return res.status(404).json({ success: false, message: 'Active attempt not found' });

  const answersInput = Array.isArray(req.body.answers) ? req.body.answers : [];
  const answers = quiz.questions.map(question => {
    const submitted = answersInput.find((a: any) => String(a.questionId) === String(question._id));
    const selectedAnswer = submitted && Number.isInteger(submitted.selectedAnswer) && submitted.selectedAnswer >= 0 && submitted.selectedAnswer <= 3
      ? submitted.selectedAnswer : null;
    return {
      questionId: String(question._id),
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
      questionText: question.questionText,
      options: question.options,
      explanation: question.explanation
    };
  });
  const { score, percentage } = calculateScore(answers.map(a => a.isCorrect));
  const timeTakenSeconds = Math.max(0, Math.min(900, Math.floor((Date.now() - attempt.startedAt.getTime()) / 1000)));

  const result = await Result.create({
    userId: req.userId,
    quizId: quiz.id,
    category: quiz.category,
    difficulty: quiz.difficulty,
    score,
    totalQuestions: quiz.questions.length,
    percentage,
    answers,
    timeTakenSeconds
  });
  attempt.submitted = true;
  await attempt.save();
  res.status(201).json({ success: true, data: { id: result.id, result } });
}
