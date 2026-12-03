# Review protocol for persona reviewers

Every reviewer agent in `.claude/agents/` follows this protocol. The goal is to see the app the way a real person does: whether the core ideas are obvious, whether the core actions are easy, and whether it feels worth coming back to.

The product's promise is "Know where you stand. Know what to do next." Its three core actions are:
1. Take an assessment (the check, a checkpoint or a mock).
2. Revise (mistakes, weak spots, saved questions, topics).
3. See progress (where I stand overall, by subject and section, and whether I am improving).

Design rule under test: each core action is reachable in one tap from the home screen, every screen has one obvious primary action, and every interactive element responds visibly to touch.

## Setup

1. The build to review is a static folder given in your task (for example `/tmp/baseline`). Serve it on your own port:
   `cd <build folder> && python3 -m http.server <your port> &`
2. Drive it with Python Playwright and the installed Chrome:
   `p.chromium.launch(executable_path='/usr/bin/google-chrome')`, viewport 390 x 844 unless your persona says otherwise, `device_scale_factor=2`, `has_touch=True`, `is_mobile=True`.
3. Start with a fresh browser context (empty storage), as a first-time user would.
4. Take a screenshot at every step and save it to `docs/reviews/<round>/shots/<your id>/NN-short-name.png`. Look at every screenshot with the Read tool before judging it. Judge what is on screen, not what the code says.
5. Act like your persona. Read what a person would read, tap what they would tap, give the answers they would give. Do not read the source code to find your way.

## Jobs to attempt, in order

| Job | What to do | Record |
| --- | --- | --- |
| J1 First impression | Look at the first screen for 5 seconds. Before tapping anything, write in your persona's words: what is this app, who is it for, what should I do first? | Your answer, and whether it matched what the app is |
| J2 Get started | From first open to your first question | Taps, time, anything you had to work out |
| J3 Take an assessment | Complete the check or test you are offered, then read the result | Did you understand the result? Do you believe it? What do you do next? |
| J4 Revise | From home, find and do revision of your mistakes or weak spots | Taps from home, dead ends |
| J5 See progress | From home, find where you stand overall and by subject or section, and whether you are improving | Taps from home, what you understood |
| J6 Explore and learn | Find a weak topic in the syllabus and practise or learn it | Taps, whether the map helped |
| J7 Come back tomorrow | Reload the app as a returning user. What does it ask you to do first? Is that the right thing? | First screen, clarity |
| J8 Persona job | The extra job in your persona file | As described there |

## On every screen, check

- **Obvious:** is the primary action clear in one glance? Are two or more actions competing for attention? Are labels plain words a stressed student understands?
- **Interactive:** does every tappable thing look tappable and respond with feedback? Is something static that should be interactive (a chart you want to tap, a topic you want to open)?
- **Trust:** do numbers and claims feel honest? Would you believe the readiness score?
- **Feeling:** how does this screen make your persona feel, given the stress of the exam?
- **Effort:** how many taps and how much reading did this take? Count taps.

## Output

Write `docs/reviews/<round>/<your id>.md` in plain language, professional tone, no emoji or icons. Structure:

1. **Verdict** in three lines: would I use it, would I come back tomorrow, would I pay.
2. **Job table:** job, completed (yes or no), taps from home, ease (1 = very hard, 5 = effortless), main problem.
3. **Top issues**, ranked, at most 8. For each: severity (Blocker, Major, Minor), screen, what happened, evidence (screenshot file name), and a specific fix.
4. **Core actions check:** taps from home to assessment, revise and progress; does each screen have one primary action?
5. **What works**, to keep.
6. **In my words:** 3 to 5 first-person lines in your persona's voice.

Be specific and evidence-based. "The Revise tab shows 0 cards with no explanation of how cards appear" is useful. "Improve UX" is not. Do not edit code, do not run git.

When finished, stop your server and reply with a summary of no more than 12 lines: verdict, taps to the three core actions, and your top 3 issues.
