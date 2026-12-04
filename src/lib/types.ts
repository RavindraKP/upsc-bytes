export type Confidence = 'sure' | 'fairly' | 'guess';
export type Reason = 'didnt_know' | 'confused' | 'misread' | 'guessed';
export type Mode = 'diagnostic' | 'practice' | 'review' | 'checkpoint' | 'mock';

/** The kinds of exam trap a question is built around. */
export type TrapId = 'extreme_word' | 'partially_true' | 'similar_names' | 'chronology' | 'scope_swap' | 'negation' | 'number_detail';

export interface Option {
  text: string;
  why: string;
}

export interface Question {
  id: string;
  subject: string; // set by the catalog loader
  section: string;
  topic: string;
  pattern: string;
  trap?: TrapId;
  difficulty: number;
  stem: string;
  options: Option[];
  answer: number;
  card: string;
  source: string;
  mapTopic: string;
  year?: number;
  paper?: string;
}

export interface Subject {
  id: string;
  name: string;
  short: string;
  weight: number; // share of GS Paper I
  order: number;
  status: 'live' | 'coming';
  bank: Bank | null;
  map: SyllabusMap | null;
}

export interface Catalog {
  subjects: Subject[];
  live: Subject[];
  questions: Question[]; // questions of live subjects
  byId: Record<string, Question>;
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
  name?: string;
}

export interface Answer {
  qid: string;
  subject: string;
  changes: number; // times the option was changed before submitting
  eliminated: number[]; // options the student struck out
  chosen: number | null; // null = skipped
  correct: boolean;
  confidence: Confidence | null;
  mode: Mode;
  ts: number;
  timeMs: number;
  rapid?: boolean; // answered faster than the rapid threshold; excluded from fair evidence (L4)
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

export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  textSize: 'normal' | 'large';
  timed: boolean;
  language: 'en' | 'hi';
}

export interface QuestionReport {
  qid: string;
  reason: 'wrong_answer' | 'unclear' | 'outdated' | 'typo' | 'other';
  note: string;
  ts: number;
}

export interface MockResult {
  ts: number;
  qids: string[];
  correct: number;
  wrong: number;
  skipped: number;
  net: number;
  durationMs: number;
}

export interface CheckpointResult {
  ts: number;
  qids: string[];
  correct: number;
  estimateAfter: number | null;
}

/** xAPI-inspired learning event; the actor is always the userId. */
export interface LearningEvent {
  id: string;
  ts: number;
  verb: string;
  object: string;
  result?: Record<string, unknown>;
  context?: Record<string, unknown>;
}

export interface AppState {
  version: 2;
  userId: string;
  profile: Profile | null;
  firstRunDone: boolean;
  startPath: 'check' | 'practice' | 'learn' | null;
  consent: { analytics: boolean | null };
  settings: AppSettings;
  focusSubjects: string[];
  answers: Answer[];
  cards: Record<string, Card>;
  sessions: SessionLog[];
  plan: StudyPlan;
  lessonsDone: string[];
  bookmarks: string[];
  reports: QuestionReport[];
  mocks: MockResult[];
  checkpoints: CheckpointResult[];
  interest: string | null;
  savePromptDismissed: boolean;
  events: LearningEvent[];
  mockDraft?: MockDraft | null; // an unfinished mock, so a refresh never loses it (L7)
  updatedAt: number;
}

export type Band = 'building' | 'within_reach' | 'competitive';

export interface MapTopic {
  id: string;
  section: string;
  name: string;
  ref: string;
  desc: string;
  facts?: string[];
}

export interface SyllabusMap {
  sections: { id: string; name: string }[];
  topics: MapTopic[];
  links: [string, string][];
}

export type TopicStatus = 'empty' | 'none' | 'weak' | 'learning' | 'strong';

export type SessionKind = 'check' | 'daily' | 'quick' | 'deep' | 'topic' | 'pattern' | 'saved' | 'revise' | 'checkpoint' | 'mock';

export interface SessionLog {
  ts: number;
  kind: SessionKind;
  items: number;
  correct: number;
  durationMs: number;
}

export interface StudyPlan {
  minutes: 5 | 15 | 45;
  time: string; // HH:MM, when the student intends to study
  place: string; // where they intend to study
  set: boolean;
}

export interface SessionGains {
  answered: number;
  correct: number;
  net: number;
  cardsCleared: number;
  cardsGraduated: number;
  newWeakSpots: number;
  topicsNowStrong: string[];
  trapsSpotted: number;
  readinessBefore: number;
  readinessAfter: number;
}

/** An unfinished mock paper (L7). Times are epoch ms; remainingMs is the time left while paused. */
export interface MockDraft {
  startedAt: number;
  endsAt: number;
  qids: string[];
  answers: Record<string, { chosen: number | null; confidence: Confidence | null; changes: number; eliminated: number[] }>;
  flags: string[];
  paused: boolean;
  remainingMs: number | null;
  index: number;
}
