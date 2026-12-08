export interface Goal {
  id: string;
  name: string;
  nameEn: string;
  keywords: string[];
}

export interface SuggestedWord {
  word: string;
  meaning?: string;
}

export type ConversationDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Topic {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  level: ConversationDifficulty;
  goals: Goal[];
  welcomeMessage: { text: string; vi: string };
  suggestions: string[];
  suggestedWords: SuggestedWord[];
  advice: string;
}

export interface GrammarCorrection {
  hasError?: boolean;
  original: string;
  corrected: string;
  explanation: string;
}

export type SentenceQuality = 'natural' | 'minor_issue' | 'has_error';

export interface SentenceAnalysis {
  focusTopic: string;
  quality: SentenceQuality;
  feedback: string;
}

export interface Message {
  id: string;
  role: 'ai' | 'user';
  text: string;
  vietnameseTranslation?: string;
  sentenceAnalysis?: SentenceAnalysis;
  grammarCorrection?: GrammarCorrection;
  betterPhrasing?: string;
  pronunciationScore?: number;
  suggestedWords?: SuggestedWord[];
  suggestedPhrases?: string[];
}

export interface SessionEvaluation {
  overallScore: number;
  grade: 'S' | 'A' | 'B' | 'C';
  label: string;
  color: string;
  xpAward: number;
  goalsScore: number;
  grammarScore: number;
  interactionScore: number;
  vocabScore: number;
}

export interface WordLookupData {
  word: string;
  ipa?: string;
  meaning?: string;
  example?: string;
}

export interface AiPersona {
  id: string;
  name: string;
  roleTitle: string;
  avatarEmoji: string;
  description: string;
  tonePrompt: string;
  accent?: 'en-US' | 'en-GB' | 'en-AU';
  countryCode?: string;
  countryName?: string;
  flag?: string;
  speakerIndex?: number;
}

export interface PastSession {
  sessionId: string;
  topicId: string;
  customTopic?: Topic;
  personaId?: string;
  messages: Message[];
  timeSpentSeconds: number;
  overallScore?: number;
  grade?: string;
  xpEarned?: number;
  createdAt?: string;
}

export interface ConversationGrammarNote {
  original: string;
  corrected: string;
  explanation?: string;
  betterPhrasing?: string;
}

export interface ConversationResultSnapshot {
  sessionId: string;
  topicId: string;
  customTopic?: Topic;
  personaId: string;
  difficulty: ConversationDifficulty;
  speechSpeed?: number;
  sm2SyncedCount?: number;
  messages: Message[];
  completedGoalIds: string[];
  elapsedTime: number;
  createdAt: string;
  xpQuotaReached?: boolean;
  evaluation: SessionEvaluation;
}
