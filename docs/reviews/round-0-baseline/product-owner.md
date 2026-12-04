# Product owner review: round 0 (baseline build, 13 November)

Reviewer: product-owner. Build: static folder /tmp/baseline, served on port 8105. Viewport 390 x 844, touch, mobile, fresh storage. Persona answers: third attempt, up to 2 hours a day, working, English medium. Screenshots are in `shots/product-owner/`.

The build still carries the old name, Prelims Readiness. Sign-in, mocks, paid plans and the new readiness model are not in this build, so they are judged only as gaps.

## 1. Verdict

- Would I use it? Yes, for Polity practice. The questions, option-by-option reasons and the gain card are good. But the first session does not tell me where I stand.
- Would I come back tomorrow? Maybe. The next morning, home looks the same as yesterday and Revise says 0 due. The pull to return only appears more than 24 hours later.
- Would I pay? Not yet. There are 36 questions and a single subject. The repeats show within minutes, and nothing is saved beyond this phone.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 4 | The headline is clear. The header says "Prelims Readiness" and "Polity · beta", and nothing says what happens after the check. |
| J2 Get started | Yes | 4 (3 changes + start), about 3 seconds | 4 | The form is pre-filled for a full-time second-attempt aspirant, so a working repeater has to change three answers. The copy says "Four quick questions" but there are five fields. |
| J3 Take an assessment | Yes | 24 taps for 12 questions (answer + confidence) | 3 | The result shows 7/12 and "Net marks 11.36" with no scale, no band, no sections and no next step. The only button sits below 12 review cards. |
| J4 Revise | Day 1: no. Day 2: yes | 1 to see cards, 2 to review (Revise, then "Review 5 due now") | 2 | Day 1 shows "Due now 0" and the cards cannot be tapped, so it is a dead end. The next morning still shows 0 due, because "1 day" means 24 hours. |
| J5 See progress | Yes | 1 | 3 | It is one long scroll. The accuracy figures disagree with the result screen, and the section table shows 100% or 0% from a single question. |
| J6 Explore and learn | Yes | 2 (Map, then "Practise this topic and its links") | 4 | The map opens on my weak topic, which is good. But the graph is unreadable on a phone and 32 of 66 topics have no questions. |
| J7 Come back tomorrow | Yes | 0 | 3 | The next morning, home is unchanged. In the evening, due cards show only as a small subtitle on the main button. |
| J8 Navigation map and top 5 changes | Yes | n/a | n/a | See section 7 |

## 3. Top issues, ranked

**1. Blocker. The diagnostic result does not deliver the promise (Result screen).**
- What happened: I spent 10 minutes on the check, and the result gave me "Correct 7/12" and "Net marks 11.36". It did not say 11.36 out of what. The band is held back: "Your readiness band appears once you've answered 20 questions." There is no section summary and no recommendation. The only action, "Go to my home screen", sits below all 12 review cards. The answers I got right have no explanation, and my "Sure" answers are not flagged as confident mistakes on this screen.
- Evidence: `09-result-top.png`, `10-result-full.png`.
- Fix:
  - Show a provisional band with an honest range straight after the check (for example "Early estimate: Within reach, 50 to 65%, firms up after 20 answers"), or make the check 20 questions.
  - Under the band, show the two weakest sections and one button pinned at the top: "Fix Federalism now (5 questions)".
  - Show "out of 24" next to net marks.

**2. Major. "What to do next" is hidden on the Plan tab and cannot be tapped (Plan).**
- What happened: The ranked "This week's priorities" list (Judiciary, Federalism, Local government) is the most useful thing in the app. It sits below the plan form on the Plan tab. The rows are static, and they tell me to "Read in your own books" instead of letting me practise here.
- Evidence: `26b-plan-full.png`.
- Fix: Put the top priority on Home as the primary card. Make each priority row open a 5-question practice for that section. Keep "read in your books" as a secondary line.

**3. Major. Home has six actions competing and does not point to Revise or Progress (Home).**
- What happened: Home shows the readiness card, the syllabus card, "Start today's session", "Quick 5", "Deep session", "Outsmart the Examiner" and the plan prompt. Three of these are session sizes of the same action. Due weak spots appear only as the small subtitle "5 weak spots + practice". There is no progress summary beyond the band, and the readiness card cannot be tapped.
- Evidence: `12-home-full.png`, `36-day2-evening-home.png`.
- Fix:
  - Keep one primary card: "Today: 5 weak spots + 10 new, about 15 min", with the weak-spot count as large as the band.
  - Make session length a choice inside that card.
  - Move "Outsmart the Examiner" to Plan or a Learn area.
  - Make the readiness card open Progress.

**4. Major. Revise is a dead end until 24 hours pass (Revise).**
- What happened: Right after the check, Revise shows "Due now 0, Active 4". The cards cannot be tapped and there is no button. At 07:05 the next morning, about 9 hours after the evening session, it still shows 0 due ("Due in 1 day"). The "Review 5 due now" button appeared only at 23:00 the next day. A working professional who studies at night and plans a 7 am metro session finds nothing to revise at the time they chose.
- Evidence: `13b-revise-full.png`, `35-tomorrow-revise.png`, `37b-revise-due-button.png`.
- Fix:
  - Count the schedule in calendar days, so a card due "in 1 day" is due from the start of the next day.
  - Add an always-available "Practise my mistakes now" button that does not change the schedule.

**5. Major. Numbers disagree across screens, and some are unexplained (Result, Progress, Gain card, Map).**
- What happened:
  - Result: 7/12 (58%), net 11.36.
  - Progress: "Accuracy estimate 53%" and "Net marks per attempt 0.76". Actual marks work out to about 1.03 per attempt.
  - Gain card: "53% → 56% (+2.3 points)", which reads as 3 points.
  - Home says "0 of 34 topics strong", while the Map legend counts 66 topics.
  - Sections show 100% or 0% from one answer, with the small count in grey.
  - The band text cites "a typical cut-off needs about 65% accuracy" with no source.
  - A statistically literate repeater will doubt all of it.
- Evidence: `10-result-full.png`, `14b-progress-full.png`, `19-topic-gain.png`, `15-map.png`, `25-home-with-band.png`.
- Fix:
  - Show actual accuracy next to the estimate, with one line: "We start cautious until we have more of your answers."
  - Compute marks per attempt from actual answers.
  - Round the change consistently.
  - Hide section percentages below 3 to 5 answers and show "need more answers" instead.
  - Use one topic count everywhere.
  - Add the source or the reasoning behind the 65% line.

**6. Major. The question bank is too thin for a beta (all sessions).**
- What happened:
  - The diagnostic's President's rule question came back in topic practice 5 minutes later. The Judiciary collegium question came back as Quick 5 question 1.
  - "Today's session" offers 20 questions from a 36-question bank.
  - 32 of the 66 map topics show "No questions yet".
  - "Practise this topic and its links" names linked topics, Governor and President, that have no questions.
- Evidence: `15-map.png`, `16-map-topic-panel.png`, `17-topic-practice-q1.png`, `31-quick5-q1.png`.
- Fix:
  - Have at least 150 to 200 reviewed Polity questions before the beta.
  - Do not repeat a question within 3 days unless it is a due weak spot.
  - Hide topics with no questions, or mark them "coming soon" and leave them out of counts.

**7. Minor. Naming and label mismatches (several screens).**
- What happened:
  - The header says "Prelims Readiness", not UPSC Bytes.
  - "Four quick questions" sits above five fields.
  - "Review 5 due now" opens a screen titled "Today's session 1/20".
  - The gain card says "5 weak spots cleared", yet Revise still lists all 5 as active, now "Due in 3 days".
  - Trap names such as "The Almost-Right Option" are tagged on every diagnostic question before the user has met the idea.
  - The home plan chip still says "Today 07:00 · Metro to office" at 23:00, with no missed-session nudge.
- Evidence: `01-first-screen.png`, `38-review-q1.png`, `39-review-gain.png`, `40-revise-after-review.png`, `36-day2-evening-home.png`.
- Fix:
  - Rename the app to UPSC Bytes.
  - Make the onboarding copy match the field count.
  - Title the review "Weak-spot review (5)", then offer to continue.
  - Say "5 weak spots recalled, next review in 3 days".
  - Hide trap tags during the diagnostic.
  - Change the plan chip once its time has passed.

**8. Minor (Blocker for beta data). Touch feedback, static elements and on-device data (several screens).**
- What happened:
  - The primary button shows no visible pressed state. The secondary cards show a faint border.
  - The readiness card, section rows, priority rows and the plan chip look like cards but do nothing.
  - After answering, the "Next" button sits below the fold (y = 1008 on an 844 viewport), so every question needs a scroll.
  - "Add a daily reminder to my calendar" silently downloads an .ics file with no confirmation and no link back to the app.
  - The reset dialog confirms that all data lives "on this device". The build has no sign-in and no paid plan anywhere, which matches the baseline note. For a 100-person beta, though, losing data on a cache clear or phone change will lose testers.
- Evidence: `03-start-pressed.png`, `43a-quick5-rest.png`, `43b-quick5-pressed.png`, `18-topic-feedback.png`, `27-plan-saved.png`, `42-after-reset-tap.png`.
- Fix:
  - Add a pressed state to all buttons and cards.
  - Make the readiness card, section rows and priorities tappable.
  - Pin "Next" to the bottom of the screen after an answer.
  - Confirm the calendar download and put the app URL in the event.
  - Offer sign-in right after the first result to "save your progress", never before the check.

## 4. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 ("Start today's session") | This is practice, not an assessment. The diagnostic cannot be retaken, and there is no checkpoint or mock in this build. |
| Revise | 1 to see cards (Revise tab), 2 to review ("Review N due now") | Possible only once cards are due. On day 1 there is no way to revise mistakes. When cards are due, the home main button includes them, but the label is a small subtitle. |
| See progress | 1 (Progress tab) | The section breakdown sits below four tiles, two charts and memory health. The trend chart appears only after two sessions. |

One primary action per screen:
- Onboarding, question, gain card and topic panel: yes.
- Result: the only action is at the bottom.
- Home: no, six competing actions.
- Plan: two (save plan, then the calendar), while the most important content is static.
- Revise: none on day 1.
- Progress: the only button is "Reset all my data". That is the wrong primary action, though it is protected by a confirmation.

## 5. What works, to keep

- Asking "how sure are you" after every answer, then reporting "How reliable is your confidence?" (Sure right 83% of the time). It is honest and fits the negative-marking lesson.
- Practice feedback gives a reason for every option, plus a key fact and "+2 marks" (`18-topic-feedback.png`).
- The gain card after each session shows correct answers, net marks, weak spots and the change in the accuracy estimate (`19-topic-gain.png`). It is short and motivating.
- Confident mistakes are flagged in red on Revise and reviewed first.
- The Map opens on my weakest topic and offers a one-tap 5-question practice.
- "When to attempt" turns the 25% break-even into plain advice. The arithmetic is correct: 0.66 / 2.66 is about 0.25.
- The days-to-Prelims countdown (171, correct for 3 December) and the plan with time and place give the habit loop a real anchor.
- Reset is protected by an inline confirmation.

## 6. In my words

- "I gave it 10 minutes and got told 7 out of 12. I already knew Polity was patchy. Tell me which part, and what to do tonight."
- "The best screen, the one ranking where my marks will come from, is buried in Plan. I could not tap it."
- "I studied at night and opened it on the metro next morning. Nothing to revise, so I closed it."
- "53%, 58%, 0.76, 11.36: I have a statistics degree and I still could not tell which number is me."
- "The explanations are better than my coaching notes. I would come back for those if there were enough of them."

## 7. Persona job (J8)

### Navigation map

```
First open
  Onboarding form (5 fields) --Start the Polity check--> Diagnostic (12 Q, answer + confidence, Skip)
    --> Result (7/12, net marks, review list) --Go to my home screen--> Home

Home (tab)                                   [taps from home]
  Start today's session --> Session (20 Q) --> Gain card --Done--> back / One more Quick 5     [1]
  Quick 5 --> Session (5 Q) --> Gain card                                                  [1]
  Deep session --> Session (up to 30 Q) --> Gain card                                       [1]
  Syllabus card "0 of 34 topics strong" --> Map                                             [1]
  Outsmart the Examiner --> Trap list (5 traps + When to attempt) --> Lesson --Got it-->    [1, 2]
  Plan prompt card (first day only) --> Plan                                                [1]
  Readiness card, countdown, plan chip: static
Plan (tab)                                                                                 [1]
  Plan form --Save my plan--> Add a daily reminder to my calendar (.ics download)
  This week's priorities (static) · Sessions this week (static) · Examiner lessons --> Trap list
Map (tab)                                                                                  [1]
  Graph (Show whole map) · Topic panel --Practise this topic and its links--> Session (5 Q) [2]
  All topics list --> Topic panel
Revise (tab)                                                                               [1]
  Due / Active / Mastered tiles · Card list (static)
  Review N due now (only when due) --> Today's session, starting with due cards            [2]
Progress (tab)                                                                             [1]
  Tiles · Readiness trend · Practice minutes · Memory health · By section · By trap
  · Confidence reliability · Reset all my data --> inline confirmation
```

Taps from home for the core actions:
- Assessment (practice session): 1.
- Revise: 1 to view, 2 to act, and only once cards are due.
- Progress: 1, plus a long scroll to reach sections.

### Five changes for activation and day-7 retention, in order

1. **Make the diagnostic result deliver the promise.** Show a provisional band with a range, the two or three weakest sections, and one pinned button that starts a 5-question fix on the top section. This is the activation moment, and today it ends in a list.
2. **Give Home one "next best step" card.** Combine due weak spots with the top-ranked section from Plan, show the weak-spot count large, and offer session length as a choice inside the card. Move Outsmart off Home. Make the readiness card open Progress.
3. **Make Revise always useful.** Use calendar-day scheduling, so cards are due the next morning, and add "Practise my mistakes now". Replace the silent .ics download with a confirmed reminder, and with a notification once the Android build exists. Without this there is no reason to open the app on day 2.
4. **Deepen the content before the beta.** Have 150 to 200 reviewed Polity questions, avoid repeats within 3 days, and hide empty topics. Repeats and empty topics will drive day-7 churn faster than any design flaw.
5. **Unify and explain the numbers, and save progress.**
   - Use one accuracy figure, labelled as an estimate with actual accuracy beside it.
   - Hide section figures below a minimum count.
   - Source the 65% line.
   - Offer sign-in right after the first result, so the streak and progress survive a phone change.
