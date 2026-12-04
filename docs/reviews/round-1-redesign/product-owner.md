# Product owner review: round 1 (redesign build)

Reviewer: product-owner. Build: static folder /tmp/round1, served on port 8115. Viewport 390 x 844, touch, mobile, fresh storage. Persona: second attempt, working, 1 to 2 hours a day, English medium, analytics consent switched on so that events could be inspected. Screenshots are in `shots/product-owner/`. "Tomorrow" was simulated by moving the browser clock forward 20 hours on the saved state.

## 1. Verdict

- Would I use it? Yes. Today now leads with one next step, the answer panel is pinned, and Revise has its own player. It feels like a real product, not a prototype.
- Would I come back tomorrow? Yes, probably. On day 2 the home screen said "Review your weak spots, 9 mistakes are due today, Review, 7 min" and the tab showed a badge of 9. That fixes my biggest round-0 complaint. The risk is that the first session still ends without a band, so I may not feel I know where I stand.
- Would I pay? Not yet, and the app does not ask. Plans exist only inside Settings. There is no sign-in at all, so a cleared cache loses everything. That blocks a paid beta, not a free one.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 5 | Headline, countdown, "short check", subjects and "Free to start, no card" are all on screen. I could state what it does in 5 seconds. |
| J2 Get started | Yes | 7 taps to question 1 (Get started, 3 chips, 18+ box, Continue, Start); about 25 seconds | 4 | Check and Polity are pre-selected on step 2, which is helpful but is a default. Chip rows run off the right edge ("Third or more", "More than 4 hours") with no hint that they scroll. |
| J3 Take an assessment | Yes | 12 questions, 36 taps (answer, confidence, Check) plus Continue | 3 | The result is clear and has one pinned button, but it gives no band and no plain verdict, and "You are at 11" for 12 answers is unexplained. The confidence row sits below the fold on long questions. |
| J4 Revise | Yes | Day 1: 2 (Revise, Revise early). Day 2: 1 (Today hero) | 4 | Works. Day 1 offers "Revise early", which is the right answer. After a session, the summary is a long list rather than one clear line. |
| J5 See progress | Yes, but empty | 1 | 2 | Until 25 answers, Progress shows a ring, a progress bar and "0 of about 25 answers" for six subjects. There is nothing to read about where I stand. |
| J6 Explore and learn | Yes | 2 (Learn, Start here) | 4 | Topic status words ("Weak", "Not started") are clear. The topic page has four key facts and a practice button. |
| J7 Come back tomorrow | Yes | 0 | 5 | Best screen in the build (`31-day2-today.png`). |
| J8 Persona job | Yes | n/a | n/a | See section 7. |

## 3. Status of the round-0 top issues

| # | Round-0 issue | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Diagnostic result did not deliver the promise (Blocker) | Partly fixed. The result now has a headline count, net marks "of 24", the two weakest sections, "What to notice" (confident mistakes, skipped, guess hit rate) and one pinned button "Fix Rights and duties now, 5 questions". Still missing: a band or plain verdict, because a 12-question check can never reach the 25-answer threshold. | `12-result.png` |
| 2 | "What to do next" hidden and untappable (Major) | Fixed. The next step is the first card on Today, and the weakest sections on the result open practice. | `15-today-after-check.png` |
| 3 | Home had six competing actions (Major) | Mostly fixed. One hero card, one range card and three tiles. The tiles duplicate the tab bar. | `15-today-after-check.png` |
| 4 | Revise dead end until 24 hours (Major) | Fixed. Cards are due the next local day (day 2 showed 9 due). "Revise early" works and says it does not change review dates. | `17-revise.png`, `31-day2-today.png`, `23-revise-early.png` |
| 5 | Numbers disagree and are unexplained (Major) | Mostly fixed. One count family, "How your score works" sheet, with the 65% line explained as about 87 attempts matching last year's cut-off. Remaining: confidence hit rates are shown from n=2 ("Sure right 0% of the time (n=2)"), against the 5-answer rule. | `22-score-sheet.png`, `18-progress.png` |
| 6 | Question bank too thin (Major) | Not tested in depth. Content is stated as 258 questions. No repeat seen in the check or the 5-question fix. 8 of the 9 revise cards were repeats by design. | `26-settings.png` |
| 7 | Naming, onboarding copy, review wording (Minor) | Fixed. "UPSC Bytes" everywhere, 3 questions on one screen. | `02-about.png` |
| 8 | Touch feedback, static elements, on-device data (Minor, beta blocker for data) | Touch and static elements fixed (pressable buttons, tappable range card, pinned Continue). On-device data is NOT fixed: Settings says "Not signed in. Saved on this device only", and tapping it does nothing. | `26-settings.png`, `27-signin-tap.png` |

## 4. Success-metric events: are they recorded?

I checked `upscbytes_state_v2`, field `events`, after a full session (onboarding, check, fix, Today, tab visits, a day-2 revise session of 9 cards, plans interest). 95 events from one use, each with an id, timestamp, verb, object, result and a context (session id, sequence number, offline flag, app version, content version).

| Needed for | Event | Recorded? | Note |
| --- | --- | --- | --- |
| Activation | viewed screen welcome | Yes | |
| First value | viewed result, completed session (kind, items, correct, durationMs, outcome) | Yes | Both carry what the definitions need. |
| Day-1 and day-7 return | started session (kind, planned, entry) | Yes | `entry` shows whether it came from the hero card. |
| Study day, WEL | completed session, reviewed card (qid, step, recalled, intervalDays, graduated) | Yes | Revise sessions are `kind: revise`. |
| Fair answers, rapid guessing | answered item (mode, correct, confidence, responseMs, timeToFirstTapMs, changes, eliminatedCount, rapid, firstAttempt) | Yes | Review answers carry `firstAttempt: false`, so they are correctly excluded. |
| Calibration (Brier) | confidence and correct on each answer | Yes | |
| Readiness coverage (G3) | viewed readiness (where, band, ready, n, rangeWidth) | Yes | |
| Funnel | viewed screen for welcome, about_you, choose_start, today, test, revise, progress, learn, plans, player, revise_player | Yes | |
| Analytics consent (G5) | consented analytics | Yes | |
| Plans demand | set interest (tier) | Yes, but only the last tier is kept in `interest` | Two taps gave `prelims_pass` then `pass_plus`; the state keeps only `pass_plus`. The price answer was not seen as a separate event. |
| Revision completion (metric 5) | due date at review | Partly | `reviewed card` has no due date or days overdue. It must be joined to the `cards` table, which only exists for signed-in users. |
| Local day and week | time zone | No | Events carry a UTC timestamp and no offset or local date. The metrics define days in local time. |
| Settings, viewed support, reported item, checkpoint, completed lesson | | Not tested | I did not reach a checkpoint (not due for 14 days), a lesson, a report or the Tele-MANAS link. |
| Delivery | | No | No network request carried events. Only the app's own files were requested. Events live in the browser only, so the analytics numbers cannot be computed for any beta user until a sink is added. |

Conclusion: the event vocabulary is right and complete for first value, return, study days and calibration. It cannot yet feed the scorecard because nothing leaves the device, local-day information is missing, and revision completion lacks a due date.

## 5. Top issues, ranked

**1. Blocker for beta data. Events never leave the device, and there is no sign-in (Settings, whole app).**
- What happened: no event was sent anywhere. "Not signed in. Saved on this device only" is a static row with no button. After the first result there is no "save your progress" prompt (`savePromptDismissed` is false in state, so the prompt exists but never showed).
- Evidence: `27-signin-tap.png`, `26-settings.png`; network log showed no POST.
- Fix: connect the consented events to the analytics store; show a one-time, dismissible "Save your progress" sheet after the first result or after the first revise session; make the Settings account row tappable.

**2. Major. The first session still ends without a verdict (Check result).**
- What happened: after 12 answers I read "You got 3 of 12 in Polity", "Your range appears after about 25 answers. You are at 11", and two weak sections of 0 of 2 and 0 of 1. There is no plain sentence about where I stand and no band. The promise "know where you stand" is answered with a countdown to a range. The 25-answer threshold also means a 12-question check can never show a range.
- Evidence: `12-result.png`.
- Fix: add one verdict line above the count, for example "Early days in Polity. Rights and duties is the place to start." Either make the first check 25 questions, or follow it automatically with the 5-question fix so that the 25-answer range arrives in the first sitting. Say "11 counted" with a reason (see issue 5).

**3. Major. Progress is empty until 25 answers, and the tile says so (Progress, Today).**
- What happened: the Today tile reads "See progress, Starts after 25 answers", and Progress shows seven near-identical "0 of about 25 answers" rows. The confidence block does show, with n=2 percentages.
- Evidence: `18-progress.png`, `15-today-after-check.png`.
- Fix: show something real from the first answer: accuracy so far with a count ("3 of 12 right"), section counts, and days studied. Hide subject rows with zero answers under "Not started". Show confidence rates only from 5 answers.

**4. Major. The header settings button sits on top of the wordmark (every tab).**
- What happened: the Settings gear is drawn at x 64 to 108, over the "y" of "UPSC Bytes", instead of at the right edge. It looks like a rendering fault and is the first thing seen on every screen. It also hides the only route to Plans, Export, Delete and Tele-MANAS.
- Evidence: `15-today-after-check.png`, `16-test.png`, `17-revise.png`.
- Fix: right-align the Settings button in the header.

**5. Major. Plans are buried and a sign-in or paywall moment does not exist (Settings, Plans).**
- What happened: Plans are reachable only through Settings (gear, scroll, Plans, 3 taps). The screen is honest ("Paid plans are not open yet", "No payment is taken") and asks a price question, which works. But there is no moment in the flow where a student meets it, for example after the first mock or at the 25-answer range.
- Evidence: `28-plans.png`, `29-plans-open.png`, `41-plans-interest.png`.
- Fix: show one quiet line on the mock result or on the range screen: "Unlimited checkpoints and mocks are part of Prelims Pass. Tell me when it opens." Record the price answer as its own event.

**6. Minor. Confidence is hidden below the fold on long questions (Player).**
- What happened: on a long statement question, "How sure are you?" was cut off by the footer, and the button read "Choose how sure you are" with no visible choices until I scrolled.
- Evidence: `05-q1-selected.png`.
- Fix: after an option is chosen, scroll the confidence row into view, or keep it pinned above the Check button.

**7. Minor. Test and Today recommend different things, and the pinned result button wraps (Test, Today, Result).**
- What happened: Today recommends "Practice Polity" with 11 answers, while Test recommends "Mini mock" for the same state. The pinned button "Fix Rights and duties now, 5 questions" wraps to two lines and its text is left-aligned off centre. Tiles on Today wrap to three lines ("See / progress").
- Evidence: `15-today-after-check.png`, `16-test.png`, `12-result.png`.
- Fix: one recommendation engine for both screens; shorten the button to "Fix Rights and duties (5)"; widen or simplify the tiles.

**7a. Minor. A fair answer was dropped as "rapid" with no explanation.**
- What happened: eleven of my twelve answers took about 8.5 seconds. Eleven counted; the twelfth, also 8.5 seconds, was marked rapid and not counted, so the result said "You are at 11". A first run at about 1 second per answer gave "You are at 0". The student is never told that some answers were excluded or why.
- Evidence: `09-result.png`, `12-result.png`.
- Fix: say it plainly: "1 answer was too fast to count." Check the rapid rule against question length.

**8. Minor. Revise summary and counts (Revise).**
- What happened: after the day-2 session the summary shows "2 of 9 recalled. 7 back tomorrow." (clear), then a long card list with the four-step ladder dots. The Revise tab says "Confident mistakes (0). None due", although the result earlier said confident mistakes come back first. It is consistent only because they were not due yet.
- Evidence: `34-revised-summary.png`, `17-revise.png`.
- Fix: on day 1, show "Confident mistakes (1), due tomorrow".

## 6. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 to the Test tab or the "Take a test" tile; 2 to start (Test, Check or Start mock, then "Start the clock") | Today also has a hero Start button (1 tap) for practice. The mock needs a short confirmation sheet, which is good. |
| Revise | 1 when cards are due (hero card "Review, 7 min"); 2 on day 1 (Revise, Revise early) | Badge of 9 on the tab and tile. |
| See progress | 1 (tile, tab or the range card) | Empty before 25 answers. |

One primary action per screen:
- Welcome, About you, Choose a start, question, answer panel, result (pinned fix button), Revise, Progress (when the range is not ready, "Practise Rights and duties"): yes.
- Today: yes, one dark hero button, though three tiles beneath it repeat the tab bar.
- Test: two (Start mock and the test list), but the hero is clearly dominant.
- Learn: yes ("Start here" or "Continue").

## 7. Persona job (J8)

### Navigation map

```
Welcome (170 days, promise, Get started, What this app covers)
  --> About you (attempts, working, time, 18+, optional analytics)
  --> Choose a start (Check where I stand + subject, Practise, Learn first)
        --> Player (Check, 12 Q: answer, confidence, Check, slide-up panel, Continue)
        --> Check result --> Fix weakest section (5 Q) / Review all 12 / See my progress
        --> Today

Bottom tabs (always visible)                                     taps from Today
  Today   hero next step (Practice / Review weak spots)          1 (Start or Review)
          Choose a different length
          Range card --> Progress; (i) --> How your score works
          Tiles: Take a test --> Test | Revise --> Revise | See progress --> Progress
          This week (days studied) --> explanation
          Up next: Checkpoint (14 days), Trap lesson, Reminder time
          Gear (Settings, top)                                   1
  Test    Recommended mini mock --> Before you start sheet --> mock
          Subject chips · Check · Checkpoint (locked 14 days, "Take the checkpoint early")
          Mock test (100) · Mini mock (25) · Quick 5 / Standard / Deep · By topic --> Learn     1, then 1
  Revise  Nothing due / N due · Revise early · Confident mistakes · Saved questions
          How revision works --> Revise player (ladder 1, 3, 7, 21) --> Revised summary   1, then 1
  Progress Range ring, Practise weakest section, How the score works
          By subject --> subject detail · This week · Your confidence                      1
  Learn   Start here / Continue · Subject chips · Grid / List of topics --> Topic page
          (key facts, connected topics, practice)                                          1, then 1
Settings (gear): Account (not tappable) · Profile · Exam date · Goal and reminder · Display ·
  Privacy · Export · Delete · Tele-MANAS · Feedback · Plans --> Plans (interest + price question)
  · About · How the score works                                  Plans: 1 + scroll + 1 = 3
```

Taps from home: assessment 1 to reach, 2 to start; revise 1 (when due) or 2; progress 1.

### Five changes for activation and day-7 retention, in order

1. **Make the first session end with a verdict and a range.** Add one plain sentence at the top of the result. Either lengthen the check to 25 answers or chain the 5-question fix so that the range appears in the same sitting. Explain dropped answers. Activation depends on the moment the student first feels "I know where I stand".
2. **Send events somewhere and add sign-in after the first result.** Without a data sink there is no activation or day-7 number. Without an account a lost phone or cleared cache loses the habit. Add local-day information and a due date to revision events at the same time.
3. **Give Progress something to say from the first answer.** Show accuracy so far with counts, "Not started" for empty subjects, and days studied. Today's "Starts after 25 answers" tile reads as a locked feature, and Progress is one of the three core actions.
4. **Protect the day-2 return.** It works today (hero card plus badge). Add the reminder prompt right after the first result, not as a card on Today, and show what tomorrow holds: "Tomorrow: 9 cards, about 7 minutes". This is the habit loop that will decide day-7 return.
5. **Fix the first-glance polish and offer plans at a natural moment.** Move the Settings gear to the right, keep confidence visible, align Test and Today recommendations, and add one quiet "Prelims Pass" line to the mock result. Trust and premium feel come from small faults not being there.

## 8. What works, to keep

- The welcome screen: promise, countdown, scope, "Free to start, no card needed" (`01-first.png`).
- Choose a start with Check recommended, plus Practise and Learn first (`03-step2.png`).
- The slide-up answer panel with a pinned Continue, key fact and source (`07-q1-feedback.png`).
- The result's "What to notice" block: confident mistakes, skipped, guess hit rate against break-even 1 in 4.
- Today's day-2 hero card, tab badge and tile badge (`31-day2-today.png`).
- Revise early, with the line "This does not change your review dates".
- "How your score works": plain, with a real source for the 65% line, and a "This does not feel right" button (`22-score-sheet.png`).
- Plans with a price question and "No payment is taken"; Tele-MANAS in Settings; Export and Delete.
- The mock's "Before you start" sheet (`25-mini-mock.png`).

## 9. In my words

- "I finished the check and was told I was at 11 of 25. I still do not know if I am Competitive or Building."
- "The next morning it said 9 mistakes are due, 7 minutes. That is the first time an app has told me exactly what to do before work."
- "The gear sits on top of the logo. If that is a bug in the first thing I see, what else is?"
- "There is no sign-in. If I clear my browser I lose two weeks of revision. I will not trust it with my last 100 days."
