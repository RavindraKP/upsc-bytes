export type Confidence = 'sure' | 'fairly' | 'guess';
export type Reason = 'didnt_know' | 'confused' | 'misread' | 'guessed';
export type Mode = 'diagnostic' | 'practice' | 'review';

export interface Option {
  text: string;
  why: string;
}

export interface Question {
  id: string;
  section: string;
  topic: string;
  pattern: string;
  difficulty: number;
  stem: string;
  options: Option[];
  answer: number;
  card: string;
  source: string;
  mapTopic: string;
}

export interface Section {
  id: string;
  name: string;
  weight: number;
}

export interface Pattern {
  id: string;
  name: string;
}

export interface Bank {
  subject: string;
  subjectName: string;
  sections: Section[];
  patterns: Pattern[];
  questions: Question[];
}

export interface Profile {
  examDate: string;
  attempt: '1' | '2' | '3+';
  hours: string;
  medium: 'English' | 'Hindi';
  working: boolean;
}

export interface Answer {
  qid: string;
  chosen: number | null; // null = skipped
  correct: boolean;
  confidence: Confidence | null;
  mode: Mode;
  ts: number;
  timeMs: number;
}

export interface Card {
  qid: string;
  step: number; // index into review intervals
  due: number; // epoch ms
  misses: number;
  reason: Reason | null;
  created: number;
  graduated: boolean;
}

export interface AppState {
  version: 1;
  userId: string;
  profile: Profile | null;
  diagnosticDone: boolean;
  answers: Answer[];
  cards: Record<string, Card>;
  bandHistory: { ts: number; band: Band; accuracy: number }[];
  events: { name: string; ts: number; props?: Record<string, unknown> }[];
}

export type Band = 'building' | 'within_reach' | 'competitive';

export interface MapTopic {
  id: string;
  section: string;
  name: string;
  ref: string;
  desc: string;
}

export interface SyllabusMap {
  sections: { id: string; name: string }[];
  topics: MapTopic[];
  links: [string, string][];
}

export type TopicStatus = 'empty' | 'none' | 'weak' | 'learning' | 'strong';
