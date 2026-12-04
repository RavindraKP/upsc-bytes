# Logic layer contract (v2)

The app is being rebuilt as UPSC Bytes with all GS subjects. The UI is rewritten separately and depends only on what this contract defines. Work only in `src/lib/`, `supabase/`, `.env.example` and test files. Do not touch `src/screens/`, `src/components/`, `src/App.tsx`, `src/screens.tsx` or `src/data/` (other agents are writing the data files right now). The old UI will not compile against the new library; that is expected.

Read first: the readiness model specification. If you have the Projects tool, read `claude/09-readiness-model-spec.md` from the project and save an exact copy to `docs/09-readiness-model-spec.md`. If not, section 3 below contains everything the code needs. Also read the existing `src/lib/*.ts` and `src/lib/model.test.ts`, and keep every rule in `CLAUDE.md` ("Product rules that must stay consistent").

## 1. Types (`src/lib/types.ts`)
Extend, do not shrink, the existing types.
- `Question` gains `subject: string` (set by the catalog loader) and optional `trap?: TrapId`, where `TrapId = 'extreme_word' | 'partially_true' | 'similar_names' | 'chronology' | 'scope_swap' | 'negation' | 'number_detail'`.
- `MapTopic` gains optional `facts?: string[]`.
- `Mode = 'diagnostic' | 'practice' | 'review' | 'checkpoint' | 'mock'`.
- `SessionKind = 'check' | 'daily' | 'quick' | 'deep' | 'topic' | 'pattern' | 'saved' | 'revise' | 'checkpoint' | 'mock'`.
- `Answer` gains `subject: string`, `changes: number` (how many times the option was changed before submitting), `eliminated: number[]` (options struck out).
- `Subject = { id, name, short, weight, order, status: 'live' | 'coming', bank: Bank | null, map: SyllabusMap | null }`.
- `Catalog = { subjects: Subject[]; live: Subject[]; questions: Question[]; byId: Record<string, Question> }`.
- `AppSettings = { theme: 'system' | 'light' | 'dark'; textSize: 'normal' | 'large'; timed: boolean; language: 'en' | 'hi' }`.
- `QuestionReport = { qid, reason: 'wrong_answer' | 'unclear' | 'outdated' | 'typo' | 'other', note: string, ts }`.
- `MockResult = { ts, qids: string[], correct, wrong, skipped, net, durationMs }`.
- `CheckpointResult = { ts, qids: string[], correct, estimateAfter: number | null }`.
- `LearningEvent = { id, ts, verb, object, result?: Record<string, unknown>, context?: Record<string, unknown> }` (xAPI-inspired: actor is the userId).
- `AppState` (version 2): `userId, profile (Profile | null, add optional name), firstRunDone, startPath: 'check' | 'practice' | 'learn' | null, consent: { analytics: boolean | null }, settings: AppSettings, focusSubjects: string[], answers, cards, sessions, plan, lessonsDone, bookmarks: string[], reports: QuestionReport[], mocks: MockResult[], checkpoints: CheckpointResult[], interest: string | null, savePromptDismissed: boolean, events: LearningEvent[], updatedAt: number`. Drop `diagnosticDone` and `bandHistory` (migrated).

## 2. Catalog (`src/lib/catalog.ts`)
- Load every `src/data/<id>.json` bank and its `<id>Map.json` with `import.meta.glob('../data/*.json', { eager: true })`. Tolerate missing files and subjects with no map.
- Subject metadata table (provisional weights = share of the GS Paper I, sum to 1): polity "Polity" 0.15; history "History" 0.14; culture "Art and Culture" 0.06; geography "Geography" 0.14; economy "Economy" 0.15; environment "Environment" 0.14; scitech "Science and Technology" 0.10; currentaffairs "Current affairs" 0.12 (always `coming`). Also csat "CSAT (Paper II)" weight 0, always `coming`.
- A subject is `live` when its bank has at least 20 questions.
- Every question gets `subject` set. Export `catalog` (built once) and `buildCatalog(modules)` for tests.

## 3. Readiness (`src/lib/readiness.ts`)
Implement `docs/09-readiness-model-spec.md`, per subject, then combine:
- Item model P = 0.25 + 0.75 * sigmoid(theta - b), with b = -0.8, 0, +0.8 for difficulty 1, 2, 3. Prior on theta normal, mean PRIOR_MEAN = ln((0.5 - 0.25) / 0.5), variance 1. MAP by Fisher scoring. Weights halve every 21 days.
- Fair evidence only: first attempt at each question, modes diagnostic, practice, checkpoint and mock; never review; never skipped.
- Reported estimate = expected accuracy at b = 0 ("UPSC-level"). 80% range with z = 1.2816 computed on theta then converted.
- Show a band only when se <= MAX_SE, where MAX_SE = 0.24 / (2 * 1.2816 * SLOPE_AT_HALF) and SLOPE_AT_HALF = 0.75 * (1/3) * (2/3). Bands: competitive >= 0.65, within_reach >= 0.50, else building; report when the range straddles a band line.
- `subjectReadiness(catalog, answers, subjectId, now)` returns `{ subject, n, theta, se, estimate, low, high, ready: boolean, band: Band | null, straddle: [Band, Band] | null }`.
- `overallReadiness(catalog, answers, now)` combines ready subjects by weight: estimate = sum(w * p) / sum(w); variance by the delta method; returns `{ estimate, low, high, ready, band, straddle, coverage (sum of weights of ready subjects), subjects: SubjectReadiness[] }`. `ready` only when coverage >= 0.15 (at least one full subject).
- `changeOver(catalog, answers, now, days = 28, subjectId?)`: estimate now vs estimate using evidence up to `days` ago; `real` if |delta theta| > 1.96 * sqrt(se1^2 + se2^2); return `{ before, after, delta, real }` or null.
- `likeWithLike(catalog, answers, now)`: accuracy by difficulty, last 14 days vs the 14 before, only where both windows have >= 5 answers.
- `checkpointDue(state, now)`: true when there is fair evidence and 14 days have passed since the last checkpoint (or since the first answer if none).
- `checkpointSet(catalog, answers, subjectIds, n = 15, rand)`: unseen questions only, allocated across subjects and then sections by weight with the largest-remainder method.

## 4. Model (`src/lib/model.ts`)
Keep the behaviour of the existing functions but make them work on the catalog (all subjects) with an optional subject filter: weak-spot cards (1, 3, 7, 21 days; wrong recall resets; correct at 21 days graduates; confident mistakes first), `practiceSet(catalog, state, kind, opts: { subject?: string; topic?: string; n?: number }, rand)`, `diagnosticSet(catalog, subjectId, n = 12, rand)` (a short check for one subject, spread by section weight), `mockSet(catalog, answers, focusSubjects, n = 100, rand)` (unseen first, by subject weight, capped by the bank size), `topicStates(subject, answers, cards)`, `sectionStats`, `subjectStats`, `prioritySections(catalog, answers, n)` across subjects (need = overall weight x shortfall to 65%), `computeGains`, `streak` (one missed day forgiven per week), `studyMinutesByDay`, `expectedNetMarks`, `reminderIcs`.

Add `nextBestAction(state, catalog, now)`, the single recommendation the home screen leads with. Return `{ kind: SessionKind, subject?: string, title: string, reason: string, minutes: number }`. Rules, in order: no fair evidence yet and start path is not learn, then "Take your first check"; checkpoint due, then checkpoint; 5 or more cards due, then revise; else today's practice in the highest-need subject. Each `reason` is one plain sentence a student understands, for example "6 mistakes are due for review today."

## 5. Store (`src/lib/store.ts`)
- Key `upscbytes_state_v2`. On first load, migrate from `prelims_state_v1` if present (`diagnosticDone` true sets `firstRunDone` and `startPath: 'check'`; every old answer gets `subject: 'polity'`, `changes: 0`, `eliminated: []`; `bandHistory` dropped).
- `useAppState()` returns `[state, update, reset, replace]`; `update` stamps `updatedAt`.
- Export `emptyState()` and `migrate(raw)`.

## 6. Learning events (`src/lib/events.ts`)
- `track(state, verb, object, result?, context?)` returns a new state with a `LearningEvent` appended (keep the newest 3,000).
- Export a constant `VERBS` listing the launch verbs: started, completed, presented, answered, viewed, reviewed, skipped, saved, reported, set, opened, signed_in, consented, exported, deleted.
- Forward to PostHog only when `state.consent.analytics === true` and `import.meta.env.VITE_POSTHOG_KEY` is set, using a plain `fetch` POST to `${VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'}/capture/` with `api_key`, `event` (verb + '_' + object type), `distinct_id`, `properties`. Never throw. Never send question text or free-text notes.

## 7. Cloud (`src/lib/cloud.ts`, `supabase/schema.sql`)
- Supabase client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (package `@supabase/supabase-js` is installed). `cloudConfigured` is false without keys, and every function then resolves harmlessly.
- `useAuth()`, `signInWithGoogle()`, `sendEmailCode(email)`, `verifyEmailCode(email, code)`, `signOut()`, `loadCloud(userId)`, `saveCloud(userId, state)`, `sendReport(userId, report)`, `deleteCloudData(userId)`, `mergeStates(local, remote)` (union of answers by qid+ts, cards keep the later `due` per qid, max of counters, profile from the newer `updatedAt`).
- `schema.sql`: tables `progress (user_id pk references auth.users, state jsonb, updated_at)`, `question_reports`, `push_subscriptions`, all with row-level security so users can read and write only their own rows.
- `.env.example` lists the Supabase, PostHog and VAPID keys with comments.

## 8. Tests
Vitest. Replace `src/lib/model.test.ts` as needed, and add `readiness.test.ts`, `store.test.ts`, `cloud.test.ts`, `catalog.test.ts`. Must include: guessing floor (a random guesser estimates near 25%, never far below); no band after 10 straight correct answers; a band after about 25 answers; a calibration simulation (simulate many students of known ability, check that the 80% range covers the true value 72 to 92% of the time); overall combination weights; migration from a v1 state; merge; checkpoint and mock selection never repeat seen questions; and a data-integrity test over every bank present (4 options, answer 0 to 3, valid section and mapTopic, unique ids across all subjects, no `year` or `paper` unless the id is listed in a small allow-list containing `pol-` questions that already had them, map links valid, section weights sum to 1 within 0.01). If a data file written by another agent fails the integrity test, do not edit it: list the failures in your final reply.

Run `npx vitest run` and type-check the library alone (for example a temporary tsconfig that includes only `src/lib`) before finishing. Do not run git.

