# Success metrics

All targets in this document are provisional. They are reasoned guesses from the research in `docs/research/` and must be revised after the first two beta weeks. Events and properties are those in section 17 of `docs/design/screen-spec.md`.

## 1. Principles
- Measure learning behaviour, not taps. Learning-analytics research (study 13) warns that outcome-only numbers invite worry without direction, and that dropout signals can mislead. Every metric below is tied to an action we can take.
- Use ranges and sample sizes. With about 100 beta users, a rate near 40% carries roughly plus or minus 10 points of noise. Treat differences smaller than that as noise.
- Two data sources. PostHog holds events from users who consented to analytics (off by default). The `progress` table holds answers, cards and sessions for signed-in users. Compute headline metrics from the consented events and cross-check with the `progress` table to see whether consenting users behave differently.
- Time zone: all days and weeks use the user's device local date. A week is Monday to Sunday.

## 2. Definitions
- **Study day**: a local date with at least one `completed_session` of 3 or more items, or at least 3 `reviewed_card` events.
- **Learning session**: a `completed_session` with 5 or more items (3 or more for revise), outcome finished or left_early.
- **First value**: the first of `viewed_result`, `completed_lesson`, or a `completed_session` of 5 or more items.
- **Active learner (week)**: at least one study day that week.
- **Activated user**: has reached first value.
- **Fair answer**: an `answered_item` with `firstAttempt` true, `rapid` false, and mode check, practice, checkpoint or mock.

## 3. North star: Weekly Engaged Learners (WEL)

**Definition.** The number of distinct users who, in one calendar week (Monday to Sunday), have at least 3 study days AND at least one `completed_session` of kind revise, or no active weak-spot cards at any point that week.

**Why this one.** The product promise has three parts: take a test, revise, see where you stand. Three study days is the smallest rhythm that fits working repeaters (study 12: commute and short-slot study; the beta target of 6 active days in 14). Requiring revision stops the number being met by practice taps alone, and revision is the part students skip. It rewards habit and revision together, not time in app or question counts.

**How it is computed.** Group `completed_session` and `reviewed_card` events by user and local week. Count study days. Check for a `completed_session` with `kind = revise` in the week, or an empty card list (from the `progress` table, or from the absence of `reviewed_card` and `answered_item` wrong events that week). Count users who meet both.

**Companion rate.** WEL share = WEL divided by active learners in the same week. Report both. The count shows scale; the share shows quality.

**Provisional targets.**
- Beta (weeks 1 and 2): WEL share of at least 30% in week 2, with at least 30 WEL users from 100 recruits.
- Launch (cohorts joining in the first four weeks after 12 February 2027): WEL share of at least 30% by week 3 of a cohort. Cohorts joining later will likely be higher because the exam is nearer; judge them separately.
- Reason: if 3 in 10 active learners hold a three-day rhythm, the typical user is on the path the research says works (spacing and retrieval need repetition over weeks).

## 4. Input metrics

| # | Metric | Definition | Computed from | Beta target | Launch target | Reasoning |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Activation | Share of users who reach first value within 24 hours of first `viewed_screen {screen: welcome}` | Users with welcome view; first of `viewed_result`, `completed_lesson` or qualifying `completed_session` | 70% | 55% | The study 12 beta plan uses 70%. Launch traffic is colder and less hand-held, so it is lower. |
| 2 | Day-1 return | Share of activated users with a `started_session` on the next local date | `started_session` dated first-value date plus 1 | 45% | 35% | Habit starts in week one (study 13). Cards due the next morning (decision 3) should help. |
| 3 | Day-7 return | Share of activated users with a `started_session` on days 6, 7 or 8 after first value | `started_session` in that window | 40% | 25% | 40% comes from the study 12 beta plan. A three-day window allows weekly study patterns. |
| 4 | Weekly learning sessions | Median learning sessions per active learner per week | `completed_session` with 5 or more items, grouped by user and week | 4 | 3 | About one session on most study days. Median, because heavy users skew the mean. |
| 5 | Revision completion | Share of cards that fall due and are reviewed within 2 days | Due date from the `progress` table or from the card step in `reviewed_card`; reviewed within 2 local days | 55% | 45% | Study 12 beta plan uses 50%. The 15-card cap and next-morning due time should raise it; a lower launch value allows for new users. |
| 6 | Checkpoint uptake | Share of users who become checkpoint-eligible and start a checkpoint within 7 days of eligibility | `checkpointDue` true date from the `progress` table; `started_session {kind: checkpoint}` | 60% | 40% | Aspirants avoid tests they expect to fail (study 12). Beta users are hand-held, so the beta number is higher. |
| 7 | Calibration improvement | Among users with 30 or more confidence-rated fair answers in each of two consecutive 14-day windows: share whose Brier score improves by at least 0.01 | `answered_item` with `confidence` and `correct`. Mapping Sure 0.9, Fairly sure 0.7, Guess 0.35. Brier = mean of (mapped probability minus 1 or 0) squared | Report only (too few eligible) | 55% | A coin flip would give about 50%. Study 13 expects calibration coaching to help. Brier moves with question difficulty, so also report the share of wrong answers marked Sure. |

A supporting metric, session completion (finished sessions divided by started sessions, excluding closes within 10 seconds), is tracked with targets of 85% in beta and 80% at launch. A fall suggests sessions are too long.

## 5. Guardrails

A guardrail is a number we do not allow to get worse while we chase the inputs. Breach for two weeks in a row triggers a change before any growth work.

### G1. Anxiety and drop-off after bad results
- Bad result: a `viewed_result` with band building, or a `completed_checkpoint` with `changeReal` true and a fall, or a mock with a net score below 40% of the maximum.
- Measures:
  - Return within 48 hours after a bad result, as a share of the return rate after other results. Guardrail: at least 85%.
  - Absolute 7-day return after a bad result: at least 60%.
  - Share of sessions that start within 24 hours of a bad result and end with `outcome: left_early`: no more than 1.3 times the normal rate.
  - Day-7 survey item "Seeing my result made me want to stop" (1 to 5), share answering 4 or 5: no more than 20%.
- Action on breach: change result copy, shorten the next session offered, and test the "first step" button.
- Support taps (`opened_support`) are tracked for information only, not as a target.

### G2. Report rate on questions
- Per answer: `reported_item` divided by fair `answered_item`. Guardrail: no more than 1.5% in beta and 0.8% at launch.
- Per question: any question with 3 or more reports in 7 days, or reports on more than 2% of its answers, is pulled from live use within 48 hours and checked against the source. Reports with reason wrong_answer go first.
- Reports go to the `question_reports` table, so this is measured for all signed-in users and does not depend on analytics consent.

### G3. Readiness calibration coverage
- Band coverage: of users with 14 or more days since first value and 25 or more fair answers, the share whose overall `ready` is true. Guardrail: at least 70%. This checks that students actually receive a range.
- Validation coverage after Prelims: the share of active learners who enter their score from the UPSC provisional answer key (released about four days after the exam; this entry screen is outside this spec and is needed before 23 May 2027). Target at least 25% of active learners.
- Calibration check: among those who enter a score, the share whose actual accuracy falls inside their last 80% range. Target 72% to 92%, the same band the logic tests use. Report this publicly only if coverage is enough to be meaningful (at least 100 users).
- Also report mean range width by number of answers, to confirm ranges narrow as evidence grows.

### G4. Rapid guessing
- Share of fair-eligible answers marked `rapid`: no more than 10%. Sessions with more than 20% rapid answers: no more than 5% of sessions. Rising rates suggest fatigue, over-long sessions or poor engagement.

### G5. Data coverage
- Analytics consent rate: at least 50% of users. Below this, headline metrics may not represent the whole user base, and we rely more on the `progress` table.

## 6. Targets: how we set them
- Beta (4 to 17 January 2027, about 100 users, 40 or more working professionals, 50 or more repeaters): recruited, motivated, and supported through a moderated group. Use it to find big problems, not to prove rates. Decision rule: act on gaps larger than 10 points, or on any metric that falls two days in a row after a change.
- Launch (12 February 2027 onwards): cohort-based, cold traffic. Judge by weekly cohort over the first four weeks, then monthly. The window to Prelims is about 100 days, so a cohort's first two weeks decide most of its value.
- Review all targets after beta week 2 and again after launch week 4. Revisions are recorded in `docs/05-decisions-log.md` with the reason.

## 7. Weekly review ritual

When: every Monday morning, 45 minutes, on the same calendar slot. Who: the founder, with whoever owns engineering and content that week. Source: one scorecard page built from the tables above, showing the last four weeks for each metric, with a status of on track, watch or off (watch is within 10% of target, off is worse).

1. Scorecard (5 minutes). Read the north star, then the seven inputs and five guardrails. Note any guardrail that is off.
2. Funnel (10 minutes). Check Welcome, About you, Choose a start, first result, day 1 return. Find the single biggest drop and its screen.
3. Quality (10 minutes). Review the question report queue, the five most reported questions, and any question answered correctly under 15% or over 95% of the time.
4. People (10 minutes). Read five pieces of raw feedback, plus the count of "This does not feel right" taps. Speak to one or two users that week.
5. Decide (10 minutes). Choose one change to try (with the hypothesis, the metric it should move, and a review date two weeks away) and one thing to stop. Record both in `docs/05-decisions-log.md`.

Rules:
- Change one thing per metric at a time.
- Do not act on a rate based on fewer than 30 users.
- Every automated nudge (reminders, welcome-back prompts) keeps a randomised 10% holdout, because dropout signals can mislead (study 13).
- In the first four weeks after launch, glance at activation, day-1 return and report rate each morning.
- After Prelims (23 May 2027), run the calibration check against the answer key and write the June 2027 calibration report promised in the market research, even if the result is unflattering.
