# Review: aspirant-working-repeater (Aditi), round-0-baseline

Reviewer: Aditi, 26, software tester in Pune, second Prelims attempt in May 2027, about two hours a day, mostly 20-minute metro rides on a phone.
Build: static folder `/tmp/baseline`, served on port 8101, viewport 390 x 844, touch, fresh storage.
Days covered: first open on 3 December 2026 at about 22:28 IST (late-night study), the next morning at 08:35 (metro), and that night at 22:45. The clock was moved forward in the browser to get the next-day visits.
Screenshots: `docs/reviews/round-0-baseline/shots/aspirant-working-repeater/`.

## 1. Verdict

- Would I use it: Yes, for Polity on the metro. Quick 5 is one tap from Home and the explanation for every option is the best part.
- Would I come back tomorrow: Probably. But my weak spots were not ready the next morning, and the score it gives me does not match what I can see, so I would wonder if it is working.
- Would I pay: Not yet. It covers only Polity, it still calls itself "Prelims Readiness", and I could not find a test or mock to check myself again.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 4 | The headline is clear, but the name is "Prelims Readiness", not UPSC Bytes. That it covers only Polity shows only in a small grey "Polity · beta" label. |
| J2 Get started | Yes | 4 taps from first open (hours dropdown, pick option, "Yes" for working, Start). About 35 seconds | 4 | The form has answers already filled in that are wrong for me (4 to 6 hours, not working). It says "Four quick questions" but has five fields, and promises a 10-minute check. |
| J3 Take an assessment | Yes | 24 taps for 12 questions, plus scrolling | 3 | I understood 9/12 and 16.68 net marks, but not what 16.68 out of 24 means for me. No band yet. The only button ("Go to my home screen") is at the very bottom, after all 12 review cards. |
| J4 Revise | Partly. Day 1: dead end. Day 2 night: yes | Day 1: 1 tap, then nothing to do. Day 2 night: 2 taps | 2 | Day 1: "Due now 0" and the cards cannot be tapped. Next morning: still "Due in 1 day". "Review 2 due now" opened a 20-question session. |
| J5 See progress | Yes | 1 | 3 | The accuracy estimate (57%, later 62%) does not match my results (9 of 11 attempted, later 17 of 20). Plan shows Parliament at 60% while Progress shows 100%. |
| J6 Explore and learn | Yes | 2 (Map, "Practise this topic and its links"), plus a scroll | 4 | It picked my weak topic for me, which was good. The map labels are too small to read on a phone. Both "practice" questions were ones I had just answered. 32 of 66 topics have no questions. |
| J7 Come back tomorrow | Yes | 0 | 4 | Home shows my streak, my plan time and "Start today's session". The morning after a late-night session it said nothing about weak spots, because they were not due yet. |
| J8 Persona job (5-minute metro session) | Yes | 1 tap to the first question | 4 | About 5 seconds to the first question. Five questions took about 5 to 6 minutes if I read every explanation, so just over one ride. Yesterday's weak spots were not included. |

## 3. Top issues

### 1. The accuracy estimate does not match what I see, and nothing explains why
- Severity: Major
- Screens: Progress, Plan, check result, session summaries
- What happened: After the check I had 9 correct out of 11 attempted, but Progress said "Accuracy estimate 57%" and "Net marks per attempt 0.86". My real net per attempt was 16.68 / 11 = 1.52. On day 2 I had 17 correct out of 20 attempted, yet the estimate was 62% and my band was "Within reach", below the 65% cut-off. Within the same Progress screen, "Sure: right 93% of the time" sits next to 62% overall. Plan lists "Parliament: estimated accuracy 60%" while Progress shows Parliament at 100%. Summaries say "57% → 59% (+1.4 points)", where the gap looks like 2 points.
- Evidence: `08-result-top.png`, `14-progress.png`, `25-plan.png`, `51-progress-day2.png`, `50-home-day2-night.png`, `23-topic-done.png`
- Fix: Show my raw accuracy next to the estimate. Add one plain line explaining the gap, for example "We start cautious until you have answered 50 questions, so this will move towards your real accuracy". Use the same number for a section on Plan and on Progress. Show changes to one decimal place, or round both numbers the same way.

### 2. Weak spots are not ready on the morning after a late-night session
- Severity: Major
- Screens: Home, Revise, Quick 5
- What happened: I made mistakes at 22:28. At 08:35 the next morning, on my metro ride, Revise still said "Due now 0" and "Due in 1 day", and Quick 5 did not include them. They became due only that night. For someone who studies late at night and revises on the morning commute, "1 day" feels like "tomorrow", and the app did not agree.
- Evidence: `28-next-day-home.png`, `29-next-day-revise.png`, `40-quick5-summary.png`, `43-night-revise.png`
- Fix: Make a card due from the start of the next calendar day in the user's own time, not 24 hours after the mistake. Have Quick 5 put any due weak spots first.

### 3. "Review 2 due now" starts a 20-question session
- Severity: Major
- Screen: Revise, then the session screen
- What happened: I tapped "Review 2 due now", expecting two cards. The screen said "Today's session 1 / 20". After the second card it moved straight into new practice with no "reviews done" moment. On the metro I would have quit, not knowing whether my review counted.
- Evidence: `43-night-revise.png`, `44-review-q1.png`, `48-session-q3-after-review.png`
- Fix: Run only the due cards, then show a short "2 reviewed" screen with "Continue with practice" as an option. If it must stay one session, label the button "Today's session: 2 reviews + 18 practice".

### 4. After the first check, there is no way to take another assessment
- Severity: Major
- Screen: Home
- What happened: Home offers "Start today's session" (practice), Quick 5, Deep session and Outsmart the Examiner. None of them is a checkpoint or a mock. As a repeater, I want to sit a timed test and see whether my number has moved. I could not find one.
- Evidence: `10-home.png`, `50-home-day2-night.png`
- Fix: Add a "Take a checkpoint" or "Mock test" entry on Home, one tap away. Say when the next one is due (for example "Weekly checkpoint: Sunday").

### 5. The app still carries the old name and reads as Polity-only
- Severity: Major
- Screens: every screen
- What happened: The header on every screen says "Prelims Readiness". The only sign that the app covers just Polity is a small grey "Polity · beta" label. I only realised this was not a full GS app when I opened the Map.
- Evidence: `01-first-screen.png`, `10-home.png`
- Fix: Rename to UPSC Bytes everywhere, including the header, the page title and the manifest. On the first screen, state the coverage plainly, for example "Polity now, more subjects coming".

### 6. The check result buries the next step and gives thin explanations
- Severity: Minor
- Screen: check result
- What happened: The only button sits about 1,780 pixels down, under 12 review cards. The statement question I got wrong shows only "Consider the following statements:", without the statements, so the review means little. Correct answers get no explanation, though the check promised "Explanations come at the end". My confident mistake was not marked as one here, although Revise marks it later. The review cards cannot be tapped.
- Evidence: `08-result-top.png`, `09-result-full.png`
- Fix: At the top, put a two-line summary ("2 weak spots saved, 1 was a confident mistake") and the main button. Show statement-type questions in full. Let me tap any card to see every option's reason. Collapse the correct answers.

### 7. Progress labels claim too much
- Severity: Minor
- Screens: session summaries, topic practice
- What happened: "Now strong: Basic structure doctrine" appeared after I answered the same question twice. "Now strong: Legislative procedure" appeared after one Money Bill question. Topic practice gave me two questions I had answered minutes earlier. "Weak spots cleared 2" appeared when the cards had only moved to the 3-day step, and Revise still lists them as active.
- Evidence: `23-topic-done.png`, `40-quick5-summary.png`, `49-ended-early.png`, `19-topic-practice-q1.png`, `22-topic-q2.png`
- Fix: Require at least three different questions before calling a topic strong. In topic practice, prefer questions I have not seen. Replace "cleared" with "2 weak spots recalled, next review in 3 days".

### 8. Plan priorities and the map look interactive but are not
- Severity: Minor
- Screens: Plan, Map
- What happened: "This week's priorities" tells me to "Read in your own books" for topics, with no button to practise them. On the map, the topic labels are around 5 pixels high on a phone and cannot be read. The topic card's "Practise" button sits below the fold.
- Evidence: `25-plan.png`, `16-map.png`, `18-map-topic-card.png`
- Fix: Add a "Practise these" button to each priority. On phones, make the list (or the selected topic card) the main view and the graph secondary, or enlarge the labels with pinch-zoom.

## 4. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | No route after the first check | Practice is 1 tap ("Start today's session", Quick 5, Deep session), but there is no checkpoint or mock (issue 4). |
| Revise | 1 tap (Revise tab), plus 1 tap to start when cards are due | Day 1 and the next morning were dead ends with no explanation of when cards would appear. Home mentions weak spots only once they are due ("2 weak spots + practice"). |
| See progress | 1 tap (Progress tab) | Easy to reach. The numbers are hard to believe (issue 1). |

Does each screen have one primary action?
- Onboarding: yes, "Start the Polity check".
- Question: yes. Pick an answer, then a confidence button. After the answer, "Next" is below the fold and needs a scroll on every question.
- Check result: one action, but buried at the bottom.
- Home: "Start today's session" is clearly primary. Quick 5, Deep session, Outsmart the Examiner and the plan prompt compete below it. For me, Quick 5 is the real primary action.
- Revise: no primary action when nothing is due. "Review N due now" when cards are due.
- Progress: no action at all. There is nothing to tap to act on a weak section.
- Map: "Practise this topic and its links" is clear but below the fold.
- Plan: "Save my plan" is clear. The priorities have no action.
- Session summary: yes, "Done", with "One more Quick 5" as secondary.

Touch feedback: the selected option, the confidence buttons, the "why wrong" chips and the "Plan saved" state all respond visibly. The Quick 5 card gets a border when pressed. The readiness card, the trend chart, the section rows and the weak-spot cards look like cards but do nothing when tapped (`13-revise-card-tapped.png`).

## 5. What works, to keep

- Quick 5 is one tap from Home and the first question appears in about 5 seconds (`30-quick5-q1.png`).
- After each answer, there is a reason for every option, a key-fact card and a source. This is the main reason I would come back (`31-quick5-q1-feedback.png`, `33b-quick5-q2-wrong-top.png`).
- The confidence step, the "Confident mistake" tag and "How reliable is your confidence?" are new to me compared with other test-series apps, and they make sense.
- The optional "Why did you get this wrong?" chips are quick and their effect shows later on the weak-spot card (`34-why-wrong-tapped.png`, `43-night-revise.png`).
- "End session here" lets me stop at a metro stop and still get a summary (`49-ended-early.png`).
- The plan chip ("Today 08:30 · Metro"), the streak and the days-to-Prelims count give a light daily rhythm without nagging.
- The marks are correct: 16.68 for the check, +7.34 for Quick 5, and the negative-marking note on Progress is honest.
- The Map opens on my weakest topic and offers practice straight away.

## 6. In my words

- "Quick 5 is exactly what I want on the metro. One tap, and the explanation for every option is better than what my last two apps gave me."
- "I got 17 out of 20 right and it tells me I am at 62% and only 'Within reach'. Either explain it or I will stop trusting the number."
- "I studied at night, and the next morning on the train my mistakes still weren't ready. That is exactly when I wanted them."
- "I pressed 'Review 2' and it said 1 of 20. I have 20 minutes, not 45."
- "It is good for Polity, but I need all of GS and a mock every week before I would pay for it."
