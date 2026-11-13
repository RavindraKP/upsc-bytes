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
| Onboarding and diagnostic | `src/screens.tsx` |
| Home, sessions, plan, lessons, revise, progress | `src/screens/Core.tsx` |
| Trap names, lessons, session lines | `src/lib/examiner.ts` |
| Question card | `src/components/QuestionView.tsx` |

Key rules (see the build spec for reasons):

- **Readiness band:** smoothed, section-weighted accuracy. Competitive at 65% or more, Within reach at 50–65%, Building below 50%. Shown after 20 answered questions.
- **Weak-spot cards:** every wrong answer creates a card. Cards return after 1, 3, 7 and 21 days; a wrong recall resets to 1 day; a correct recall at 21 days graduates the card. At most 50 active cards.
- **Syllabus map:** each question is tagged to a map topic (`mapTopic`). A topic is Weak spot if it has an active card or under 50% accuracy, Strong at 70% or more with no active card, otherwise Learning. Practising a topic draws its own questions first, then its linked topics, topped up from the same section.
- **Sessions:** Quick 5 (up to 3 reviews), Today (up to 10 reviews, 20 items), Deep (up to 30 items with a break prompt halfway), topic practice and trap drills. Confident mistakes (wrong while marked Sure) are reviewed first. Each session ends with a gain card.
- **Streak:** consecutive study days (India time); one missed day in any 7 is forgiven.
- **Practice selection:** due cards first, then questions ranked by section weight × (1 − section accuracy), favouring unseen questions, at most 3 per section per session.

## Adding questions

1. Fill in `content/questions-template.csv` in Excel or Google Sheets (one question per row) and save as CSV UTF-8. `content/topic-ids.csv` lists every valid `section`, `map_topic` and `pattern` id.
2. Check it: `npm run import -- my-questions.csv`. Every problem is listed with its row number; nothing is saved while any problem remains.
3. Save it: `npm run import -- my-questions.csv --write`, then `npm test`.

Rules the checker enforces: every option needs a `why`, `answer` is a letter a–d, a key-fact `card` and a `source` are required, ids are unique (an existing id is updated, not duplicated). For past questions fill `year` and `paper`; the app then shows a PYQ label. Use the official UPSC answer key for the answer, and write the explanations in your own words.

## Events recorded

`app_opened`, `view_opened`, `onboarding_completed`, `question_answered` (section, pattern, mode, correct, skipped, confidence, time taken), `wrong_reason_tagged`, `diagnostic_completed`, `session_started`, `session_completed` (kind, items), `plan_set`, `calendar_reminder_added`, `lesson_opened`, `lesson_done`.

## Next (version 1)

Login and sync with Supabase, PostHog dashboards, more subjects, past-paper benchmark, payments, Android app via Capacitor.
