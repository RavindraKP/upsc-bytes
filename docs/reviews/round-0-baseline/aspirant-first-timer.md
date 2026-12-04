# Round 0 baseline review: aspirant-first-timer (Sana)

Reviewer: Sana, 22, final-year BA student in Lucknow, first attempt in 2027. She has read a little history and has not studied Polity or Economy. Viewport 390 x 844, touch, fresh storage. Build: `/tmp/baseline`, served on port 8103. Screenshots: `docs/reviews/round-0-baseline/shots/aspirant-first-timer/`.

Note on the name: the build still says "Prelims Readiness" in the header and the browser tab title. "UPSC Bytes" does not appear anywhere (01-first-screen.png).

## 1. Verdict

- Would I use it: not yet. The first thing it does is test me on Polity, which I have not studied. It never offers a way to learn a topic before being tested on it.
- Would I come back tomorrow: maybe once. The kind wording after sessions helped, but the next evening Revise still showed nothing due, so there was no clear reason to open it.
- Would I pay: no. Right now it is a quiz app for people who have already studied. For a beginner it would need a learn-first path.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 3 | Clear that it is a Prelims test app, but nothing for someone starting from zero. "Second attempt" and "4 to 6 hours" are already selected. |
| J2 Get started | Yes | 4 from first open (First, study-hours dropdown open and choose, Start), about 1 minute | 4 | Quick, but it leads straight into a scored Polity test. No "I haven't studied this yet" option. |
| J3 Take an assessment | Yes | 12 questions, about 30 taps | 2 | I scored 2 / 12 and got net marks of 0.04, with no context. The explanations are shorthand ("Gandhian DPSP", "no amending FRs"). Discouraging. |
| J4 Revise | Partly | 1 to the Revise tab; on day 2, 2 to start review | 2 | Day 1: nothing due and no action to take. Cards cannot be tapped. "Review 7 due now" opens "Today's session 1 / 20". |
| J5 See progress | Partly | 1 | 2 | "Accuracy estimate 46%" contradicts my 2 / 12. Shows a 50% estimate for Parliament, where I answered nothing. Trap names are jargon. |
| J6 Explore and learn | Yes (practice only) | 3 plus a scroll (Map, topic, Practise) | 3 | The map graph is unreadable on a phone. The topic card and its button sit below the fold. Explanations after each answer are good. |
| J7 Come back tomorrow | Partly | 0 | 2 | At 7 pm the next day: 0 cards due, and each card says "Due in 1 day". At 11 pm: 7 due. Home mentions them only in the small grey line under "Start today's session". |
| J8 Learn a new subject without being scored | No | none | 1 | Every route is a scored quiz (+2 / -0.66). The only learning content is a one-line topic summary, and Plan says "Read in your own books". |

## 3. Top issues

**1. Blocker. No way to learn a subject without being scored (J8).**
- Screens: Map topic card, Plan, Home.
- What happened: I looked for somewhere to learn Polity from the start. The Map says "Tap a topic to practise it", and the only button on a topic is "Practise this topic and its links (N questions)", which is scored and changes my accuracy estimate. The topic card has one sentence of summary. Plan's "This week's priorities" says "Read in your own books: Right to equality, Right to freedom, Right to privacy", but I do not have those books and the app does not name any. The trap lessons ("Outsmart the Examiner") teach exam technique, not the subject. The nearest thing to learning was skipping a question during practice, which shows the explanations. That is a workaround, not a feature.
- Evidence: 21-preamble-card.png, 52-no-questions-topic.png, 25-plan-full.png, 41-after-skip-in-session.png.
- Fix: add a "Learn this topic" action on each topic card and on each Plan priority. It would open 4 to 6 short cards in plain words, built from the existing key facts and option reasons, followed by 2 or 3 "Try it" questions that are not marked and do not change readiness or weak spots. Show it as the primary button when a topic is "Not started", and move "Practise" to second place.

**2. Major. The first run tests a beginner before teaching anything, and the result discourages.**
- Screens: Onboarding, check, check result.
- What happened: I chose "First" attempt, but the app still sent me straight into a 12-question Polity check. Every question showed a trap tag ("The Almost-Right Option"), and one showed "PYQ 2024", which I did not understand. The result says "Correct 2 / 12, Net marks 0.04" with no comparison or reassurance. The only button is "Go to my home screen". On day one this would make me close the app.
- Evidence: 01-first-screen.png, 03-first-question.png, 08-pyq-label.png, 09-result-top.png.
- Fix: when "First" is chosen, offer two equal options: "Take a 10-minute check" or "Start with the basics (no marks)". Above the result, add one plain line such as "Most first-timers score low here. This only shows where to begin." Replace "Go to my home screen" with a single next step that names a topic, for example "Start learning Rights and duties".

**3. Major. Numbers contradict each other, so I did not trust the scores.**
- Screens: Result, Progress, Plan, session summary.
- What happened: the result showed 2 / 12 correct. Progress then showed "Accuracy estimate 46%" and "Net marks per attempt 0.57", which does not match the 0.04 net marks from the result. Plan gave "Parliament: Estimated accuracy 50%" although I had skipped the only Parliament question. The session summary said "46% → 47% (+0.2 points)", where the rounded numbers and the change disagree. One correct answer made a section "100%".
- Evidence: 09-result-top.png, 16-progress.png, 17-progress-full.png, 25-plan-full.png, 34-session-summary.png.
- Fix: until the 20-answer threshold, show only plain counts ("2 right, 6 wrong, 4 skipped"). Add a one-line explanation under "Accuracy estimate" saying it starts from an average student and moves with your answers. Show "Not tried yet" instead of an estimate for sections with no answers. Show the change with the same rounding as the two numbers.

**4. Major. Jargon is used without explanation.**
- Screens: Question, result, Revise, Home, Progress.
- What happened: I met "band", "weak-spot card", "Net marks", "PYQ 2024", "The Almost-Right Option", "The Half-True Statement", "DPSP", "FRs", "Part IXA" and "Twelfth Schedule" without any explanation. The key facts read like a topper's notes, for example "Art 40: village panchayats (Gandhian DPSP). 39A free legal aid; 44 uniform civil code".
- Evidence: 03-first-question.png, 10-result-full.png, 13-revise.png, 11-home.png, 17-progress-full.png.
- Fix: write abbreviations out in full in key facts ("Directive Principles of State Policy (DPSP)"). Replace "PYQ 2024" with "Asked in UPSC Prelims 2024". Show the trap tag only after I answer. Rename "band" to "readiness level" and add a one-line meaning. Add a small "What's this?" link beside "Net marks" and "weak spots".

**5. Major. Weak spots fall due 24 hours after the mistake, not the next day.**
- Screens: Revise, Home on day 2.
- What happened: I missed the cards at about 10:30 pm IST. At 7 pm the next day, Revise showed "Due now 0" and every card said "Due in 1 day". The home screen gave no reason to revise. The cards only became due at 11 pm. A student who studies in the morning would never see them on the "1 day" schedule the screen promises.
- Evidence: 44-day2-first-screen.png, 45-day2-revise.png, 47-day2-late-revise.png.
- Fix: make cards due at the start of the next local calendar day, and label them "Due tomorrow" or "Due today".

**6. Major. Revise has no action on day 1, and the review button does not do what it says.**
- Screens: Revise, review session.
- What happened: on day 1 Revise listed 6 cards with "Due now 0" and no button, and tapping a card did nothing. On day 2, "Review 7 due now" opened "Today's session 1 / 20" instead of a 7-card review. Skipped questions from the check were never added to my weak spots, although they were exactly what I did not know. The note says "Confident mistakes come first", but in the list my confident mistake was fourth because the list is grouped by section. It did come first in the review session.
- Evidence: 13-revise.png, 14-revise-full.png, 15-revise-card-tapped.png, 48-review-due-q1.png.
- Fix: let me tap a card to see the full question and explanation. When nothing is due, add a "Revise early" or "Read my weak spots" action. Make "Review 7 due now" run only the due cards, numbered 1 / 7. Add skipped questions as weak spots, or ask "Add skipped questions to revision?". Put confident mistakes at the top of the list.

**7. Minor. Onboarding defaults and copy are wrong for a first-timer.**
- Screen: Onboarding.
- What happened: "Second" attempt and "4 to 6 hours" were already selected, so a hurried first-timer would be profiled as a repeater. The text promises "Four quick questions" but there are five. The header still reads "Prelims Readiness".
- Evidence: 01-first-screen.png.
- Fix: preselect nothing for attempt and hours, and require a choice. Correct the count, or say "a few quick questions". Change the header and the page title to UPSC Bytes.

**8. Minor. The map is hard to use on a phone.**
- Screen: Map.
- What happened: the graph labels are too small to read at 390 px, and the many crossing dashed lines felt overwhelming rather than manageable. Tapping a topic in "All topics" jumped the page to the top and zoomed the graph, while the topic's details and its button stayed below the fold. "Historical background" says "No questions yet" yet offers "Practise this topic and its links (4 questions)". Of the 66 topics, 32 have no questions, which is half the syllabus. The legend counts are the only way to discover this.
- Evidence: 18-map.png, 23-list-after-tap-citizenship.png, 52-no-questions-topic.png.
- Fix: on phones, show the topic list first with the graph behind a "Show map" toggle. Open the tapped topic as a bottom sheet with its button visible. For topics with no questions, word the button "Practise linked topics (4 questions)".

## 4. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 ("Start today's session", or Quick 5 or Deep session) | The one-time Polity check is not reachable again. I found no mock test. |
| Revise | 1 to the Revise tab; 2 to start a review when cards are due | Due cards are also folded into "Start today's session", but only the small subtitle says so ("7 weak spots + practice"). |
| See progress | 1 (Progress tab) | Reachable, but hard to trust (issue 3). |

One primary action per screen:
- **Home:** yes, "Start today's session" is clearly primary. But Quick 5, Deep session, the Examiner card and the plan prompt compete below it, and nothing marks today's session as done after I finish it (43-home-end-of-day1.png).
- **Check question:** yes.
- **Check result:** only "Go to my home screen", which is a weak next step.
- **Revise, day 1:** no primary action.
- **Revise, day 2:** yes, "Review 7 due now".
- **Progress:** no primary action. The only button on the screen is "Reset all my data", a destructive action.
- **Map:** the primary button ("Practise this topic") is below the fold on first view.
- **Plan:** "Save my plan" is clear, but the priority rows cannot be tapped.
- **Practice feedback:** "Next" is below the fold after the explanations (32-topic-practice-feedback.png).

Touch feedback: options, confidence buttons and tabs all respond visibly. Static elements I wanted to tap:
- weak-spot cards
- Progress section rows
- Plan priority rows

## 5. What works

- **Instant feedback in practice:** a reason for every option, then a key fact and a source (32-topic-practice-feedback.png, 33-topic-q2-wrong.png). This is the closest the app gets to teaching, and it is good.
- **Skipping in practice:** a skipped question still shows the answer and the reasons, without losing marks (41-after-skip-in-session.png).
- **The "When to attempt" lesson:** plain, short and useful. It explained negative marking better than my coaching friends did (27-lesson-when-to-attempt.png).
- **Kind copy after mistakes:** "1 new weak spot caught today, which is good: better here than on 23 May." and "The Half-True Statement got you this time. It won't next time." (34-session-summary.png).
- **Ending early:** "End session here" is available at any time, and ending early still counts as a session and keeps the streak.
- **Review order:** confident mistakes do come first in the review session, and they are clearly labelled (48-review-due-q1.png).
- **Mistake reasons:** the optional "Why did you get this wrong?" chips are quick and do not interrupt.
- **Countdown:** "171 DAYS TO PRELIMS" gives a calm sense of time rather than panic.

## 6. In my words

- "I told it this was my first attempt, and it still started by testing me on Polity, which I haven't even opened yet."
- "2 out of 12 and 0.04 marks on day one. Then another screen said 46%. Which one is me?"
- "When I got a question wrong in practice, the explanation for each option actually taught me something. I wish I could read that before answering."
- "It told me to 'read in your own books'. Which books? That is exactly what I don't know."
- "The map made the syllabus look like a spider web. A simple list of where to start would make me feel it is possible."
