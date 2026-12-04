# Round 0 baseline review: aspirant-fulltime-veteran (Kunal)

Reviewer: Kunal, 28, Old Rajinder Nagar, fourth attempt, full time, 8 to 10 hours a day, sceptical of AI scores.
Build: static folder /tmp/baseline, served on port 8102. Viewport 390 x 844, touch, mobile, fresh storage.
Screenshots: `docs/reviews/round-0-baseline/shots/aspirant-fulltime-veteran/`.
Note: the build still shows the old name "Prelims Readiness" in the header and browser tab. It never says UPSC Bytes.

## 1. Verdict

- Would I use it: only as a 15-minute Polity revision tool next to my real test series. It has no timer and no mock, so it cannot replace anything I already use.
- Would I come back tomorrow: maybe. The next-day "2 weak spots + practice" prompt is the right nudge, but the score gives me no reason to trust or check it.
- Would I pay: no, not in this state. Rs 2,999 needs full-length timed mocks, harder questions and a score whose working I can see.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 4 | Clear promise, but it is a Polity-only beta under the old name. "Four quick questions" sits above five fields. |
| J2 Get started | Yes | 4 taps to question 1 (attempt, hours dropdown open and pick, Start) | 4 | Defaults were "Second" attempt and "4 to 6 hours", both wrong for me. No way to skip the check. |
| J3 Take an assessment | Yes | 24 taps for 12 questions, plus 1 to home | 3 | Questions are school-level (Article 356, 26 January 1950). Result gives 11/12 and 21.34 marks with no band and no explanations for questions I got right. |
| J4 Revise | Yes on day 2, dead end on day 1 | Day 1: 1 tap, nothing to do. Day 2: 2 taps | 2 | Day 1 Revise shows one card "Due in 1 day" with no action and cards are not tappable. Day 2 "Review 2 due now" opens a 13-question session, not a 2-card review. |
| J5 See progress | Yes | 1 | 2 | Accuracy estimate 60% after 11/12 correct, never explained. Section rows show 100% from one question each. |
| J6 Explore and learn | Yes | 2 (Map, Practise this topic) | 3 | The graph is unreadable at phone size. Topic practice repeated the exact PYQ I had just seen with its answer. No learning content beyond one key-fact card. |
| J7 Come back tomorrow | Yes | 0 | 4 | Next day the main button reads "2 weak spots + practice". Right thing. Same-day reload just shows home again, which is fine. |
| J8 Persona job | No | Searched Home, Plan, Map, Progress, Deep session, Quick 5, Today's session, Outsmart the Examiner | 1 | No timed test anywhere. No explanation of how the readiness score or accuracy estimate is worked out. No way to skip topics I know. |

## 3. Top issues

1. **Blocker. Progress, Home band card, session summaries. The score is not my score, and nothing says why.**
   What happened: after the check I had 11 of 12 correct (92%), and the result screen said 21.34 net marks. Progress then showed "Accuracy estimate 60%" and "Net marks per attempt 0.94". My own maths says 21.34 / 12 = 1.78. After 30 answers with only 2 wrong, it showed 68% and 1.15. The band card, the accuracy tile and the section rows do nothing when tapped. To me this looks like a bug or a hidden penalty. That is the opposite of "a score you can believe".
   Evidence: 10-result-top.png, 18-progress.png, 20-tap-accuracy-tile.png, 41-tap-band-card.png, 54-progress-day2.png.
   Fix: put a "How is this worked out?" link on the band card and the accuracy tile. It should open one short screen that shows raw accuracy (27 of 30), the estimate, and in one sentence why the estimate is lower (for example, "we start everyone near 50% and move toward your real accuracy as you answer more"). Show a range ("likely 60 to 80%") and the number of answers behind it. Show raw net marks per attempt next to the estimate.

2. **Blocker. Whole app. No timed test and no mock.**
   What happened: no session has a clock. Deep session ("Up to 30 questions, about 45 min") gave me 19 questions with feedback after every answer. Halfway through it stopped me with "Halfway. Take two minutes. Stand up, stretch", and the only button was "I'm back". Nothing anywhere simulates 100 questions in 120 minutes, or even a 25-question 30-minute sectional.
   Evidence: 34-deep-session-q1.png, 37-deep-break.png, 46-today-session.png, 55-quick5.png.
   Fix: add an "Exam mode" option with a visible countdown at the real pace (72 seconds a question), no feedback until the end, and the option to mark for review. Make the halfway break optional ("Skip break") in Deep session.

3. **Major. Home band card. "Competitive" is over-claimed from too little evidence.**
   What happened: after 25 mostly easy Polity answers on day 1, Home said "Competitive. Your estimated Polity accuracy is 65% or more, the level a typical cut-off needs." The session summary said "Now strong: Constitutional remedies and writs, Legislative procedure" after one or two questions each. That is how inflated test-series scores feel. One subject, 25 answers and easy questions are not a cut-off signal.
   Evidence: 39-deep-end.png, 40-home-with-band.png.
   Fix: say how many answers the band rests on and that it covers Polity only ("Based on 25 Polity answers. GS has 100 questions across many subjects."). Do not call a topic "strong" on fewer than 3 to 5 answers. Weight easy recall questions less, or label the band "early estimate" until it rests on more data.

4. **Major. Onboarding check. The questions are too easy and the trap label gives the game away.**
   What happened: 11 of the 12 check questions were one-line recall (Article for President's rule, date the Constitution came into force, highest law officer). Only one was statement-based. Every question shows its trap name above the stem ("The Almost-Right Option", "The Half-True Statement"), which tells me what to look for before I read. Deep session questions were better (Statement-I/II, "How many pairs", the Finance Commission statements), but a veteran only sees those after the check.
   Evidence: 03-first-question.png, 06-q3.png, 07-q4.png, 08-q5-statement.png, 34-deep-session-q1.png.
   Fix: build the check from UPSC-format questions (statements, pairs, "how many"). Show the trap name only after the answer. Let me pick a harder start on the first screen ("Third or more" attempt could start at a higher level).

5. **Major. Revise. Dead end on day 1, mislabelled button on day 2, and the list order contradicts its own rule.**
   What happened: on day 1 Revise showed one card "Due in 1 day" with no button, and tapping the card did nothing, so I could not see the original question. On day 2 the screen says "Confident mistakes come first" but lists my guessed CAG card above my confident Delimitation mistake. "Review 2 due now" opened "Today's session 1 / 13", not a 2-card review. Each review re-asked the exact same question with the options shuffled, which tests memory of that item, not the fact.
   Evidence: 15-revise.png, 17-tap-weak-card.png, 49-next-day-revise.png, 50-review-q1.png, 51-review-q2.png.
   Fix: make each weak-spot card tappable to show the original question, my answer and the reasons. Order the list with confident mistakes first. Label the button with what it does ("Start today's session: 2 reviews + 11 new") or make it review only the 2 cards. Where possible, use a different question on the same fact for the recall.

6. **Major. Whole app. No way to skip what I already know.**
   What happened: the 12-question check is compulsory, with only per-question "Skip this question". Deep session, Quick 5 and Today's session offer no subject or topic choice. The Plan screen tells me to "Read in your own books: Right to freedom" for sections where I scored 2 of 2. The only targeted route is Map, then a topic, then practise.
   Evidence: 01-first-screen.png, 33-plan-full.png, 22-map.png.
   Fix: add "I know this topic, test me out" on each Map topic: a 5-question hard set that marks it Strong if passed. Let a veteran skip the onboarding check and go straight to a harder diagnostic.

7. **Minor. Check result and session summaries. Numbers that do not add up.**
   What happened: "Polity accuracy estimate: 60% → 62% (+1.3 points)" and later "67% → 68% (+0.9 points)". The rounded figures and the stated change do not match. "Traps spotted 0" after I got two trap questions right. "Weak spots cleared 2" while both cards stay active. The check result says "Explanations come at the end", but questions I got right show only "Correct" with no reasons and cannot be opened.
   Evidence: 29-topic-end.png, 52-review-end.png, 53-revise-after.png, 11-result-full.png, 12-tap-correct-card.png.
   Fix: show the change at the same precision as the figures (60.4% → 61.7%), or round the change. Rename "Weak spots cleared" to "Weak spots reviewed". Make every row on the result screen expandable to show the four option reasons.

8. **Minor. Map and Progress. Charts I cannot read or tap.**
   What happened: the Map graph labels are about 6 px at phone size, and Home says "34 topics" while the Map lists 66 (32 "No questions yet"). The readiness trend's "cut-off level 65%" label sits on top of the line, with no dates on the x-axis. Section rows on Progress cannot be tapped to practise that section, and the "Overall" and "This week" columns are identical.
   Evidence: 22-map.png, 54-progress-day2.png, 21-tap-section-row.png, 19-progress-full.png.
   Fix: default the Map to the list view on phones, with the graph behind "Show whole map". Move the cut-off label clear of the line and add dates. Make each section row open practice for that section. Hide "This week" until there is more than one week of data.

## 4. Core actions check

- Taps from home to an assessment: 1 ("Start today's session", "Quick 5" or "Deep session"). None is timed, and there is no mock.
- Taps from home to revise: 1 (Revise tab). On day 1 this was a dead end. On day 2 the review is 2 taps (Revise, "Review 2 due now"), or 1 tap through "Start today's session".
- Taps from home to progress: 1 (Progress tab).
- One primary action per screen: mostly yes. Home has a clear navy "Start today's session" button. However, Quick 5, Deep session, Outsmart the Examiner and the plan prompt all compete below it with similar weight. Revise on day 1 has no primary action at all. Progress has none, and its only button is "Reset all my data", which is a risky thing to make the only tappable item on the page.

## 5. What works, to keep

- Marking is honest: +2 and -0.66 are applied correctly on screen (11 right and 1 wrong gives 21.34).
- The confidence step ("Sure, Fairly sure, Guess") and the "How reliable is your confidence?" table are exactly what a repeater needs. The "When to attempt" lesson explains the 25% rule plainly.
- After each answer in practice there is a reason for every option, a key fact and a source. The PYQ is marked "PYQ 2024" with "Source: UPSC CSE Prelims 2024, GS Paper I (official answer: D)". That is how to earn trust.
- Deep session questions in UPSC format (Statement-I/II, pairs, "how many") are the right level and should be the norm.
- The optional "Why did you get this wrong?" tags are useful for a mistake log.
- The next-day home prompt "2 weak spots + practice" is the right first thing to show a returning user.

## 6. In my words

- "I got 11 out of 12 and you tell me 60%. Either show me the formula or I assume you are making it up."
- "Where is the clock? I can answer Article 356 in three seconds. Give me 100 questions in two hours and then talk to me about readiness."
- "Do not tell me to stand up and drink water in the middle of a session. Let me choose."
- "The explanations after each answer, with the official key and the source, are better than half the test series I have paid for."
- "Calling me Competitive after one evening of easy Polity questions is exactly the kind of inflated score I stopped believing years ago."
