# Learning science and learning analytics for UPSC Bytes

Prepared: 3 December 2026. Scope: Prelims only. Numbers in square brackets point to the References at the end.

## Summary

The core design is well supported. Retrieval practice, spacing, elaborated feedback, confidence ratings and implementation-intention plans all have solid research behind them. The changes this review recommends are about tuning, not rebuilding:

1. Use confidence data to coach attempt strategy under negative marking. This is the most distinctive thing the app can do.
2. Keep confident mistakes in review longer. They are fixed quickly but tend to come back.
3. Tie the review schedule to the exam date, and run a model-based scheduler silently next to the fixed one until data shows it is better.
4. Make the readiness screen explain itself and always end in one action. Compare the learner with their own past and with the target, not with the crowd.
5. Log a small set of well-defined events from day one, so the learner model and the indicators in section 5 can be built and checked.

Sections marked "Technical detail" can be skipped without losing the argument.

## 1. Evidence base for the core mechanics

| Mechanic | What the evidence says | Decision |
| --- | --- | --- |
| Retrieval practice | Across 272 effect sizes, practice tests beat other conditions (g = 0.61) and restudying (g = 0.51). Multiple-choice practice tests showed g = 0.70 [1]. | Keep. Turn key-fact cards into recall prompts (question on the front, fact on the back) rather than text to read. |
| Spacing | The best gap between reviews depends on how long you need to remember. It was about 20 to 40% of a one-week delay but only 5 to 10% of a one-year delay [2]. | Change. Cap intervals by days left to Prelims and add a pre-exam sweep (section 3). |
| Interleaving | Moderate overall benefit (g = 0.42). Strongest when categories look alike and are easy to confuse. For word lists, blocking was better (g = -0.39) [3]. | Keep, but aim it. Mix confusable pairs (Article 32 vs 226, national parks vs biosphere reserves). Give a short blocked set when a topic is brand new. |
| Feedback content | Feedback has a medium effect overall (d = 0.48). It works best when it carries more information [4]. In computer-based learning, explanations (0.49) beat showing the right answer (0.32), and right/wrong alone did almost nothing (0.05) [5]. | Keep the reason for every option. Show it in full after errors. After a correct "Sure" answer, collapse it to one line to save time. |
| Feedback timing | In a lab study, feedback given after the whole test led to better final recall than feedback after each item [6]. | Keep immediate feedback in daily sessions, where it maintains momentum. Give feedback only at the end of timed mocks, which also mirrors the real exam. |
| Confident mistakes | Errors made with high confidence are corrected more readily than low-confidence errors (hypercorrection) [7]. The correction holds over a week, but the original confident error is also more likely to come back once the correct answer fades [8]. | Keep "reviewed first". Add one extra check before Prelims for every past confident mistake, even after it has been marked mastered. |
| Calibration | In a classroom study, stronger students predicted their scores accurately, while weaker students were overconfident [9]. | Add. Show how often each confidence level is actually right, and tie it to the 25% break-even for attempting (section 5). |
| Desirable difficulties | Spacing, interleaving and testing slow practice down but improve lasting learning. Practice performance is an unreliable guide to learning. A difficulty helps only if the learner can respond to it successfully [10]. | Keep fair evidence limited to first attempts and checkpoints. Detect learners who are stuck (section 5). |
| Worked examples | Worked examples improve maths performance (g = 0.48) [11]. Their benefit shrinks or reverses as learners gain expertise (expertise reversal) [12]. | Change. Present trap lessons as worked examples for newer users. Let repeaters who score well on a trap type skip straight to drills. |
| Self-regulated learning | Zimmerman describes three phases: forethought, performance and self-reflection [13]. Winne and Hadwin describe learners setting goals, monitoring and adjusting tactics. A review of six SRL models treats them as one coherent framework [14]. | Keep the cycle: plan (forethought), session (performance), gain card and weekly review (reflection). Add a one-tap weekly choice: "What will you change this week?" |
| Implementation intentions | If-then plans had a medium-to-large effect on goal attainment (d = 0.65, 94 studies) [15]. | Keep the plan. Add a backup if-then line ("If I miss my 7 am slot, I will do Quick 5 on the commute"). |
| Habit formation | Automaticity took 66 days on average. Missing one opportunity did not significantly disrupt habit formation, but very inconsistent people did not form habits [16]. | Keep the forgiven day. The 100-day window is long enough for a habit, so onboarding must start the routine in week one. |
| Motivation (SDT) | People are more self-motivated when they feel autonomy, competence and relatedness [17]. Gamification has small positive effects on learning (g = 0.49), motivation (0.36) and behaviour (0.25), but the motivation and behaviour effects were less stable [19]. | Keep choice of session length and sections (autonomy) and the gain card (competence). Do not add points or badges as the main hook. |
| Test anxiety | Ten minutes of writing about worries just before an important exam improved scores, mainly for habitually anxious students [20]. | Add an optional two-minute "clear your head" note before mocks and checkpoints, not only after a bad mock. Keep the text on the device. |
| Growth framing | Mindset interventions have weak average effects. Benefits are concentrated in lower-achieving and economically disadvantaged students [21]. | Do not rely on slogans. Use specific process language instead: "Economy is Building because of four misses on banking. Three cards are due." |

### What this means for the product

- The evidence is strongest for the first four rows. They are already built, so the priority is protecting them from scope creep, such as reading modes that replace recall.
- The biggest gap is metacognition. Learners rate their confidence, but nothing tells them whether their "Sure" can be trusted. Under negative marking, that is the most valuable feedback the app can give.

## 2. Student-facing dashboards: what SoLAR research says

### What helps and what harms

- **Dashboards often show data without saying what to do.** A systematic review of dashboard studies, framed by Winne and Hadwin's model, found that dashboards were rarely grounded in learning theory, could not be recommended as supports for metacognition, and offered no information about effective learning tactics [24].
- **Learners need transparency, a reference frame and support for action.** In a study of how students make sense of dashboards, those three factors shaped interpretation. Students' SRL skills predicted how relevant they found each one [23].
- **Peer comparison is a double-edged sword.** A LAK paper found that comparison with peers, a common reference frame, was not perceived positively by all learners, and that few dashboard evaluations considered educational concepts at all [22]. A review of early student-facing dashboards found mixed results, with comparative feedback shaped by student-level factors. It suggested personalisation to reduce harm [25].
- **Comparison can help when it is narrow and near.** Two randomised experiments showed students their average next to anonymous peers with similar goal grades who were slightly ahead. Final grades rose by about 0.4 to 0.45 points and fewer students failed. Extrinsic motivation was maintained or rose, but intrinsic motivation did not [27].
- **Design for agency and choice of reference frame.** Wise proposed four principles: integrate analytics into the learning activity, support rather than replace self-regulation, help learners choose their reference frame, and create dialogue around interpretation [26]. The SoLAR Handbook chapter on teacher- and student-facing analytics covers the same ground [30].
- **Explain the model.** Open learner models let learners see, and sometimes question, what the system believes about them [29]. The XAI-ED framework sets out how to explain educational AI to its stakeholders and warns of pitfalls in doing so [28].

### Implications

**Readiness screen**

- Show the band, the 80% range and "based on N answers" together. Without the count, the range has no meaning.
- Add "Why this band": the two or three sections pulling the score down or up, in plain words.
- End with one next action button that starts the session most likely to raise the band.
- Make the default reference frame the learner's own trend, plus the Competitive threshold. No crowd comparison here.
- Let the learner question the model. A "This feels wrong" tap launches a five-question check on that section. This supports agency and gives us data on trust.

**Progress screen**

- Put things the learner controls (minutes against plan, cards cleared, calibration) next to outcomes (band trend by section). Outcome-only charts invite worry without direction.
- Replace any chart that has no linked action, or move it to a secondary "Details" view.

**Peer comparison (later, opt-in)**

- The comparison group should be learners with the same target year and attempt type who are slightly ahead. Never the whole cohort, never a rank or percentile.
- Compare behaviour ("people a little ahead of you clear 18 cards a day; you clear 9"), not just scores, so the comparison points to an action.
- Allow switching it off at any time, and test it against a holdout group before rolling it out widely.

## 3. Learner modelling

### Plain-language overview

There are three questions a learner model can answer:

- How strong is this person in each section? The readiness score answers this.
- Do they know this topic yet? The syllabus map answers this.
- When will they forget this fact? The review schedule answers this.

Simple, explainable models do these jobs well at our scale. Deep-learning models only pay off with very large data.

### Recommendation on the 1-3-7-21 schedule

1. **At launch, keep the fixed 1-3-7-21 schedule with two rule changes.** First, no interval may run past the final week before Prelims. Second, every card ever marked mastered, and every past confident mistake, gets one check in the last three weeks before the exam. A 21-day gap is reasonable for retention of a month or two, but by the spacing research a fact learned in February must survive about 100 days [2]. One correct recall at 21 days is not enough evidence for that.
2. **From launch, run a model-based scheduler in shadow mode.** It computes the interval it would have chosen, without changing what the learner sees, and we log its predictions.
3. **Switch when the evidence supports it.** The test: after roughly 8 to 10 weeks and tens of thousands of reviews, the model must predict recall better than the fixed schedule on held-out data. Then run an A/B test comparing reviews needed and recall at the pre-Prelims check. Realistically this lands after Prelims 2027 and serves the 2028 cohort. That is acceptable.

### Technical detail: model choices

- **Knowledge tracing.** BKT tracks a hidden known/unknown state per skill, with learn, guess and slip rates [31]. Performance factors analysis (PFA) is a logistic regression on each learner's counts of successes and failures per skill [32]. Deep knowledge tracing (DKT) uses a recurrent neural network [33]. BKT with standard extensions performs as well as DKT [34]. A large comparison found that logistic regression with the right features leads on moderate-sized datasets, while DKT leads only on large datasets or where precise timing matters most [35]. **Use a PFA-style logistic model per topic for the syllabus map. Do not build DKT.**
- **IRT and Elo for readiness.** The readiness formula P = 0.25 + 0.75 x sigmoid(ability - difficulty) is a three-parameter IRT model with the guessing rate fixed at one in four. Elo-style updating is simple, robust and stores one number per learner and per item. In simulation, about 10 answers gave reasonable learner estimates, but item difficulty needs about 100 learners per item [36]. **Keep the current model. Use author-rated difficulty with a wide prior until an item has about 100 first-attempt answers, then switch to the Elo-estimated difficulty.** Treat skipped questions as "not attempted", not as wrong, because negative marking makes skipping a strategy.
- **Forgetting models.** Duolingo's half-life regression cut recall-prediction error by more than 45% against baselines and raised daily engagement by 12% in a live test [37]. The FSRS line of work trained on 220 million memory logs and reported a 12.6% improvement over earlier methods [38]. In an open benchmark of about 10,000 Anki users and 350 million reviews, FSRS had lower prediction error than the classic SM-2 schedule for 99.6% of users [39]. **For shadow mode, use FSRS with its published defaults.** Map the ratings as wrong to Again, Guess-correct to Hard, Fairly sure-correct to Good, and Sure-correct to Easy. Refit the parameters on our own data once there is enough.

## 4. Tracking plan

### Design

- Each event follows the xAPI shape: actor (who), verb (did what), object (to which item, card or screen), result (outcome) and context (session, mode, device) [44].
- xAPI requires actor, verb and object. Result, context and timestamp are optional. Result can hold score, success, completion, response, duration and extensions [44].
- We do not need a full Learning Record Store. A single events table in our own database is enough.
- Fields on every event:
  - `event_id`
  - `user_id`, a random pseudonymous ID
  - `verb`, `object_type` and `object_id`
  - `client_ts` and `server_ts`
  - `session_id`
  - `app_version` and `content_version`
  - `offline` (true or false)
  - `seq`, a per-device counter so events queued offline can be reordered correctly

### Event list

| Event | Key properties | Launch |
| --- | --- | --- |
| consent_recorded | notice version, purposes accepted (core, product analytics, research, peer comparison), age confirmed 18+ | Yes |
| onboarding_completed | target year, first attempt or repeater, working professional (yes/no), daily minutes goal | Yes |
| session_started | mode (Quick 5, Today, Deep, topic, checkpoint, revise, mock), entry point (home, reminder, map, readiness), items planned | Yes |
| item_presented | item_id, topic, subject, position, reason (new, card due, interleave, checkpoint), first attempt (yes/no), fair evidence (yes/no) | Yes |
| item_answered | option chosen, correct, skipped, confidence (Sure, Fairly sure, Guess), response time (ms, excluding time with the app in the background), time to first tap, option changes, options eliminated | Yes |
| feedback_viewed | item_id, dwell time (ms), option reasons expanded, key-fact card opened | Yes |
| card_reviewed | card_id, days since last review, scheduled interval, recalled, confidence, new interval, state (learning, mastered, reset), shadow-model interval and predicted recall | Yes |
| session_ended | completed or abandoned, last position, items answered, duration, gain shown | Yes |
| checkpoint_completed | per-section fair accuracy, band before and after, range width | Yes |
| readiness_viewed | band, range, evidence count, dwell, "Why" opened, "This feels wrong" tapped | Yes |
| next_action_tapped | screen, action offered, action taken | Yes |
| plan_set | days, time slot, place category, minutes, backup plan set (yes/no; the text stays on the device) | Yes |
| reminder_sent / reminder_opened | reminder_id, scheduled time, delay to open, session started within 30 minutes | Yes |
| lesson_viewed / trap_drill_completed | lesson_id, trap type, completion, drill accuracy | Yes |
| data_export_requested / account_deleted | request type, completion time | Yes |
| map_topic_opened | topic, colour status, action taken | Later |
| mock_submitted | per-item answer or skip, time per item, total time, attempts made | Phase 2 |
| pre_test_note_used | used (yes/no) only; no text leaves the device | Phase 2 |
| peer_comparison_opted_in / viewed | comparison group size, dwell, action taken | Later |
| help_requested | item_id, before or after answering, help type | Phase 3 |

### Privacy and consent (DPDP Act 2023)

- **Timeline.** The DPDP Rules were notified on 14 November 2025. Most obligations, including notice, security, retention and rights, apply 18 months after notification [47]. That is around mid-May 2027, just before Prelims. Comply from launch anyway. Retrofitting consent onto an existing user base is harder, and penalties reach Rs 250 crore for security failures [46].
- **Notice and consent.** Give a plain-language notice, separate from other text. It should list the data, the purpose, how to withdraw consent and how to complain [47]. Keep core learning data, product analytics, research use and peer comparison as separate choices. The app must still work if someone declines the last three.
- **Under-18s.** The Act needs verifiable parental consent for children (anyone under 18) and bars tracking and behavioural monitoring of children [45]. The UPSC minimum age is 21, so restrict accounts to people aged 18 and over. This costs nothing commercially and removes the hardest obligation.
- **Data minimisation.** Collect only what drives an action in section 5:
  - No contacts, no precise location and no free text from reflections or plans.
  - Do not ask for reservation category at launch. If category-specific cut-offs are added later, make the question optional and keep the answer on the device.
- **Retention.** Delete data once its purpose ends. Tell the person at least 48 hours before deletion, and keep processing logs for at least one year [47].
- **Learner access.** People have rights to access, correct and erase their data. These requests must be handled within 90 days [46]. Build a "My data" screen with a one-tap export (CSV or JSON) and a readable view of what the model believes about them. This also serves as the open learner model from section 2.

## 5. Learning indicators and the action each one drives

| Indicator | How to compute | In-app action |
| --- | --- | --- |
| Engagement | Active days per week, and minutes against the plan | Two missed plan slots in a row: offer Quick 5 at the next slot and ask whether to reset the plan. |
| Persistence | Sessions completed against sessions started, return within 48 hours after a miss, position where sessions are abandoned | Repeated abandonment at item 8 or later: default to a shorter session. After a miss, the welcome back screen uses the forgiven day, not a streak loss. |
| Calibration | Accuracy for each confidence level; Brier score on confidence, with Sure, Fairly sure and Guess mapped to stated probabilities | Show the learner "When you say Sure, you are right 74% of the time." Compare Guess accuracy with the 25% break-even. Above it: "Attempt when you can rule out one option." Below it: "Skip pure guesses in this section." |
| Mastery | PFA probability per topic, and IRT ability per section | Colours the syllabus map and chooses the next topic. The readiness band changes only on fair evidence. |
| Forgetting | Recall rate on due cards by interval, and the shadow model's predicted recall | "Memory health" figure. Pulls a review forward when predicted recall for an important card drops below the target. |
| Help-seeking | Feedback dwell time after errors, key-fact cards opened, fast skips past feedback after confident mistakes | Skipping a confident mistake's feedback in under 2 seconds: ask one tap, "Got it" or "Still unclear". |
| Stuck learner | No three correct answers in a row within ten attempts on a topic, Beck and Gong's wheel-spinning test [41] | Stop drilling. Offer the worked-example lesson for that trap type or topic, then return. |
| Rapid guessing | Response time below a threshold set by item length, for example 3 seconds for short items and 5 to 10 seconds for long statement-based items. Rapid guesses are no more accurate than chance [40] | Exclude from fair evidence. If more than 20% of a session's answers are rapid guesses, suggest a break or Quick 5 rather than continuing. |
| Dropout risk | Falling active days, missed plan slots, rising rapid guessing, a long gap after a bad checkpoint | Re-entry flow: a short session built to end in a visible gain, and an offer to resize the plan. |
| Model trust | "This feels wrong" taps, and the "Why" panel opened against readiness views | Review band explanations and item difficulty where trust is low. |

### Technical detail: computing these safely

- **Brier score** is the mean of (stated probability minus outcome) squared; lower is better [43]. Start with mappings of Sure = 0.9, Fairly sure = 0.7 and Guess = 0.35. Report the learner-facing figure as plain hit rates per confidence level, which are easier to read than a Brier score.
- **Dropout signals need validating before they trigger anything strong.** Purdue's Course Signals claimed a large retention gain. Critics showed it may have reflected reverse causality: students who dropped out simply took fewer courses [42]. Keep a randomised holdout for every automated nudge and measure the effect against it.
- **Help-seeking is often misused.** Learners tend to under-use help or use it badly [49]. Measure the quality of help use, not just the amount.

## 6. Ten feature decisions, ranked by strength of evidence and fit

1. **Retrieval first, everywhere.** Every session and every key-fact card asks before it tells [1].
2. **Calibration coaching tied to negative marking.** Show the hit rate for each confidence level against the 25% break-even, and give attempt advice for each section [9]. No competitor does this, and it serves the promise directly.
3. **Confident mistakes first, and longer.** Review them first, and recheck them before Prelims even after mastery [7, 8].
4. **Exam-aware spacing.** Keep 1-3-7-21 with an exam-date cap and a pre-Prelims sweep. Shadow-run FSRS from launch and switch only on evidence [2, 38, 39].
5. **An explainable, actionable readiness screen.** Band, range and evidence count, "Why this band", one next action, and a "This feels wrong" check [23, 24, 28].
6. **Elaborated feedback on every option.** Full after errors, one line after a correct Sure answer [4, 5].
7. **Targeted interleaving.** Mix confusable topics, with a brief blocked start for new topics [3].
8. **A plan with an if-then backup and a cue-tied reminder.** Plus a forgiven day each week [15, 16].
9. **Clean evidence.** First attempts and checkpoints only. Filter rapid guesses. Calibrate item difficulty with Elo after about 100 answers [36, 40].
10. **Worked-example trap lessons that fade with skill,** and peer comparison only as opt-in, near-ahead and behaviour-focused [12, 27].

### Three things to stop doing or never do

1. **Never show a whole-cohort leaderboard, rank or percentile as the default view.** Peer comparison is not perceived positively by all learners and its effects vary between students [22, 25]. It also undercuts "know where you stand", which should be measured against the target.
2. **Never put an unexplained or deep-learning score in front of learners before we have the data to check it.** Simple models match or beat deep ones at our scale [34, 35]. Unexplained numbers erode trust.
3. **Never collect data that drives no action.** That includes reflection text, contacts, location and category. Never allow under-18 accounts. Each extra field adds DPDP risk without improving the product [45, 47].

## References

1. Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. Review of Educational Research. https://education.wsu.edu/documents/2018/01/rethinking-use-tests.pdf/
2. Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. Psychological Science. https://pubmed.ncbi.nlm.nih.gov/19076480/
3. Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. Psychological Bulletin. https://pubmed.ncbi.nlm.nih.gov/31556629/
4. Wisniewski, B., Zierer, K., & Hattie, J. (2020). The power of feedback revisited: A meta-analysis of educational feedback research. Frontiers in Psychology. https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456
5. Van der Kleij, F. M., Feskens, R. C. W., & Eggen, T. J. H. M. (2015). Effects of feedback in a computer-based learning environment on students' learning outcomes: A meta-analysis. Review of Educational Research. https://people.acer.org/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/
6. Butler, A. C., Karpicke, J. D., & Roediger, H. L. (2007). The effect of type and timing of feedback on learning from multiple-choice tests. Journal of Experimental Psychology: Applied. https://pcllab.github.io/downloads/2007/2007_Butler_Karpicke_Roediger_JEPA.pdf
7. Metcalfe, J. (2017). Learning from errors. Annual Review of Psychology (reviews Butterfield & Metcalfe, 2001, on hypercorrection). https://annualreviews.org/doi/abs/10.1146/annurev-psych-010416-044022
8. Butler, A. C., Fazio, L. K., & Marsh, E. J. (2011). The hypercorrection effect persists over a week, but high-confidence errors return. Psychonomic Bulletin & Review. https://pubmed.ncbi.nlm.nih.gov/21989771/
9. Hacker, D. J., Bol, L., Horgan, D. D., & Rakow, E. A. (2000). Test prediction and performance in a classroom context. Journal of Educational Psychology. https://doi.org/10.1037/0022-0663.92.1.160
10. Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf
11. Barbieri, C. A., Miller-Cotto, D., Clerjuste, S. N., & Chawla, K. (2023). A meta-analysis of the worked examples effect on mathematics performance. Educational Psychology Review. https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf
12. Kalyuga, S. (2007). Expertise reversal effect and its implications for learner-tailored instruction. Educational Psychology Review. https://link.springer.com/article/10.1007/s10648-007-9054-3
13. Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. Theory Into Practice. https://doi.org/10.1207/s15430421tip4102_2
14. Panadero, E. (2017). A review of self-regulated learning: Six models and four directions for research (includes Winne & Hadwin's model). Frontiers in Psychology. https://pubmed.ncbi.nlm.nih.gov/28503157/
15. Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology. https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f (effect size summary: https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions)
16. Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology. Summary: https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit
17. Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist. https://doi.org/10.1037/0003-066X.55.1.68
18. (Reserved; not used.)
19. Sailer, M., & Homner, L. (2020). The gamification of learning: A meta-analysis. Educational Psychology Review. https://link.springer.com/article/10.1007/s10648-019-09498-w
20. Ramirez, G., & Beilock, S. L. (2011). Writing about testing worries boosts exam performance in the classroom. Science. https://pubmed.ncbi.nlm.nih.gov/21233387/
21. Sisk, V. F., Burgoyne, A. P., Sun, J., Butler, J. L., & Macnamara, B. N. (2018). To what extent and under which circumstances are growth mind-sets important to academic achievement? Two meta-analyses. Psychological Science. https://pubmed.ncbi.nlm.nih.gov/29505339/
22. Jivet, I., Scheffel, M., Specht, M., & Drachsler, H. (2018). License to evaluate: Preparing learning analytics dashboards for educational practice. LAK '18. https://repository.tudelft.nl/record/uuid:62bec95c-36cf-4fa4-bad8-addf32a4ef2a
23. Jivet, I., Scheffel, M., Schmitz, M., Robbers, S., Specht, M., & Drachsler, H. (2020). From students with love: An empirical study on learner goals, self-regulated learning and sense-making of learning analytics in higher education. The Internet and Higher Education. https://research.tudelft.nl/en/publications/from-students-with-love-an-empirical-study-on-learner-goals-self-
24. Matcha, W., Uzir, N. A., Gašević, D., & Pardo, A. (2020). A systematic review of empirical studies on learning analytics dashboards: A self-regulated learning perspective. IEEE Transactions on Learning Technologies. https://der.monash.edu/a-systematic-review-of-empirical-studies-on-learninganalytics-dashboards-a-self-regulated-learning-perspective/
25. Teasley, S. D. (2017). Student facing dashboards: One size fits all? Technology, Knowledge and Learning. https://www.springerprofessional.de/en/student-facing-dashboards-one-size-fits-all/12249114
26. Wise, A. F. (2014). Designing pedagogical interventions to support student use of learning analytics. LAK '14. https://olc-wordpress-assets.s3.amazonaws.com/uploads/2016/02/Wise_LAK14_PedagogicalLearningAnalyticsInterventions.pdf
27. Fleur, D. S., van den Bos, W., & Bredeweg, B. (2023). Social comparison in learning analytics dashboard supporting motivation and academic achievement. Computers and Education Open. https://pure.mpg.de/pubman/item/item_3518316_1/component/file_3518317/1-s2.0-S2666557323000083-main.pdf
28. Khosravi, H., Buckingham Shum, S., Chen, G., Conati, C., Tsai, Y.-S., Kay, J., Knight, S., Martinez-Maldonado, R., Sadiq, S., & Gašević, D. (2022). Explainable artificial intelligence in education. Computers and Education: Artificial Intelligence. https://doaj.org/article/4ba11a9772cc47ce837c3a774b10be0c
29. Bull, S., & Kay, J. (2016). SMILI: A framework for interfaces to learning data in open learner models, learning analytics and related fields. International Journal of Artificial Intelligence in Education. https://link.springer.com/doi/10.1007/s40593-015-0090-8
30. van Leeuwen, A., Teasley, S. D., & Wise, A. F. (2022). Teacher and student facing learning analytics. In Handbook of Learning Analytics (2nd ed.), SoLAR. https://solaresearch.org/hla-22/
31. Corbett, A. T., & Anderson, J. R. (1995). Knowledge tracing: Modeling the acquisition of procedural knowledge. User Modeling and User-Adapted Interaction. https://doi.org/10.1007/BF01099821
32. Pavlik, P. I., Cen, H., & Koedinger, K. R. (2009). Performance factors analysis: A new alternative to knowledge tracing. AIED 2009. https://researchr.org/publication/PavlikCK09
33. Piech, C., et al. (2015). Deep knowledge tracing. NeurIPS. https://papers.neurips.cc/paper/2015/hash/bac9162b47c56fc8a4d2a519803d51b3-Abstract.html
34. Khajah, M., Lindsey, R. V., & Mozer, M. C. (2016). How deep is knowledge tracing? EDM 2016. https://arxiv.org/abs/1604.02416
35. Gervet, T., Koedinger, K., Schneider, J., & Mitchell, T. (2020). When is deep learning the best approach to knowledge tracing? Journal of Educational Data Mining. https://jedm.educationaldatamining.org/index.php/JEDM/article/view/451
36. Pelánek, R. (2016). Applications of the Elo rating system in adaptive educational systems. Computers & Education. https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf
37. Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. ACL 2016. https://aclanthology.org/P16-1174/
38. Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. KDD 2022. https://scholar.hit.edu.cn/en/publications/a-stochastic-shortest-path-algorithm-for-optimizing-spaced-repeti/
39. Open Spaced Repetition. Benchmark of spaced repetition algorithms. https://expertium.github.io/Benchmark.html
40. Wise, S. L., & Kong, X. (2005). Response time effort: A new measure of examinee motivation in computer-based tests. Applied Measurement in Education. https://scispace.com/pdf/response-time-effort-a-new-measure-of-examinee-motivation-in-4zlzwgzm6o.pdf
41. Beck, J. E., & Gong, Y. (2013). Wheel-spinning: Students who fail to master a skill. AIED 2013. https://researchr.org/publication/BeckG13 (definition as used in Zhang et al.: https://files.eric.ed.gov/fulltext/ED594575.pdf)
42. Arnold, K. E., & Pistilli, M. D. (2012). Course Signals at Purdue: Using learning analytics to increase student success. LAK '12. https://researchr.org/publication/ArnoldP12 ; critique: https://eliterate.us/purdue-course-signals-data-issue-explainer/
43. Brier, G. W. (1950). Verification of forecasts expressed in terms of probability. Monthly Weather Review. https://journals.ametsoc.org/view/journals/mwre/78/1/1520-0493_1950_078_0001_vofeit_2_0_co_2.xml
44. Advanced Distributed Learning. Experience API (xAPI) specification, data model. https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md
45. Government of India. The Digital Personal Data Protection Act, 2023. https://www.indiacode.nic.in/bitstream/123456789/22037/2/a2023-22.pdf
46. Press Information Bureau (November 2025). Digital Personal Data Protection Rules, 2025: explainer. https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf
47. SCC Online (December 2025). Digital Personal Data Protection Rules 2025: key highlights. https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/
48. (Reserved; not used.)
49. Aleven, V., Stahl, E., Schworm, S., Fischer, F., & Wallace, R. (2003). Help seeking and help design in interactive learning environments. Review of Educational Research. https://journals.sagepub.com/doi/abs/10.3102/00346543073003277
