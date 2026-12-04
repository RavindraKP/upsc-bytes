# Decisions from research

Sources: market and competitor research (11), user research (12), learning science (13), global benchmarks (14), and the round-0 reviews: product owner (PO), design critic (DC), first-timer, veteran and working-repeater personas. Detailed behaviour is in `docs/design/screen-spec.md`.

## The problems and the decisions

1. **The first result does not say where I stand or what to do.** Found by PO, DC and all three personas; study 12 ranks it the top job. Decision: every result leads with one plain verdict sentence, then the range bar (or answer counts if the range is not ready), the two weakest sections, and one pinned button such as "Fix Federalism now (5 questions)". The answer list is collapsed.

2. **Numbers disagree and are unexplained.** Found by PO, veteran, repeater, first-timer and DC. Decision: one family of numbers. Estimates always show a range and an answer count, with real accuracy beside them. Section and topic percentages need 5 answers. A "How the score works" sheet explains the model. Changes use one rounding.

3. **Revision is not due when students study.** Four of five reviewers: cards due 24 hours after a mistake, so a night-time student finds nothing next morning. Decision: a card is due from the start of the next local day. Revision runs only the due cards, confident mistakes first, capped at 15 a day (study 14). "Revise early" is always available and does not change the schedule.

4. **Revise looks like practice and is a dead end on day one.** Found by DC, PO, all personas. Decision: Revise has its own player with a four-step memory ladder (1, 3, 7, 21 days), a "Revised" summary, and a clear empty state.

5. **No timed test and no repeat assessment.** Found by veteran, repeater and study 12. Decision: Mock mode (100 questions, 120 minutes, no feedback until the end, rule-out, flag), a 25-question mini mock, and a 15-question checkpoint every two weeks. "Review your mistakes" comes first on the mock result.

6. **The answer verdict sits below the fold.** Found by DC and PO. Decision: a slide-up result panel with a pinned Continue button. Reasons for a correct "Sure" answer collapse to one line, because study 13 shows explanations help most after errors.

7. **Home has six competing actions.** Found by PO and DC. Decision: Today leads with one next best action and its reason, then three tiles (Test, Revise, Progress), then days studied this week.

8. **A beginner is tested before being taught.** Found by the first-timer. Decision: "Choose a start" offers Check, Practise or Learn. Learn is a full tab with key facts and interactive trap lessons.

9. **Thin and uneven content.** Found by PO and repeater: repeated questions, 32 of 66 topics empty. Decision: a subject goes live at 20 questions, empty topics are hidden under "Coming soon" and left out of counts, and nothing correct is repeated within 3 days.

10. **The score over-claims.** Found by veteran and repeater; study 12 shows 50% accuracy cannot reach last year's 92.66 cut-off. Decision: "Strong" needs at least 3 different questions. Bands appear only when the model is ready, with the subjects covered stated. A marks line translates the range into marks.

11. **Confidence is captured but not used.** Study 13 calls calibration the most distinctive feature; study 12 shows repeaters lose marks on attempt choices. Decision: confidence is chosen before Check. Progress shows hit rates for Sure, Fairly sure and Guess against the 25% break-even, with advice.

12. **It does not look premium.** DC scored it 4 out of 10. Decision: Ink and marigold system, 48 px targets, pressable buttons, count-up numbers, no mascot.

13. **Habit design could create anxiety.** Studies 12, 13, 14. Decision: "days studied this week" replaces a consecutive streak. One reminder at a user-chosen time, asked after the first session. No leaderboards, rank or percentile. Plain, calm wording after bad results, and a quiet Tele-MANAS (14416) link.

14. **Onboarding is wrong for most users.** Found by all. Decision: nothing preselected, three questions on one screen, a plain 18-plus confirmation, analytics consent optional and off by default, sign-in only after the first result, and the name UPSC Bytes everywhere.

15. **Privacy risk under the DPDP Act.** Study 13. Decision: no free text, contacts or location leave the device. Export and delete live in Settings.

## Where sources disagreed

- **Feedback timing.** Practice-bank products give feedback per question; one lab study favours feedback after the whole test. Decision: instant in Practice, end-only in Mock.
- **Readiness bands.** Study 12 wants bands re-based on predicted marks. CLAUDE.md fixes accuracy bands. Decision: keep the accuracy bands and add the marks line. "Within reach" stays; revisit after the beta.
- **Hindi.** Study 14 says offer Hindi at launch; study 12 says half-serving harms trust. Decision: English only, stated plainly.
- **Unscored learning questions.** The first-timer wants them. Decision: no. Key facts and trap lessons are the learn-first path, so evidence stays clean.
- **Tabs and look.** DC proposed four tabs, a teal colour and the Anek typeface. Decision: keep the design-system choices (five tabs, marigold, Fraunces and Figtree). Learn earns its tab from the first-timer finding.
- **Price.** Study 11 suggests testing Rs 1,499 to 1,999. CLAUDE.md says about Rs 2,999. Decision: show Rs 2,999 and Rs 4,999, and test lower prices through a one-tap price question.
- **Band threshold.** CLAUDE.md says 20 answers; the model needs about 25. Decision: follow the model's ready flag.

## What we will not do

- A consecutive-day streak, points, badges, or a mascot.
- Leaderboards, ranks or percentiles.
- An unscored quiz mode.
- A network graph as the syllabus view.
- Hindi screens or machine-translated content.
- Mains, current affairs or CSAT content, AI chat, or answer evaluation.
- Payment at launch; the Plans screen records interest only.
- Collecting free text, contacts, location or reservation category, or accounts for under-18s.
- Deep-learning models, or switching the review schedule before evidence supports it.
