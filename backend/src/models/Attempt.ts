import mongoose, { Schema, Types } from 'mongoose';

const attemptSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  quizId: { type: Types.ObjectId, ref: 'Quiz', required: true, index: true },
  submitted: { type: Boolean, default: false },
  startedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
});

attemptSchema.index({ userId: 1, quizId: 1, submitted: 1 });
export const Attempt = mongoose.model('Attempt', attemptSchema);
