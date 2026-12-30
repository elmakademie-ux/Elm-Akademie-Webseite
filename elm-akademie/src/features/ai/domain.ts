export const levels = ['A1', 'A2', 'B1', 'B2'] as const;
export type Level = (typeof levels)[number];

export const scenarios = [
  'supermarket',
  'doctor',
  'work',
  'school',
  'immigration',
  'dtz_speaking',
] as const;
export type Scenario = (typeof scenarios)[number];

export const mistakeCategories = [
  'article',
  'case',
  'verb_conjugation',
  'word_order',
  'tense',
  'preposition',
  'plural',
  'spelling',
  'vocabulary',
  'punctuation',
  'other',
] as const;
export type MistakeCategory = (typeof mistakeCategories)[number];

export const speeds = ['slow', 'normal', 'fast'] as const;
export type Speed = (typeof speeds)[number];

export const voiceModes = ['voice', 'speaking'] as const;
export type VoiceMode = (typeof voiceModes)[number];

export type Mistake = {
  original: string;
  corrected: string;
  explanation: string;
  category: MistakeCategory;
};

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export type Exercise = { instruction: string; items: string[]; solutions: string[] };

export type ChatFeedback = {
  corrections: Mistake[];
  examples: string[];
  exercise: Exercise | null;
};

export type ChatReply = { reply: string } & ChatFeedback;

export type WritingFeedback = {
  correctedText: string;
  estimatedLevel: Level;
  mistakes: Mistake[];
  vocabulary: { word: string; suggestion: string; note: string }[];
  feedback: string;
  strengths: string;
};

export const limits = {
  chatMessageChars: 2000,
  chatHistoryMessages: 20,
  writingChars: 3000,
} as const;
