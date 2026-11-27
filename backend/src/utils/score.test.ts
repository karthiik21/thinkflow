import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateScore } from './score.js';
import { loginSchema, registerSchema } from '../validators/auth.js';

test('calculateScore returns server-side totals', () => {
  assert.deepEqual(calculateScore([true, false, true]), { score: 2, total: 3, percentage: 67 });
});

test('login validation rejects invalid email', () => {
  assert.equal(loginSchema.safeParse({ email: 'invalid', password: 'password' }).success, false);
});

test('register validation rejects mismatched passwords', () => {
  const result = registerSchema.safeParse({
    username: 'Learner',
    email: 'learner@example.com',
    password: 'password123',
    confirmPassword: 'different'
  });
  assert.equal(result.success, false);
});
