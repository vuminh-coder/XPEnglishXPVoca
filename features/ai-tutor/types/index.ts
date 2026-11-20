export interface SuggestedWord {
  word: string;
  meaning?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  pronunciationScore?: number;
  grammarCorrection?: {
    hasError?: boolean;
    original: string;
    corrected: string;
    explanation: string;
  };
  betterPhrasing?: string;
  vietnameseTranslation?: string;
  suggestedWords?: SuggestedWord[];
  suggestedPhrases?: string[];
}

export type PersonaId = "emma" | "alex" | "chloe";

export interface Persona {
  id: PersonaId;
  name: string;
  role: string;
  accent: "en-GB" | "en-US" | "en-AU";
  countryCode: string;
  countryName: string;
  flag: string;
  speakerIndex: number;
}

export interface TutorGrammarNote {
  original: string;
  corrected?: string;
  explanation?: string;
  betterPhrasing?: string;
}

export interface TutorSessionEvaluation {
  overallScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  intonationScore: number;
  grammarScore: number;
  grade: "S" | "A" | "B" | "C";
  label: string;
  color: string;
  xpAward: number;
  coachFeedback: string;
}

export interface TutorResultSnapshot {
  sessionId: string;
  personaId: PersonaId;
  messages: ChatMessage[];
  elapsedTime: number;
  evaluation: TutorSessionEvaluation;
  createdAt: string;
}
