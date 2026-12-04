# UPSC Bytes screen specification (v1 build spec)

Audience: engineers building the React PWA. Visual language: `docs/design/design-system.md` (Ink and marigold). Logic: `docs/dev/logic-contract.md`. Reasons for each choice: `docs/15-decisions-from-research.md`. Metrics: `docs/16-success-metrics.md`.

Scope: Prelims only, GS subjects Polity, History, Art and Culture, Geography, Economy, Environment, Science and Technology. Current affairs and CSAT appear as "Coming soon" and cannot be opened. English only.

## 0. Rules that apply to every screen

### 0.1 Structure
- Tabs: Today, Test, Revise, Progress, Learn. Bottom bar on phones, left rail from 900 px. Settings opens from the avatar button in the top bar.
- Sessions, mocks, lessons and results open full screen, hide the tab bar, and show a close button and a progress meter.
- Each screen has exactly one primary (ink) button. Everything else is secondary or ghost.
- Welcome, About you, Choose a start and the Sign-in sheet are the only screens shown before Today. They appear once, in that order. After `firstRunDone` is true they never return.

### 0.2 Touch and feedback
- Every tappable element is at least 48 px tall and wide. Gaps between targets are at least 8 px.
- Buttons press down 2 px over 120 ms (the ledge compresses). Rows and tiles tint to `--sunk` on press. Selected items change colour in 200 ms. Sheets slide in 240 ms ease-out. Screens enter in 320 ms.
- Numbers that change (score, range, counts on result screens) count up over 400 ms. With `prefers-reduced-motion`, skip all movement and count-ups, and show final values.
- On a correct answer: a green pulse on the option, and `navigator.vibrate(10)` where supported. On a wrong answer: a 2 px horizontal shake, two cycles. No sound anywhere.
- Colour never carries meaning alone. Pair it with a word or a shape (tick, cross, flag).

### 0.3 How numbers are shown
1. A readiness estimate is always a range on a `RangeBar` with the 50% and 65% lines, plus "based on N answers" and the band name. Never a single percentage.
2. Use `ready` from the logic layer. If `ready` is false, show answer counts and a progress meter ("12 of about 25 answers"), never a band.
3. A subject or section percentage is shown only with 5 or more fair answers. Below that: "Needs 5 answers" with the count so far.
4. A topic is "Strong" only with at least 3 different questions answered. (Logic change L2.)
5. Any "change" is rounded to the same precision as the two numbers it compares. Use whole percentage points for estimates.
6. Raw accuracy ("17 of 20 right") is always shown beside the estimate on Progress and Subject detail.
7. Marks line: show "At this range, attempting 90 questions would score about X to Y of 200." Compute X and Y with `expectedNetMarks(low)` and `expectedNetMarks(high)` times 90. Add "Last year's general cut-off was 92.66." The cut-off is a changing fact: store it in a content file with a source and verify before release (CLAUDE.md content rule 4).
8. Bands: Competitive at 65% or more, Within reach 50 to 65%, Building below 50%. If the range straddles a line, say so: "Your range crosses the line between Within reach and Competitive."

### 0.4 Days studied this week
Count the days from Monday to Sunday (device local time) on which the student completed a session of any kind with at least 3 answers or card reviews. Show as 7 small dots labelled M T W T F S U, filled marigold when studied, today ringed. Text: "4 days studied this week". Never use `streak()` anywhere in the UI. A new week starts from zero with no loss message.

### 0.5 Global states
- Offline: the app shell, questions already downloaded, revision, practice and mocks all work. Show a slim banner under the top bar: "You are offline. Your answers are saved on this device." Features that need a network (sign-in, sending a report, cloud sync) say so inline and queue where possible.
- Error: one pattern everywhere. Heading "Something went wrong on our side", body "Your answers are saved on this device.", primary button "Try again", ghost link "Go to Today".
- First use: every list has an `Empty` state with one action. Copy is given per screen.
- Loading: skeleton rows in `--sunk`, no spinners over 300 ms. Local data renders immediately.

### 0.6 Accessibility
- Text works at 200%. The "Large" setting scales root size by 1.125.
- Option labels read "Option B, <text>". Correct or wrong is announced through an `aria-live="polite"` region, not colour alone.
- Desktop (900 px and up): left rail, two-column question player (question left, result panel right), keys 1 to 4 choose an option, S/F/G set Sure, Fairly sure, Guess, Enter is Check or Continue.
- Focus is never hidden behind the pinned button or tab bar.

### 0.7 Events
Event names follow the logic layer rule `verb_object` (`track(state, verb, object, result, context)`). The full list is in section 17. The wrapper adds `session_id`, `seq`, `offline`, `app_version` and `content_version` to every event's context. Never include question text or free text.

---

## 1. Welcome
- Purpose: promise one clear thing and get the student moving.
- Leads with: the line "Know where you stand. Know what to do next." and a calm countdown, "N days to Prelims, 23 May 2027".
- Primary action: "Get started".
- Secondary: "I already have an account" (opens the Sign-in sheet, section 4). Ghost link "What this app covers" opens a small sheet.
- Layout: wordmark top left, one restrained line illustration (column and ink drop), headline in Fraunces 36, one supporting sentence, a coverage line, primary button pinned at bottom.
- Copy:
  - Support: "A short check shows where you stand in Prelims. Then each day tells you what to do next."
  - Coverage: "Polity, History, Art and Culture, Geography, Economy, Environment, Science and Technology. Current affairs and CSAT are coming soon."
  - Language: "Questions and explanations are in English."
  - Footer: "Free to start. No card needed."
- States: first use is the only state. Offline: works fully. Returning signed-out user who has finished onboarding never sees it.
- Interactions: illustration fades in 320 ms; button press as in 0.2.
- Events: `viewed_screen {screen: welcome}`, `started_onboarding`.

## 2. About you (one screen)
- Purpose: three answers that personalise the plan, plus the legal confirmation.
- Leads with: the title "Tell us a little about you".
- Primary action: "Continue". Disabled until all three questions and the age box are answered. Helper under the button names what is missing: "Choose how many attempts you have had."
- Secondary: ghost "Back".
- Fields (nothing preselected):
  1. "How many times have you taken Prelims?" Segmented: "This is my first", "Second", "Third or more". Maps to `profile.attempt` '1', '2', '3+'.
  2. "Are you working?" Segmented: "Yes, I work", "No, I study full time". Maps to `profile.working`.
  3. "How much time can you give on a normal day?" Chips: "Under 1 hour", "1 to 2 hours", "2 to 4 hours", "More than 4 hours". Maps to `profile.hours`. Sets `plan.minutes` default: under 1 hour = 15, 1 to 2 hours = 15, 2 to 4 hours = 45, more than 4 hours = 45 (editable in Settings).
  4. Checkbox: "I am 18 or older." Required. No answer is stored beyond the fact that it was confirmed.
- Fixed line, not a field: "Your exam: Prelims, 23 May 2027." (`profile.examDate` = 2027-05-23; `profile.medium` = English.)
- Optional consent row, off by default: "Share anonymous usage data to help us improve the app." Link "What we collect" opens a sheet listing: screens opened, answers and timing, no names, no question text, no notes. Writes `consent.analytics`.
- States: first use only. Error: none possible. Offline: fine.
- Interactions: selecting a segment fills it ink in 200 ms; the Continue button changes from disabled (sunk) to ink when complete.
- Copy for the title area: "This takes under a minute. You can change any answer later in Settings."
- Events: `set_profile {attempt, working, hours}`, `consented_analytics {accepted}`, `completed_onboarding {durationMs}`.

## 3. Choose a start
- Purpose: let the student pick how to begin, so nobody is forced into a scored test.
- Leads with: the title "How would you like to begin?" and three equal option cards.
- Primary action: "Start", acting on the selected card. A "Recommended for you" tag marks one card: first-timers get Learn, everyone else gets Check. The recommended card is pre-selected, and the student can change it.
- Cards:
  1. "Check where I stand" — "12 questions in one subject, about 10 minutes. Marks count. Explanations after every answer." When selected, show a subject row of chips (live subjects only), default the highest-weight live subject, label "Pick a subject you have studied". Sets `startPath: 'check'` and starts a `diagnostic` session with `diagnosticSet`.
  2. "Practise" — "A short mixed set of 10 questions. Marks count." Sets `startPath: 'practice'`.
  3. "Learn first" — "Pick a topic, read the key facts, and try questions when you are ready. No test now." Sets `startPath: 'learn'` and opens the Learn tab on the first subject.
- Secondary: ghost "Back".
- States: if no subject is live, hide Check and Practise and show only Learn with a note "Questions are on the way." Offline: fine.
- Interactions: selecting a card gives it an ink 2 px border and a tick; the subject row slides open in 200 ms.
- Events: `viewed_screen`, `set_start_path {path, recommended}`, then `started_session`.

## 4. Sign-in sheet
- Purpose: save progress across devices, offered once, after the student has seen value.
- Shown: (a) when the student leaves their first Check, Practice or Learn result, once; (b) from "I already have an account" on Welcome; (c) from Settings, Account. Never before the first result. If dismissed, set `savePromptDismissed` and show it again only from Settings.
- Leads with: the title "Save your progress".
- Primary action: "Continue with Google".
- Secondary: "Use email instead" (reveals an email field and "Send code"; then a code field with the one-time-code autocomplete attribute and paste support, "Verify", and "Send a new code" after 30 seconds). Ghost "Not now".
- Copy:
  - Body: "Sign in so your answers, weak spots and score follow you to any phone or browser. Only you can see your data."
  - Email hint: "We will send a 6-digit code. No password."
  - Wrong code: "That code did not work. Check it, or ask for a new one."
  - Success toast: "Signed in. Your progress is saved."
- States: cloud not configured (`cloudConfigured` false): the sheet never appears, and Settings shows "Saved on this device only". Offline: "Sign-in needs a connection. Your progress is saved on this device for now." and the buttons are disabled. Error: "We could not sign you in. Try again."
- Interactions: sheet slides up in 240 ms; keyboard opens without covering the field; on success run `mergeStates(local, remote)`, then close.
- Events: `presented_signin {trigger}`, `skipped_signin`, `signed_in_account {method}`.

---

## 5. Today
- Purpose: tell the student the one best thing to do now and keep the three core actions one tap away.
- Leads with: a hero card from `nextBestAction`: title, one-sentence reason, minutes. Above it, the top bar with the wordmark "UPSC Bytes", a pill "N days to Prelims", and the avatar.
- Primary action: the hero button, labelled "Start, 12 min" (verb is "Start", or "Review" for revise). It opens the session for `nextBestAction.kind`: `check` opens a Check in `subject`; `checkpoint` opens a Checkpoint; `revise` opens the Revise player; `daily` opens Standard practice in `subject`.
- Below the hero, in this order:
  1. Readiness strip: compact `RangeBar` with band and "Polity and Economy, 64 answers". Tap opens Progress. When not ready, show a ring with "12 of about 25 answers to show your range" and the same tap target.
  2. Three `ActionTile`s in a row: "Take a test" (sub: "Check, checkpoint or mock"), "Revise" (badge: due count; sub: "6 due today" or "Nothing due"), "See progress" (sub: band name or "Starts after 25 answers"). Each opens its tab in one tap.
  3. "Days studied this week" strip (section 0.4).
  4. "Up next" plain rows (max 2): checkpoint countdown ("Checkpoint in 5 days"), a trap lesson suggestion, a Learn topic to continue.
  5. A one-time reminder card after the first completed session: "Want a daily nudge? Pick a time." with a time field and the button "Turn on reminder". The system permission prompt appears only after the student taps this button.
- Secondary actions: "Choose a different length" as a ghost link under the hero opens a sheet with Quick 5, Standard 20, Deep 30 (the hero kind only changes the size). Avatar to Settings.
- States:
  - First use after onboarding with start path Learn and no answers: the hero is "Pick a topic to learn" and opens Learn (the logic layer returns daily practice; override here). Reason: "Read the key facts first. Questions come when you are ready."
  - First use with no fair evidence: hero "Take your first check", reason "A short check shows where you stand today."
  - Returning after 3 or more days away: heading "Welcome back. Here is a short way in." and the hero is Quick 5. No mention of missed days.
  - Loaded: as above. Greeting by time of day ("Good evening"), plus the first name if set.
  - Offline: banner, and the hero still works.
  - Error: global error pattern.
- Interactions: hero card lifts 2 px on press. The readiness strip's marker animates from its previous position to the new one when the range changes. Days-studied dots fill left to right on first view of a new day.
- Copy: hero buttons as above. Tiles as above. Section titles: "Your range", "This week", "Up next".
- Events: `viewed_screen {screen: today}`, `opened_next_action {screen: today, kind, source: hero|tile}`, `viewed_readiness {where: today}`, `set_reminder {enabled, time}`.

---

## 6. Test hub
- Purpose: one place to take any scored or timed test or start any practice set.
- Leads with: a "Recommended" card. If a checkpoint is due, it is the checkpoint. If there is no fair evidence, it is a Check. Otherwise it is the Mock suited to the time available.
- Primary action: the recommended card's button ("Start checkpoint", "Start check", "Start mock").
- Subject picker above the list: chips "All subjects" (default) and each live subject. Current affairs and CSAT appear last as disabled chips labelled "Soon". The picker applies to Check, Mini mock and Practice. A Check needs one subject: if "All subjects" is selected, ask on tap.
- List of test types, each a `Row` with name, length, time, one-line purpose, and a chevron:
  1. "Check" — 12 questions, about 10 minutes. "See where you stand in one subject." Practice mode.
  2. "Checkpoint" — 15 new questions across subjects, about 15 minutes. "Every two weeks. Shows whether your range has really moved." Disabled with "Available in N days" until `checkpointDue`; the student can still start it via "Take it early", which is ghost text.
  3. "Mock test" — 100 questions, 120 minutes, no feedback until the end. If the unseen bank is smaller, show the real count and time at 72 seconds a question: "Mock test, 64 questions, 77 minutes".
  4. "Mini mock" — 25 questions, 30 minutes. Mock mode.
  5. Practice group: "Quick 5" (5 questions, about 5 minutes), "Standard" (20, about 20 minutes), "Deep" (30, about 35 minutes), "By topic" (opens Learn).
- Starting a Mock or Mini mock opens a start sheet: title "Before you start", bullets "100 questions. 120 minutes. +2 for a right answer, -0.66 for a wrong one. No answers shown until you submit. You can pause if you need to; the real exam has no pause.", primary "Start the clock", ghost "Not now". Offer a small "Download for offline" toggle on by default (preloads the question set).
- States: first use (no answers): Check is recommended and other tests show their rows normally. Mock unavailable (fewer than 25 unseen questions): row disabled with "Needs 25 new questions. You have 9 left." Offline: all rows work if their question set is cached; otherwise "Connect once to download this set." Error: global pattern.
- Interactions: chip selection filters instantly; rows press as in 0.2.
- Events: `viewed_screen {screen: test}`, `opened_next_action {screen: test}`, `started_session {kind, subject, planned, entry: test_hub}`.

---

## 7. Question player

One component, two modes. Used by Check, Checkpoint, Practice, Revise (with extras in section 11) and Mock.

### 7.1 Shared layout
- Top bar: close button (left), meter with "3 of 10" (centre), subject tag (right). In Mock the timer replaces the subject tag.
- Question stem in Figtree 19. Statement questions render each statement on its own line with its number.
- Four `OptionButton`s with letters A to D. States: idle, chosen, correct, wrong, ruled-out.
- The tab bar is hidden. The trap name is never shown before answering.
- Closing in Practice, Check and Checkpoint asks "End this session?" with "Keep going" (primary) and "End and save" (secondary). Answers so far are kept and counted.

### 7.2 Practice mode (Check, Checkpoint, Practice)
Order of steps for each question:
1. The student taps an option. It becomes "chosen" (ink border, filled letter). They can change it; each change adds 1 to `changes`.
2. Each option has a small "rule out" control (cross, 48 px) on the right. Tapping strikes the option through and dims it (state ruled-out). Tapping again restores it. The list of struck options is stored in `eliminated`. A ruled-out option cannot be chosen until restored.
3. When an option is chosen, a row slides in below the options (200 ms): "How sure are you?" with three equal segments: "Sure", "Fairly sure", "Guess". Nothing is preselected.
4. The primary button "Check" sits pinned at the bottom. It is disabled until an option and a confidence level are both chosen. The disabled label changes to guide: "Choose an answer", then "Choose how sure you are", then "Check".
5. Ghost link above the button: "Skip this question". Skipping counts as skipped (not wrong, not fair evidence) and shows the result panel with the answer, without marks.
6. On Check, lock the options and slide up the result panel (240 ms). The question stays visible above it with the chosen option marked and the correct option marked green.

### 7.3 Result panel
- Tint: `--good-soft` for correct, `--bad-soft` for wrong, `--sunk` for skipped. Maximum height 70% of the screen, scrolls inside. The Continue button is pinned to the panel's bottom edge, so it is always in thumb reach.
- Contents, top to bottom:
  1. Verdict line, 22 px: "Correct. +2 marks", "Not quite. -0.66 marks", or "Skipped. No marks." Add a tick, cross or dash icon.
  2. One-line reason for the right option.
  3. If wrong and the student marked Sure: tag "Confident mistake" and the line "You were sure, so this will come back first in Revise."
  4. If wrong: "Why did you miss it?" chips (optional, one tap, 48 px): "Did not know", "Confused two options", "Misread", "Guessed". Stores `Reason` on the weak-spot card (`setReason`). Unanswered is fine.
  5. Trap tag with one sentence if the question has a `trap`: for example "Trap: extreme word. Words like always and never are rarely right."
  6. Key fact card (serif). Source line below it.
  7. "Why not the others" expander. After a wrong answer, it is open and shows the chosen and the right option first, then the others. After a correct answer marked Sure, it is closed. After a correct answer marked Guess or Fairly sure, it is open.
  8. Small ghost buttons: "Save for revision" (adds to `bookmarks`) and "Report a problem" (opens a sheet with the reasons wrong answer, unclear, outdated, typo, other, and a short note kept on the device, then "Send"; queued if offline).
- Primary action: "Continue" (pinned). On the last question the label is "See results".
- A correct answer adds nothing to Revise. A wrong answer creates or resets a weak-spot card (`onWrongAnswer`), due at the start of the next local day (logic change L1).
- Interactions: panel slides 240 ms; correct pulse and light vibration; wrong shake; the panel never covers the option rows the student needs to compare (the question and options stay scrollable above).
- Events (per question): `presented_item`, `answered_item`, `skipped_item`, `viewed_feedback {dwellMs}`, `set_reason`, `saved_item`, `reported_item`.

### 7.4 Mock mode
- Used for Mock and Mini mock. No feedback until submission. No trap tags. Marks are shown only on the result.
- Top bar: close (opens "Pause or submit?"), "Q 12 of 100", timer at right. Timer colour: ink above 10 minutes, marigold from 10 minutes, `--bad` from 5 minutes. Announce 30, 10, 5 and 1 minute remaining through the live region only.
- The timer is computed from a stored end timestamp, not an interval, so refreshing or backgrounding never loses time.
- Per question: options with rule-out controls (as 7.2); the "How sure are you?" row; a flag button (marigold flag icon, toggles "Flag for review"); "Clear answer" ghost link.
- Bottom bar: "Previous" (secondary), "Questions" (opens the palette), "Save and next" (primary). "Save and next" is enabled when an option and a confidence level are set. To leave a question blank, the student taps "Next" (ghost, replaces "Save and next" when nothing is chosen). Stored as skipped. Students can return to any question until they submit.
- Palette sheet: a grid of numbered cells, 48 px. Cell states: answered (ink fill), flagged (marigold outline plus flag mark), not answered (outline), current (ring). A filter row: "All", "Flagged", "Not answered". Summary: "82 answered, 6 flagged, 12 not answered".
- Submit: on the last question the primary button is "Review and submit", which opens the Questions palette with a "Submit mock" primary button. The confirm sheet says "Submit your mock? You answered 82 of 100, flagged 6, and have 14 minutes left." Buttons "Submit mock" (primary) and "Keep working".
- Time up: auto-submit and show toast "Time is up. Your mock was submitted."
- Pause: "Pause the mock" in the close menu stops the clock and hides all questions behind "Mock paused. Resume when you are ready." Paused mocks can be resumed for 24 hours, after which they are submitted as they stand. This is allowed because phone calls and bad connections happen; the start sheet says the real exam has no pause.
- Offline: the whole mock runs offline. Answers are stored locally until submit.
- Events: `started_session {kind: mock}`, `presented_item`, `answered_item`, `set_flag`, `opened_palette`, `set_pause`, `completed_mock`.

---

## 8. Session complete
- Purpose: close a practice, revise or check session with one clear gain and one next step.
- Leads with: a count-up line in Fraunces 56: "7 of 10 right". Under it "Net marks +12.7 of 20". For Revise sessions it leads with "9 of 12 recalled".
- Primary action: "Done" (returns to Today, where the next action is already waiting).
- Secondary: "Practise 5 more" (starts Quick 5 on the weakest section), ghost "Review today's mistakes" (only if there are any).
- Below the lead:
  1. A small stack of cards showing what changed: "3 weak spots saved. First review tomorrow." and, after revise, "4 recalled. Next review in 3 days. 1 mastered." with the memory ladder dots.
  2. If a topic reached Strong in this session (3 or more different questions): "Strong now: Writs. Based on 4 answers."
  3. If the session ended early, say "Ended early. 4 answers saved."
  4. First session ever: a quiet line "Your range appears after about 25 answers. You are at 10."
  5. On the second completed session of any day, nothing else is added. No upsell, no streak text.
- Drop all stat tiles that would show 0. Show only lines that have a value.
- States: no questions answered (closed immediately) goes straight back to Today. Offline: fine. Error: global.
- Interactions: the lead number counts up; the weak-spot cards stack in with a 40 ms stagger; with reduced motion, all appear at once.
- Events: `completed_session {kind, items, correct, durationMs, outcome: finished|left_early}`, `opened_next_action`.

---

## 9. Check or checkpoint result
- Purpose: answer "where do I stand and what do I do next" in one screen.
- Leads with: one verdict sentence in plain language, then a score line.
  - Check (12 questions, range not ready): "You got 7 of 12 in Polity." Under it "Net marks 11.36 of 24." Then the line "Your range appears after about 25 answers. You are at 12." with a ring. If under half correct, add: "A first check shows where to begin, not how you will do."
  - Check or checkpoint when `ready`: the verdict "Within reach. Your range is 52 to 61%." with the `RangeBar`, "based on 64 answers", and the marks line (0.3).
  - Checkpoint with a previous estimate: add the change in plain words. If `real`: "Your range has moved up since your last checkpoint. This is larger than normal variation." If not: "No real change yet. Small moves between checkpoints are normal. We call a change real only when it is larger than ordinary variation." If the range fell: "Your range is lower this time. Here is the first step to recover it."
- Then: "Your two weakest sections" as two `Row`s with section name, "3 of 8 right", and a chevron that starts a 5-question practice in that section.
- Then: three short insight rows: "Confident mistakes: 2" (opens Revise filtered), "Skipped: 1", "Guess answers right: 1 of 3 (break-even is 1 in 4)".
- Primary action: pinned at the bottom: "Fix [Section name] now, 5 questions". If the student got everything right: "Keep going: Quick 5".
- Secondary: "Review all 12 answers" (collapsed list, each row with tick or cross icon plus the words "Right" or "Wrong", expandable to show all option reasons, statements shown in full), "See my progress".
- Wellbeing line, shown only when the band is Building or the range fell: "Feeling stressed about your preparation? Tele-MANAS, 14416, is free and open every day." Plain text link, not a banner.
- States: all skipped: "You skipped all 12. That is fine. A check works best when you try." with primary "Try the check again".
- Interactions: net marks and range animate; the first-time sign-in sheet (section 4) opens when the student taps the primary or leaves this screen for the first time.
- Events: `viewed_result {kind, band, ready}`, `viewed_readiness {where: result}`, `completed_checkpoint`, `opened_next_action {screen: result}`.

---

## 10. Mock result
- Purpose: turn a mock into three lines of analysis the student would never do by hand.
- Leads with: the score "86 of 200" (Fraunces 56, count-up), "58 right, 21 wrong, 21 not answered", "Time used 108 of 120 minutes". Mini mock shows "of 50".
- Primary action, first thing below the score: "Review your mistakes (21)". It opens the mistakes review (section 10.1).
- Then three insight rows, each tappable:
  1. "Where you lost marks": the two subjects or sections with the most lost marks, for example "Economy lost 14 marks, mostly banking."
  2. "Your attempt choices": a plain sentence from confidence data. For example "Your Guess answers were right 31% of the time. That is above the break-even of 25%, so attempting them paid about +4 marks." Or, if below: "Your Guess answers were right 18% of the time, below the break-even of 25%. Skipping pure guesses would have saved about 6 marks."
  3. "Time": average 65 seconds a question against 72 allowed, and the slowest subject.
- Then: the updated `RangeBar` (mocks are fair evidence) with the marks line (0.3) and the sentence "Our mocks may be easier or harder than the real paper. Use this as a guide, not a prediction."
- Then: ghost link "See all 100 questions", "Practise your weakest section".
- Wellbeing line as in section 9 if the score is below 40% of the maximum.
- States: submitted with very few answers: "You answered 6 of 100. Your score is shown, but it says little about your level." Offline: result computed locally.
- Interactions: score counts up; insight rows slide in with a 40 ms stagger.
- Events: `completed_mock {correct, wrong, skipped, net, durationMs, flagged, timeUp}`, `viewed_result {kind: mock}`, `opened_next_action {screen: mock_result}`.

### 10.1 Mistakes review
- A pager with one card per wrong or skipped question. Each card shows the stem, "Your answer" and "Right answer", all four option reasons, the key fact, and a trap tag. Primary "Next". Top shows "Mistake 3 of 21". No re-answering.
- On the last card the primary is "Add to Revise". Wrong answers become weak-spot cards when the mock is submitted; skipped questions are added only if the student taps "Add skipped questions to Revise" (ghost). Then: "21 mistakes added. First review tomorrow."
- Events: `reviewed_item {source: mock}`.

---

## 11. Revise hub and Revise player

### 11.1 Revise hub
- Purpose: show what to revise today and make starting it one tap.
- Leads with: due count and the primary button. "12 due today, about 6 minutes" with button "Start revision". Revision is capped at 15 cards a day; the remainder moves forward without any overdue badge. Confident mistakes come first, then the earliest due. (`prioritisedDueCards`, cap is logic change L3.)
- Primary action: "Start revision".
- Secondary:
  - "Confident mistakes (3)": a row that starts a revision of only those.
  - "Due by subject": rows with subject name and due count; tap starts revision for that subject.
  - "Saved questions (5)": opens a list; tapping a row opens the question with its explanation.
  - "Recently mastered": the last 5 cards that graduated, each with the date.
  - "How revision works": a small expander with the ladder "1 day, 3 days, 7 days, 21 days. A wrong answer sends a card back to 1 day. A correct answer at 21 days means mastered."
- States:
  - First use (no cards): `Empty` with heading "Your mistakes will show up here", body "When you get a question wrong, it comes back here at the right time so you remember it.", primary button "Practise a few questions" (goes to Quick 5).
  - Nothing due: heading "Nothing due today", body "Your next review is tomorrow: 4 cards.", primary "Revise early". Revise early runs the active cards without changing the schedule (mode `review`). Secondary text: "This does not change your review dates."
  - Loaded: as above. Offline: works. Error: global.
- Interactions: the due count animates when it changes; rows press as 0.2.
- Events: `viewed_screen {screen: revise}`, `started_session {kind: revise, entry}`.

### 11.2 Revise player
- Same player as 7 with these differences:
  - A distinct header: "Revise" with "3 of 12", and a card badge with the memory ladder: four dots labelled 1, 3, 7, 21 days, filled up to the card's current step. A confident mistake carries a small "Confident mistake" tag.
  - Options appear in shuffled order (`shuffledOrder`) so the student recalls the fact, not the position.
  - Confidence is still chosen before Check.
  - No timer, no marks shown, no reason chips.
- Result panel wording: correct: "Recalled. Next review in 3 days, on Tuesday." Wrong: "Not yet. This card is back tomorrow." At the last step: "Recalled for the last time. This card is mastered." (a marigold line.) The key fact card is always shown.
- Primary action: "Continue". Last card: "See summary".
- Summary: "9 of 12 recalled. 3 back tomorrow. 1 mastered." Primary "Done". Secondary "Practise 5 new questions".
- Events: `reviewed_card {qid, step, recalled, confidence, intervalDays, graduated}`, `completed_session {kind: revise}`.

---

## 12. Progress
- Purpose: show honestly where the student stands and what would move it most.
- Leads with: the overall `RangeBar` (large) with band, range and "based on 64 answers in 2 subjects".
- Primary action: "Practise [weakest section]" (one ink button directly under the range), where the weakest section comes from `prioritySections`.
- Content, top to bottom:
  1. Range block: band name in words, "52 to 61%", "Covers Polity and Economy, 30% of the paper", raw accuracy "58 of 100 right", and the marks line (0.3). "Why this band": two plain lines, for example "Pulling you down: Federalism (3 of 8 right). Holding you up: Preamble (6 of 6)."
  2. "How the score works" ghost link (sheet below).
  3. Per-subject range bars: one `Row` per live subject with subject name, a compact `RangeBar`, the band word, and "n answers". Subjects with too few answers show a meter and "12 of about 25 answers". Current affairs and CSAT show last, greyed, "Coming soon". Each live row opens Subject detail (section 13).
  4. "Last four weeks": "Four weeks ago: 48 to 56%. Now: 52 to 61%." with one sentence of interpretation (below). Shown only when `changeOver` returns a value. Below it, when `likeWithLike` has data: "On questions of the same difficulty, you went from 54% to 61% in the last 14 days."
  5. "Days studied this week" strip (0.4) with "4 days studied this week".
  6. "Your confidence": three rows for Sure, Fairly sure, Guess with "right 74% of the time (n=61)" and one advice line. Guess above 25%: "Your guesses beat chance. Attempt when you can rule out one option." Guess below 25%: "Your pure guesses are below the 25% break-even. Skip them in sections you do not know." Sure below 60%: "Your Sure answers are right only 54% of the time. Slow down on questions that feel familiar."
- Wording for the four-week change (use exactly):
  - Real increase: "Your range has moved up. This is bigger than normal variation."
  - Real decrease: "Your range has moved down. This is bigger than normal variation. Check the sections listed above."
  - Not real: "Your range changed a little. Moves this small are normal from week to week, so do not read much into them."
- How the score works sheet (title "How your score works"):
  1. "We estimate your accuracy on UPSC-level questions from your answers."
  2. "Only your first attempt at each question counts. Skipped questions and revision do not."
  3. "Recent answers count more. An answer's weight halves every 21 days."
  4. "The blue band is an 80% range. Your true level is inside it about 8 times in 10."
  5. "We start cautious and move towards your real accuracy as you answer more."
  6. "The 50% and 65% lines are our bands. About 65% accuracy on roughly 87 attempted questions matched last year's general cut-off."
  - Button (primary): "Got it". Secondary: "This does not feel right" starts a 5-question check on the weakest subject and logs the tap.
- States:
  - First use (no answers): `Empty`: heading "Your range will show here", body "Answer about 25 questions and we will show where you stand.", primary "Take a check".
  - Not ready: range block replaced by a ring and counts, per-subject rows still show counts. No band.
  - Loaded: as above. Offline: computed on device. Error: global.
- Interactions: the range marker and band animate on first view and on change; rows press as 0.2; the days strip fills left to right.
- Events: `viewed_screen {screen: progress}`, `viewed_readiness {where: progress, band, ready, n, rangeWidth}`, `opened_explainer {which}`, `opened_next_action {screen: progress}`.

## 13. Subject detail
- Purpose: show one subject's strength by section and topic and make the next step obvious.
- Leads with: subject name, its `RangeBar`, band word, "based on 22 answers", raw accuracy.
- Primary action: "Practise [weakest section], 10 questions".
- Secondary: "Check this subject" (12 questions), "Revise this subject (4 due)", "Learn this subject" (opens Learn on this subject).
- Sections list: one accordion row per section with name, accuracy with count ("5 of 8 right") when 5 or more answers, otherwise "Needs 5 answers (3 so far)", and a thin meter. Opening a row lists its topics, each with a status pill: Strong, Learning, Weak, Not started, and a count of questions. Topics with no questions are hidden under "Coming soon (n topics)" and are not counted. Tapping a topic opens the Learn topic sheet (section 14).
- Four-week change for this subject, same wording as section 12.
- States: not ready: meter "10 of about 25 answers" instead of a range. First use: heading "No answers in Polity yet", primary "Take a Polity check". Offline: fine. Error: global.
- Interactions: accordion opens in 200 ms; rows press as 0.2.
- Events: `viewed_screen {screen: subject, subject}`, `opened_next_action {screen: subject}`, `viewed_topic`.

---

## 14. Learn
- Purpose: let a student learn a topic before or between tests, and find what to practise.
- Leads with: "Continue where you left off" card (the last topic opened, or on first use "Start with [highest-need topic]").
- Primary action: the Continue card button "Continue" (opens the topic sheet).
- Subject switcher: horizontally scrolling chips for the 7 live subjects, then "Current affairs" and "CSAT" as disabled chips with "Soon". Selection is remembered.
- Topic grid for the selected subject: sections as headings; topics as tiles (2 columns on phones, 3 from 600 px, at least 64 px tall, 48 px minimum width). Each tile has the topic name, a status word and a small icon, and is coloured by status: Strong (good-soft with tick), Learning (info-soft), Weak (bad-soft with a dot), Not started (sunk). Colour plus word, never colour alone. A "Grid / List" toggle switches to a plain list with the same data. Topics with no questions are collected under a collapsed "Coming soon (n topics)" row and are not counted anywhere. The network graph is not part of v1.
- Topic sheet (opens on tile tap, 240 ms): title, status word, one line "What this covers", 3 to 6 key facts in serif text with the source line, "Connected topics" as 3 to 5 chips (tapping opens that topic's sheet), "Your answers: 4 of 6 right" when any exist.
  - Primary: "Practise this topic, 5 questions" (Practice mode, first attempts count). A line above explains: "Your first answer to each question counts towards your score."
  - Secondary: "I know this. Test me with 5 harder questions" (hardest questions first; 4 of 5 right marks the topic Strong). Ghost "Save these facts" adds them to the saved list.
  - Abbreviations are written out on first use in every key fact (for example "Directive Principles of State Policy (DPSP)").
- Trap lessons section, below the grid: heading "Trap lessons" with one row per trap (extreme word, partly true, similar names, chronology, scope swap, negation, number detail), each with a "Done" tick when in `lessonsDone`. A lesson is interactive: it shows a worked example with 3 statements, the student taps True or False on each before the reveal, wrong options strike through as they go, then 3 short drills. Primary "Next" on each step; last step "Finish lesson". For students who score 3 of 3 on the drills first time, show "You already spot this one. Skip to drills" from the second visit.
- States:
  - First use: grid all Not started. Empty subject (below 20 questions): the chip is disabled with "Soon".
  - Loaded: as above. Offline: topic sheets work if cached; otherwise "Connect once to download this subject".
  - Error: global.
- Interactions: tiles press and tint; the sheet slides up; status colours animate when a topic changes status after a session; lesson strike-throughs animate in 200 ms.
- Events: `viewed_screen {screen: learn}`, `viewed_topic {subject, topic, status}`, `started_session {kind: topic}`, `opened_lesson {trap}`, `completed_lesson {trap, drillCorrect}`, `saved_item {kind: facts}`.

---

## 15. Settings
- Purpose: control account, goals, display and data in one calm list.
- Opened from the avatar in the top bar. Full-screen, with a back button. No primary button; each row acts on its own.
- Sections and rows:
  1. Account: signed-in email or "Saved on this device only", "Sign in" (opens section 4), "Sign out".
  2. Profile: attempt, working or not, time per day, optional first name. Copy: "Used only to shape your plan."
  3. Exam date: date field, default 23 May 2027. Helper: "Change this only if UPSC moves the exam."
  4. Daily goal: segmented "Quick, 5 min", "Standard, 15 min", "Deep, 45 min". Reminder: toggle plus time field, "We send one reminder a day, at your time." "Add to my calendar" downloads a calendar file and shows the toast "Calendar file saved. Open it to add the daily reminder."
  5. Theme: segmented "System", "Light", "Dark".
  6. Text size: segmented "Normal", "Large". Preview line below.
  7. Language: read-only row. Copy: "Questions and explanations are in English. Hindi will be added only after Hindi-medium teachers have reviewed it."
  8. Privacy and analytics: toggle "Share anonymous usage data", link "What we collect", link "Privacy notice". Copy: "The app works the same if this is off. We never collect question text, notes, contacts or location."
  9. Your data: "Export my data" (downloads a JSON file with answers, cards, sessions and settings; toast "Your data was saved to a file."), "Delete my account and data" (danger button; opens a confirm sheet "This deletes your answers, weak spots and account from this device and from our servers. It cannot be undone." with "Delete everything" and "Keep my data").
  10. Support: "Feeling stressed about your preparation? Tele-MANAS, 14416, is free and open every day." (tel link), "Send feedback", "Report a problem".
  11. Plans: row "Plans" opens section 16.
  12. About: app version, content version, "How the score works" link.
- States: signed out: Account row says "Saved on this device only". Offline: sign-in, delete from cloud and feedback show "Needs a connection"; local export works. Error: inline per row.
- Interactions: toggles change immediately and show a short "Saved" toast; theme and text size apply live.
- Events: `set_setting {key, value}` (never free text), `consented_analytics {accepted}`, `exported_data`, `deleted_account {scope}`, `signed_in_account`, `opened_support {where}`.

## 16. Plans (interest only)
- Purpose: learn who would pay, without taking payment.
- Leads with: title "Plans" and the line "UPSC Bytes is free to try. Paid plans are not open yet. Tell us what you would want."
- Primary action: "Tell me when Prelims Pass opens" on the Prelims Pass card.
- Cards (provisional packaging, to be confirmed before beta):
  1. "Free": daily practice, revision, your range, one check per subject.
  2. "Prelims Pass, about Rs 2,999": all subjects, unlimited checkpoints and mocks, full revision queue.
  3. "Pass Plus, about Rs 4,999": everything in Prelims Pass, plus a personal readiness review before Prelims.
  - Pass Plus and Free have secondary buttons: "I am interested" on Pass Plus. Free has no button.
- After a tap: toast "Thanks. We will tell you before it opens. No payment is taken." Then an optional one-tap question "What price would feel fair for the Prelims Pass?" with chips "Under Rs 1,000", "Rs 1,000 to 2,000", "Rs 2,000 to 3,000", "Above Rs 3,000", and a "Skip" link. Stores `interest` and the price band only.
- States: first use is the only state. Offline: the tap is queued. Error: global.
- Interactions: tapped card gets an ink border and a "You asked to be told" tag.
- Events: `viewed_screen {screen: plans}`, `set_interest {tier}`, `set_price_band {band}`.

---

## 17. Event taxonomy

Every event goes through `track()`. Names are `verb_object` as the logic layer forwards them to analytics. Automatic context on all events: `session_id`, `seq`, `offline`, `app_version`, `content_version`, `screen`. Properties below are the `result` and extra `context`. Forward only when `consent.analytics` is true; otherwise events stay on the device.

| Event | Properties |
| --- | --- |
| viewed_screen | screen, subject (if any), from |
| started_onboarding | none |
| set_profile | attempt, working, hours |
| consented_analytics | accepted |
| completed_onboarding | durationMs |
| set_start_path | path, recommended |
| presented_signin | trigger |
| skipped_signin | trigger |
| signed_in_account | method (google, email) |
| started_session | kind, subject, topic, planned, entry (today_hero, tile, test_hub, reminder, result, topic_sheet, subject_detail), reminderOpened |
| presented_item | qid, subject, topic, difficulty, position, reason (new, due, checkpoint, mock), firstAttempt, fair |
| answered_item | qid, mode, subject, correct, confidence, responseMs, timeToFirstTapMs, changes, eliminatedCount, rapid (responseMs under the threshold), firstAttempt |
| skipped_item | qid, mode, responseMs |
| viewed_feedback | qid, dwellMs, reasonsExpanded, factOpened |
| set_reason | qid, reason |
| saved_item | qid or kind |
| reported_item | qid, reason |
| set_flag | qid, flagged |
| opened_palette | position |
| set_pause | paused |
| reviewed_card | qid, step, recalled, confidence, intervalDays, graduated |
| reviewed_item | source, qid |
| completed_session | kind, items, correct, durationMs, outcome (finished, left_early) |
| completed_mock | correct, wrong, skipped, net, durationMs, flagged, timeUp |
| completed_checkpoint | n, correct, bandBefore, bandAfter, rangeWidthAfter, changeReal |
| viewed_result | kind, band, ready |
| viewed_readiness | where, band, ready, n, rangeWidth, subject |
| opened_explainer | which (how_score_works, why_band, this_feels_wrong) |
| opened_next_action | screen, kind, source |
| viewed_topic | subject, topic, status |
| opened_lesson | trap |
| completed_lesson | trap, drillCorrect |
| set_reminder | enabled, time |
| set_setting | key, value (non-text only) |
| set_interest | tier |
| set_price_band | band |
| opened_support | where |
| exported_data | none |
| deleted_account | scope |
| presented_error | screen, kind |

## 18. Logic-layer changes this spec needs
These are requests to the logic owner. They are not UI work.
- L1. Weak-spot due time is the start of the local calendar day, N days after the mistake (1, 3, 7, 21), instead of exactly 24 hours times N. `onWrongAnswer` and `onCardRecall` change; add tests for a 10:30 pm mistake being due at 00:00.
- L2. `topicStates`: "strong" needs at least 3 attempts and accuracy at or above 0.7.
- L3. A daily revision cap of 15 cards in `prioritisedDueCards` callers; the rest stay due and appear tomorrow, with no overdue count shown.
- L4. Mark an answer `rapid` when `responseMs` is below 3 seconds for short items or 5 to 10 seconds for long statement items, and exclude rapid answers from fair evidence.
- L5. A `daysStudiedThisWeek(sessions, answers, cards, now)` helper that implements 0.4.
- L6. A `track` wrapper that adds `session_id`, `seq`, `offline`, `app_version` and `content_version`.
- L7. Mock draft persistence (end timestamp, answers, flags, pause state) so a refresh never loses a mock.
- L8. A `review` mode for "Revise early" that never changes card dates or readiness.
- L9. `nextBestAction` returns a Learn action when `startPath` is `learn` and there is no fair evidence (today it returns a daily practice).
