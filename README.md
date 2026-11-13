# Prelims Readiness (version 0)

A mobile-first web app for UPSC Prelims repeaters: a 12-question Polity diagnostic, an interactive syllabus map coloured by the student's own progress, a readiness band, a daily practice and revision session, weak-spot cards built from wrong answers, and progress by section, question pattern and confidence.

## Run it

```bash
npm install
npm run dev        # local development at http://localhost:5173
npm test           # unit tests for the scoring, scheduling and question data
npm run build      # production build in dist/
```

## Deploy (free)

1. Push this folder to a GitHub repository.
2. In Vercel, choose "Add New Project", import the repository, and accept the defaults (Vite is detected automatically).
3. Optional analytics: create a free PostHog project and add `VITE_POSTHOG_KEY` (and `VITE_POSTHOG_HOST` if you use the EU region) as Vercel environment variables. Without a key, events stay on the user's device.

The app is installable: on Android, Chrome offers "Add to Home screen". It also works offline after the first visit.

## How it works

| Part | File |
| --- | --- |
| Questions, sections, weights and patterns | `src/data/polity.json` |
| Readiness band, practice selection, weak-spot scheduling | `src/lib/model.ts` |
| Saved progress (in the browser, version 0) | `src/lib/store.ts` |
| Usage events | `src/lib/analytics.ts` |
| Syllabus map (66 topics, 54 links) | `src/data/polityMap.json`, `src/screens/MapScreen.tsx` |
| Screens | `src/screens.tsx`, `src/components/QuestionView.tsx` |

Key rules (see the build spec for reasons):

- **Readiness band:** smoothed, section-weighted accuracy. Competitive at 65% or more, Within reach at 50–65%, Building below 50%. Shown after 20 answered questions.
- **Weak-spot cards:** every wrong answer creates a card. Cards return after 1, 3, 7 and 21 days; a wrong recall resets to 1 day; a correct recall at 21 days graduates the card. At most 50 active cards.
- **Syllabus map:** each question is tagged to a map topic (`mapTopic`). A topic is Weak spot if it has an active card or under 50% accuracy, Strong at 70% or more with no active card, otherwise Learning. Practising a topic draws its own questions first, then its linked topics, topped up from the same section.
- **Practice selection:** due cards first, then questions ranked by section weight × (1 − section accuracy), favouring unseen questions, at most 3 per section per session.

## Adding questions

Add entries to `src/data/polity.json` (or a new subject file) with: `id`, `section`, `topic`, `pattern`, `difficulty` (1–3), `stem` (use `\n` between numbered statements), four `options` each with `text` and `why`, the `mapTopic` id from `polityMap.json`, the `answer` index (0-based), the `card` fact, and a `source`. Run `npm test` to check the data.

All questions must be original and checked by a subject reviewer before release.

## Events recorded

`app_opened`, `tab_opened`, `onboarding_completed`, `question_answered` (section, pattern, mode, correct, skipped, confidence, time taken), `wrong_reason_tagged`, `diagnostic_completed`, `session_started`, `session_completed`.

## Next (version 1)

Login and sync with Supabase, PostHog dashboards, more subjects, past-paper benchmark, payments, Android app via Capacitor.
