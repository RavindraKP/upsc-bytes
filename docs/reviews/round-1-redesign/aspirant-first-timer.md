# Round 1 review: aspirant-first-timer (Sana)

Reviewer: Sana, 22, final-year BA student in Lucknow, first attempt in 2027, has not studied Polity or Economy. Viewport 390 x 844, touch, fresh storage. Build `/tmp/round1`, port 8113. Screenshots: `docs/reviews/round-1-redesign/shots/aspirant-first-timer/`. Not tested this round: the Check and Mock flows (I avoided them on purpose), day-2 return, the Plan screen.

## 1. Verdict

- Would I use it: yes. For the first time, the app offers a way to start with reading and not with a test. "Learn first" is pre-selected for me and marked "Recommended for you".
- Would I come back tomorrow: probably. Today's screen says "Pick a topic to learn" and "Read the key facts first. Questions come when you are ready." I could not test day 2 with real progress.
- Would I pay: not yet. The reading is only 4 short facts per topic, so it is a good start but not enough to learn Polity from. I would pay when a topic has fuller explanation.

## 2. Baseline issues: fixed or not

| Baseline issue | Status | Evidence |
| --- | --- | --- |
| 1. No way to learn without being scored (Blocker) | Mostly fixed. A "Learn" tab, a "Learn first" onboarding choice, a "Start here" card and topic pages with key facts and no marks all exist. Still open: the key facts are thin, and the only follow-up is a scored practice set. | 05-step2.png, 06b-viewport.png, 07b-vp.png |
| 2. First run tests a beginner before teaching | Fixed. Three equal choices, and Learn first is recommended. "Check" now says it is 12 questions in one subject, "Pick a subject you have studied". | 05-step2.png |
| 3. Numbers contradict each other | Not fully tested, as I did not take a check. The empty states are honest: "0 of about 25 answers to show your range", no fake percentages. | 14-reload.png, 13-tab-Progress.png |
| 4. Jargon | Partly fixed. The new screens use plain words ("range", "Not started", "Skipped. No marks."). Still unexplained: "Trap: scope swap", "Checkpoint", "Mini mock", "Part III", "justiciable", and the trap cards on Learn. | 07b-vp.png, 12-skip.png |
| 5. Weak spots due 24 hours later | Not tested. | none |
| 6. Revise has no action on day 1 | Fixed for the empty state. Revise says "Your mistakes will show up here" with a button "Practise a few questions" and a "How revision works" link. | 13-tab-Revise.png |
| 7. Onboarding defaults and name | Fixed. Nothing is preselected, "Step 1 of 2" is correct, the header and the home screen say UPSC Bytes. | 03-after-start, 04-filled |
| 8. Map unreadable on phone | Fixed. The graph is replaced by a Grid/List of topics, grouped by heading, with a subject strip. | 06b-viewport.png |

## 3. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 4 | Clear promise and calm. But it still says "A short check shows where you stand", which is what I feared. |
| J2 Get started | Yes | 1 on the welcome screen, then 4 choices, Continue, Start: 8 taps, about 1 minute | 4 | The "I am 18 or older" box is easy to miss. |
| J3 Take an assessment | Skipped on purpose | n/a | n/a | Not tested. |
| J4 Revise | Partly (empty state only) | 1 | 4 | Clear and kind on day 1. |
| J5 See progress | Partly (empty state only) | 1 | 4 | Clear promise: "Answer about 25 questions". |
| J6 Explore and learn | Yes | 1 ("Start here") | 4 | The key facts are short and abbreviation-heavy. |
| J7 Come back tomorrow | Partly | 0 | 4 | Reload shows "Pick a topic to learn" even after I had opened a topic (see issue 3). |
| J8 Learn without being scored | Yes | 0 from Learn, or the home screen's "Open Learn" | 4 | Reading is unscored. Practice, once started, is scored. |

## 4. Top issues

**1. Major. Learn content is too thin to learn from (J8).** Fundamental Rights has four sentences, such as "Part III (Articles 12 to 35) contains the Fundamental Rights; they are justiciable." I do not know what "justiciable" or "voids" means, and nothing says why this matters. Evidence: 07b-vp.png. Fix: add a short "In simple words" paragraph per topic and a one-line meaning for each term, and name one free book or NCERT chapter to read next.

**2. Major. The practice after reading is scored, and the warning is easy to miss.** The topic page says "Your first answer to each question counts towards your score" in small grey text above the main button "Practise this topic, 5 questions". The question I got ("How many of the above confer rights only on citizens of India?") was hard for a person who had just read four facts. Evidence: 08-buttons.png, 10-practice.png. Fix: offer a "Try without marks" option on the topic page, or make the score warning part of the button label. Keep "Skip this question", which works well and shows all the explanations (12-skip.png).

**3. Major. Reading a topic is not remembered.** After "Start here" the topic still showed "Not started" in the list, and the home screen, after a reload, still said "To begin: Pick a topic to learn". "Save these facts" showed "Saved. Find them in Revise." but my Revise tab was not checked afterwards. I could not see a sign that I had made progress. Evidence: 07-start-here.png, 14-reload.png. Fix: mark a topic "Read" once the facts are opened, and show "Topics read: 1 of 51" on the home screen. That makes the syllabus feel finite.

**4. Minor. Jargon remains.** "Trap: scope swap" and "Counting Trap" appear without explanation, "Checkpoint" and "Mini mock" are not explained on the Test tab, and the Learn page lists six "trap lessons" before I know a topic. Evidence: 12-skip.png, 13-tab-Test.png. Fix: add one plain sentence for each, and move the trap lessons below the topics or into Test.

**5. Minor. The "Start here" card and the topic page do not match.** The card says "Fundamental Rights" but the page's only connected topic is "Constitutional remedies and writs", and the full topic list (about 60 topics) appears below the topic page, so the screen feels very long. Evidence: 07-start-here.png. Fix: show the topic page alone, as a screen of its own.

**6. Minor. The header logo is drawn badly.** A small icon overlaps the letter "y" in "Bytes" on every screen. Evidence: 06b-viewport.png, 13-tab-Progress.png. Fix: check the logo's SVG width.

**7. Minor. Greeting and promise.** "Good morning" was shown while I had not checked the time. Also the welcome text still leads with "A short check". Fix: use a neutral "Welcome" and say "Learn a topic, then check yourself".

## 5. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 (Test tab or "Take a test" card) | Test tab has a recommended "Start check", plus subject filter. |
| Revise | 1 | Empty state explains how cards appear. |
| See progress | 1 | Empty state says when it starts. |

One primary action per screen: Welcome yes (Get started). Onboarding step 2 yes (Start). Home yes (Open Learn), though three equal cards follow. Learn yes (Start here). Topic page: two buttons of near equal weight, and "Save these facts" is a plain text link. Progress yes. Revise yes.

Touch feedback: options, chips, tabs and buttons look tappable. Topic cards in the grid respond to taps.

## 6. What works

- "Learn first" is recommended and plainly says "No test now." (05-step2.png)
- The Learn tab opens on one suggested topic with "Start here" and a Polity grid with "Not started" labels. It shows the whole subject as a list of small boxes, which feels possible.
- Skipping a question shows the answer, reasons and a key fact, with "Skipped. No marks." (12-skip.png)
- Empty states on Today, Progress and Revise are kind and say exactly what to do.
- No percentages are shown before there is enough data.
- The "Why not the others" explanations are good.

## 7. In my words

- "For the first time it let me read before it tested me. That is what I wanted."
- "Four facts are a start. I still do not know what 'justiciable' means."
- "I read a topic, and the app still says Not started. I want it to count."
- "The Polity grid looks like a list I could finish, not a spider web."
