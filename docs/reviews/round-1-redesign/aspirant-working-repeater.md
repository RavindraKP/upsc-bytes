# Review: aspirant-working-repeater (Aditi), round-1-redesign

Build `/tmp/round1`, port 8111, 390 x 844, touch, fresh storage. Shots: `docs/reviews/round-1-redesign/shots/aspirant-working-repeater/`.
Limits: answers were scripted (option A/B/C/D in rotation), so scores are low and not meaningful. "Next day" was simulated by moving the browser clock to 08:00 the next day. I did not reach the readiness band, because it needs 25 answers, and I did only 17.

## 1. Verdict
- Would I use it: Yes. Setup is shorter, Quick 5 is two taps from Home via Test, and the feedback after each answer is still the best part.
- Would I come back tomorrow: Probably. At 08:00 on day 2 Revise showed "11 due today", which fixes my biggest complaint. But Home still said "Take your first check" after I had taken it, which makes me doubt the app is tracking me.
- Would I pay: Not yet. Seven subjects now, and a Mock test and Mini mock exist, which is a big step. But my range stayed at 0 after 17 answers, so I have no proof of progress.

## 2. Job table
| Job | Completed | Taps from home | Ease | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 5 | None. Name, promise, 170 days, subjects listed, "Free to start". Matches the app. |
| J2 Get started | Yes | 7 from open (Get started, 3 chips, 18+ box, Continue, Start). Under 2 s of waiting, about 25 s by hand | 4 | Nothing pre-selected now (good), but the "Third or more" and "More than 4 hours" chips run off the right edge. |
| J3 Take an assessment | Yes | 4 taps per question, 48 for 12 | 4 | Result is clear at the top and the main button is pinned. But the range ring says "0" and "You are at 0" after 12 answers. |
| J4 Revise | Yes on day 2 | 2 (Revise tab, Start revision) | 4 | Day 1: "Nothing due today, next review tomorrow: 9 cards", a clear explanation. "Confident mistakes (0)" although the check reported 2. |
| J5 See progress | Partly | 1 | 2 | Every subject reads "0 of about 25 answers" after 17 answers. No accuracy, no trend. |
| J6 Explore and learn | Partly | 1 to the Learn tab | 4 | Learn shows "A good place to start", grid/list and statuses (Weak, Learning). I did not open a topic in this round. |
| J7 Come back tomorrow | Yes | 0 | 3 | Revise tab badge and Home card show 11 due, but the big "Next best step" card still says "Take your first check". |
| J8 Metro session | Yes | 2 (Test, Quick 5) | 4 | First question on screen in under 1 s after the second tap. Full session of 5 questions at 4 taps each is 20 taps, about 4 to 5 minutes. |

## 3. Baseline issues, one by one
1. Accuracy estimate does not match what I see: Not fixed, now worse. The range shows 0 and "0 of about 25 answers" even after 17 answers, so there is no estimate to compare. The confidence panel on Progress shows real counts (Sure right 25%, n=4). Evidence: `16-progress.png`, `23-quick5-summary.png`. I could not test the 25-answer case.
2. Weak spots not ready the next morning: Fixed. At 08:00 the next day Revise showed 11 due, and Quick 5 pulled some in (11 dropped to 8). Evidence: `20-day2-home`, `24-revise-day2.png`.
3. "Review 2 due now" starts a 20-question session: Fixed in the part I saw. "Start revision" says "8 due today, about 4 minutes". I did not run it through to the end, so the "review then practice" handoff is unchecked.
4. No way to take another assessment: Mostly fixed. Test tab lists Check, Checkpoint, Mock test (100 q), Mini mock (25 q, 30 min). But Checkpoint still says "Available after your first check" after I finished a check, and Home's primary card still says "Take your first check". Evidence: `13-tab-test.png`, `12-home-after-check.png`.
5. Old name and Polity-only: Fixed. "UPSC Bytes" everywhere, and the first screen lists seven subjects plus "Current affairs and CSAT are coming soon". A small glyph overlaps the "y" in the header logo on every tab. Evidence: `01-first.png`, `12-home-after-check.png`.
6. Check result buries the next step: Fixed. Score, weakest sections, confident mistakes and a pinned "Fix Rights and duties now, 5 questions" button are at the top. Statement questions now show their full statements. Evidence: `09-result-top.png`.
7. Progress labels claim too much ("Now strong"): Not tested, no "strong" labels appeared in this short run.
8. Plan priorities and map look interactive but are not: Not comparable. Plan is gone from the tabs. Progress rows now have chevrons. I did not test the map or Learn grid in depth.

## 4. Top issues, ranked
1. Major. Home and Test, after the first check. Home still shows "Take your first check, Start 12 min", Checkpoint still says "Available after your first check", the Today week strip shows 1 day. Fix: once a check is done, the primary card should be "Revise 11 due" or "Quick 5", and Checkpoint should unlock. Evidence: `12-home-after-check.png`, `14-home-reload.png`, `20-day2-home` text.
2. Major. Range and Progress. After 12, then 17 answers the range reads 0 and "0 of about 25 answers", and each subject reads the same. Answers in a check apparently do not count, which is not said anywhere. Fix: count every answer, show "12 of about 25" and the running raw accuracy; if check answers truly do not count, say so. Evidence: `16-progress.png`, `23-quick5-summary.png`.
3. Minor. Result and summary wording: "You are at 0." reads like I scored zero. Fix: "12 of about 25 answers so far". Evidence: `09-result-top.png`.
4. Minor. Revise: "Confident mistakes (0). None due" while the check said I had 2 confident mistakes and the feedback promised "this will come back first in Revise". Probably not due until tomorrow, but the card should say "2 coming tomorrow". Evidence: `24-revise-day2.png`, `08-q1-feedback.png`.
5. Minor. Feedback wording: after a wrong answer the sheet says "Not quite. -0.66 marks" then "Correct. The Finance Commission's recommendations are advisory..." The word "Correct" under a red "Not quite" is confusing. Evidence: `08-q1-feedback.png`.
6. Minor. Onboarding chips: "Third or more" and "More than 4 hours" are cut off at the right edge with no sign they scroll. Fix: wrap chips onto two lines. Evidence: `02-after-start.png`.
7. Minor. Question screen: each question is 4 taps (option, confidence, Check, Continue). On a metro that is the cost of the confidence idea. Fix: let a confidence tap on the already selected option submit, or default to "Fairly sure". Evidence: `06-q1-selected.png`.
8. Minor. Header logo has a stray glyph overlapping "Bytes" on all tabs. Evidence: `12-home-after-check.png`.

## 5. Core actions check
| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 (Take a test card, or Test tab), 2 to start a Quick 5, 2 for a Mock | Much better than round 0. The Home primary card is stale after the first check. |
| Revise | 1 (Revise tab or Revise card), 2 to start | Clear on both days. |
| See progress | 1 | Reachable, but it shows nothing useful until 25 answers and appears not to count the check. |

One primary action per screen: onboarding yes, question yes (the button changes Choose an answer, Check, Continue), result yes, Revise yes, session summary yes ("Done", with two secondary links). Home: the "Next best step" card is primary, but it is wrong after the check. Progress has "Practise Parliament" as primary even in the empty state, which is odd when I have no data.

## 6. What works
- Short first screen with one button, nothing pre-filled, and under a minute of setup.
- The first question for a Quick 5 appears at once after two taps.
- Feedback after each answer: reason per option, key-fact card, trap tag, "why did you miss it" chips.
- Result screen with the weakest sections, confident mistakes and a "Fix this now" button.
- Revise on day 2 with a count and a time estimate ("8 due today, about 4 minutes"), and a badge on the tab.
- Test tab with Check, Mock, Mini mock and Quick 5/Standard/Deep, with times.

## 7. In my words
- "Setup was quick and nothing was pre-ticked for me. I was on a question in under half a minute."
- "My mistakes were waiting for me the next morning. That was my main complaint last time and it is fixed."
- "I finished the check and Home still says take your first check. I stopped trusting it a little."
- "17 answers and it still says range 0. Show me something, even a rough number, or I will not know if I am improving."
- "I can sit a mock now, which is what I wanted. Fix the home screen and I would think about paying."
