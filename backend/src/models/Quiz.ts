import mongoose, { Schema } from 'mongoose';

export interface IQuestion {
  _id: mongoose.Types.ObjectId;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface IQuiz {
  title: string;
  category: string;
  difficulty: 'Easy' | 'Moderate' | 'Difficult';
  description: string;
  questions: IQuestion[];
}

const quizSchema = new Schema<IQuiz>({
  title: { type: String, required: true },
  category: { type: String, required: true, index: true },
  difficulty: { type: String, enum: ['Easy', 'Moderate', 'Difficult'], required: true, index: true },
  description: { type: String, required: true },
  questions: [{
    questionText: { type: String, required: true },
    options: { type: [String], required: true, validate: [(v: string[]) => v.length === 4, 'Four options required'] },
    correctAnswer: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, required: true }
  }]
}, { timestamps: true });

quizSchema.index({ category: 1, difficulty: 1 }, { unique: true });
export const Quiz = mongoose.model<IQuiz>('Quiz', quizSchema);
