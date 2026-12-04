# UI build contract (three parallel agents)

Read, in order: `docs/design/design-system.md`, `docs/design/screen-spec.md` (the build spec; follow its copy, states, interactions and events), `src/app/context.ts` (the shared frame every screen uses), `src/components/ui.tsx` and `src/styles/ui.css` (use these components and classes; add new shared styles only to your own CSS file), and the exports of `src/lib/*.ts`.

Rules for everyone:
- Screens read everything through `useApp()` from `src/app/context.ts`. Use `ctx.now`, never `Date.now()`.
- Use only the design tokens. No new colours, fonts, gradients or emoji. One primary button per screen.
- Every tappable element is at least 48 px, responds on press, and has an accessible name.
- Do not edit files owned by another agent. If you need something from `src/lib`, `src/app/context.ts`, `ui.tsx` or `ui.css`, write it in your own files, or note it in your final reply.
- Product name everywhere: UPSC Bytes. Never "Prelims Readiness".
- Track the events the spec lists, with `ctx.track`.
- Each agent type-checks its own files (`npx tsc --noEmit -p .` will show errors from other agents' unfinished files; ignore those, fix yours). Do not run git.

## Agent 1: frame, first run, account (owns)
`index.html` (title UPSC Bytes, theme colour, Google Fonts: Fraunces 600, Figtree 400 to 700, Mukta 400 and 600, favicon), `public/favicon.svg` and app icons (the BrandMark grid from ui.tsx; regenerate `public/icon-192.png` and `icon-512.png` with a Python script), `vite.config.ts` (PWA manifest named UPSC Bytes; working offline caching of the app shell and data via Workbox; fonts cached), `src/main.tsx`, `src/App.tsx` (implements `AppCtx`: state via `useAppState`, theme and text-size attributes on `<html>`, tab routing, overlay stack, toast, auth sync with `src/lib/cloud.ts` merging once per sign-in and saving debounced, first-run gate), `src/styles/app.css`, `src/screens/FirstRun.tsx` (Welcome, About you, Choose a start, and the first check hand-off: starting the check calls `ctx.start` with kind `check`), `src/screens/SignIn.tsx` (export `SignInSheet`), `src/screens/Settings.tsx` (export `Settings`, `Privacy`, `Terms`), `src/screens/Plans.tsx` (export `Plans`). Delete the old files: `src/screens.tsx`, `src/screens/Core.tsx`, `src/screens/MapScreen.tsx`, `src/components/QuestionView.tsx`, `src/lib/bank.ts` if unused, and remove `cytoscape` from package.json.
App.tsx imports these exports from the other agents and renders them:
- From Agent 2: `src/screens/Player.tsx` export `Player` (props `{ spec: SessionSpec }`), `src/screens/Lesson.tsx` export `LessonPlayer` (props `{ lesson: string }`).
- From Agent 3: `src/screens/Today.tsx` export `Today`, `src/screens/TestHub.tsx` export `TestHub`, `src/screens/Revise.tsx` export `ReviseHub`, `src/screens/Progress.tsx` export `Progress` and `Method`, `src/screens/Subject.tsx` export `SubjectDetail` (props `{ subject: string }`), `src/screens/Learn.tsx` export `Learn` and `TopicView` (props `{ subject: string; topic: string }`).

## Agent 2: question player and results (owns)
`src/screens/Player.tsx` (export `Player`: builds the question set from the spec using `src/lib/model.ts` when `qids` is absent; practice mode with confidence before Check, slide-up result panel with pinned Continue, option explanations, key-fact card, save and report; mock mode with timer, no feedback until the end, rule-out, flag, question navigator, pause; revise mode with the memory ladder; records answers into state exactly as `src/lib/types.ts` defines, updates weak-spot cards via `onWrongAnswer` and `onCardRecall`, logs a `SessionLog`, mock and checkpoint results; then shows the right end screen), `src/screens/Results.tsx` (Session complete, Check or checkpoint result, Mock result and Mistakes review, as the spec describes), `src/screens/Lesson.tsx` (export `LessonPlayer`, trap lessons from `src/lib/examiner.ts` as interactive true or false reveals), `src/components/Question.tsx`, `src/styles/player.css`.

## Agent 3: tabs and insight screens (owns)
`src/screens/Today.tsx`, `src/screens/TestHub.tsx`, `src/screens/Revise.tsx`, `src/screens/Progress.tsx` (with `Method`, the plain-language "How the score works" page), `src/screens/Subject.tsx`, `src/screens/Learn.tsx` (topic grid coloured by status with list toggle, `TopicView` with key facts and "Practise this topic"), `src/screens/share.ts` (a share image of progress drawn on a canvas, 1080 by 1350, using the tokens), `src/styles/tabs.css`. Each tab leads with its one primary action, per the spec. Everything that shows a number is tappable to explain it.
