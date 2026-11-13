# App architecture

## Stack
React 18, TypeScript, Vite 5, installable as a web app (PWA). Tests with Vitest. The syllabus map uses Cytoscape and loads only when the Map tab opens. Progress is saved in the browser for now; login and sync (Supabase) come in Phase 2. Usage events go to PostHog when a key is set.

## Main files
| Area | File |
| --- | --- |
| Questions, sections, weights, patterns | `src/data/polity.json` |
| Syllabus map (66 topics, 54 links) | `src/data/polityMap.json` |
| Learner model, scheduling, streak, gains, trends | `src/lib/model.ts` |
| Trap names, lessons, session lines | `src/lib/examiner.ts` |
| Saved state | `src/lib/store.ts` |
| Events | `src/lib/analytics.ts` |
| Onboarding and diagnostic | `src/screens.tsx` |
| Home, sessions, plan, lessons, revise, progress | `src/screens/Core.tsx` |
| Map tab | `src/screens/MapScreen.tsx` |
| Question card | `src/components/QuestionView.tsx` |
| Question import and checks | `scripts/import-questions.mjs`, `content/` |

## Learner model rules
- Accuracy is smoothed ((correct + 2) / (answered + 4)) and weighted by each section's share of the paper.
- Band thresholds: 65% Competitive, 50% Within reach.
- Topic status: Weak if it has an active card or under 50% accuracy; Strong at 70% or more with no active card; otherwise Learning.
- Session order: due weak spots first (confident mistakes ahead), then questions ranked by section weight times accuracy gap, at most 3 per section.

## Commands
- `npm install` once, then `npm run dev` to run locally.
- `npm test` runs the checks. `npm run build` makes the production build.
- `npm run import -- file.csv` checks a question sheet; add `--write` to save it.
