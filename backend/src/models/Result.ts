import mongoose, { Schema, Types } from 'mongoose';

export interface IAnswer {
  questionId: string;
  selectedAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  questionText: string;
  options: string[];
  explanation: string;
}

const resultSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  quizId: { type: Types.ObjectId, ref: 'Quiz', required: true, index: true },
  category: { type: String, required: true },
  difficulty: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  percentage: { type: Number, required: true },
  answers: [{
    questionId: String,
    selectedAnswer: { type: Number, default: null },
    correctAnswer: Number,
    isCorrect: Boolean,
    questionText: String,
    options: [String],
    explanation: String
  }],
  timeTakenSeconds: { type: Number, default: 0 },
  completedAt: { type: Date, default: Date.now }
});

resultSchema.index({ userId: 1, quizId: 1, completedAt: -1 });
export const Result = mongoose.model('Result', resultSchema);
