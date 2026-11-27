import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Quiz } from '../models/Quiz.js';

const categories = [
  'Programming',
  'Web Development',
  'Cybersecurity',
  'Database Management',
  'General Knowledge',
  'Aptitude and Reasoning',
  'Operating Systems',
  'Computer Networks'
];
const difficulties = ['Easy', 'Moderate', 'Difficult'] as const;

const categoryFacts: Record<string, string[]> = {
  'Programming': ['variables', 'functions', 'loops', 'classes', 'recursion', 'arrays', 'objects', 'compilation', 'debugging', 'algorithms'],
  'Web Development': ['HTML', 'CSS', 'JavaScript', 'HTTP', 'React', 'responsive design', 'REST', 'DOM', 'APIs', 'accessibility'],
  'Cybersecurity': ['authentication', 'encryption', 'firewalls', 'phishing', 'malware', 'authorization', 'hashing', 'VPN', 'patching', 'zero trust'],
  'Database Management': ['primary keys', 'indexes', 'normalization', 'transactions', 'joins', 'foreign keys', 'ACID', 'queries', 'schema', 'backups'],
  'General Knowledge': ['world geography', 'history', 'science', 'literature', 'arts', 'space', 'currencies', 'continents', 'sports', 'inventors'],
  'Aptitude and Reasoning': ['number series', 'percentages', 'ratios', 'logical sequences', 'probability', 'averages', 'patterns', 'work and time', 'directions', 'coding-decoding'],
  'Operating Systems': ['processes', 'threads', 'memory', 'scheduling', 'deadlocks', 'file systems', 'virtual memory', 'kernels', 'interrupts', 'permissions'],
  'Computer Networks': ['TCP', 'IP addressing', 'DNS', 'routers', 'subnets', 'OSI model', 'UDP', 'switches', 'packets', 'ports']
};

const levels = {
  Easy: ['basic', 'fundamental'],
  Moderate: ['practical', 'intermediate'],
  Difficult: ['advanced', 'complex']
};

async function seed() {
  await connectDatabase();
  let total = 0;
  for (const category of categories) {
    for (const difficulty of difficulties) {
      const facts = categoryFacts[category];
      const questions = facts.map((fact, i) => {
        const correct = i % 4;
        const options = [
          `A core concept in ${category}`,
          `A practical ${levels[difficulty][0]} application of ${fact}`,
          `The ${levels[difficulty][1]} answer for ${fact}`,
          `A commonly mistaken interpretation`
        ];
        options[correct] = fact;
        return {
          questionText: `Which of the following is the most relevant ${levels[difficulty][0]} topic for ${fact} (${i + 1}/10)?`,
          options,
          correctAnswer: correct,
          explanation: `${fact} is a core ${difficulty.toLowerCase()} concept in ${category}.`
        };
      });
      await Quiz.findOneAndUpdate(
        { category, difficulty },
        {
          title: `${category} - ${difficulty}`,
          category,
          difficulty,
          description: `${difficulty} ${category} quiz`,
          questions
        },
        { upsert: true, new: true, runValidators: true }
      );
      total += 10;
    }
  }
  console.log(`Seed complete: ${total} questions across ${categories.length * difficulties.length} quizzes`);
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
