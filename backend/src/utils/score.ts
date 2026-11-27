export function calculateScore(correctAnswers: boolean[]) {
  const score = correctAnswers.filter(Boolean).length;
  return {
    score,
    total: correctAnswers.length,
    percentage: correctAnswers.length ? Math.round((score / correctAnswers.length) * 100) : 0
  };
}
