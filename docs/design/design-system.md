# UPSC Bytes design system (v2)

## Direction: "Ink and marigold"
Calm, editorial and tactile. It draws on Brilliant (high-contrast ink buttons, generous white space, confident type), Khan Academy (calm, readable, honest progress), Duolingo (tactile pressable buttons, instant feedback, one action per screen) and good print editorial design (a serif for numbers and headings). It deliberately avoids the generic AI look: no violet or purple, no gradients, no glass, no emoji, no identical floating cards.

Principles:
1. **One screen, one job.** Each screen has exactly one primary (ink) button. Everything else is secondary.
2. **Core actions are one tap from anywhere.** The tab bar holds Today, Test, Revise, Progress and Learn. Today leads with the single next best action.
3. **Everything you can tap looks tappable and answers back.** Buttons press down, rows highlight, options change colour on answer, numbers animate when they change.
4. **Colour carries meaning, never decoration.** Ink is action. Green is correct or strong. Red is wrong or weak. Marigold is the brand highlight, streaks and wins. Blue is information and ranges in charts.
5. **Honest numbers.** Every estimate is shown as a range on a track, with the 50% and 65% lines visible.
6. **Plain words.** Write for a tired student at 11 pm. Explain any term the first time it appears.

## Tokens (see `src/styles/tokens.css`)
| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | #FAF8F4 | #0E1116 | page background (warm paper) |
| `--surface` | #FFFFFF | #161A21 | cards, sheets |
| `--sunk` | #F2EFE8 | #1C2129 | tracks, inputs, pressed rows |
| `--ink` | #141824 | #F3F1EC | text, primary buttons |
| `--ink-2` | #474E5E | #B9BDC7 | secondary text |
| `--ink-3` | #6A7080 | #8C92A0 | tertiary text (still 4.5:1) |
| `--line` | #E5E0D6 | #2A303A | borders, dividers |
| `--marigold` | #F2A900 | #F5B524 | brand highlight, streak, wins |
| `--marigold-soft` | #FFF2CC | #3A2F12 | highlight backgrounds |
| `--good` | #12805C | #3CC08E | correct, strong |
| `--good-soft` | #E2F3EB | #12301F | |
| `--bad` | #C2412F | #F07563 | wrong, weak, traps |
| `--bad-soft` | #FBE8E4 | #3A1A16 | |
| `--info` | #2D5BD0 | #7EA2FF | ranges, information |
| `--info-soft` | #E6ECFA | #1A2440 | |

Type: **Fraunces** (serif, 600) for display numbers and screen titles; **Figtree** (400, 500, 600, 700) for everything else; **Mukta** for Hindi. Scale: 12, 14, 16 (body), 18, 22, 28, 36, 56 (hero number). Line height 1.45 for body. Large text setting scales the root font size by 1.125.

Spacing: 4, 8, 12, 16, 20, 24, 32, 40, 56. Screen padding 20 on phones. Radius: 10 (controls), 16 (cards), 999 (pills). One shadow only, for raised sheets. Cards are separated by a 1 px `--line` border, not shadows.

Motion: 120 ms press, 200 ms state change, 320 ms screen enter; ease-out. Respect `prefers-reduced-motion`.

Tap targets: at least 48 px tall.

## Components (`src/components/ui.tsx`)
- `Button` variants `primary` (ink, with a 3 px pressable ledge), `secondary` (outlined), `ghost`, `danger`; sizes `md` and `lg`; `block` for full width.
- `Card`, `Section` (titled group), `Row` (tappable list row with title, subtitle, trailing value and chevron).
- `ActionTile`: large tappable tile with a line icon, title, one-line reason and a count badge. Used for the three core actions on Today.
- `RangeBar`: the readiness visual. A track from 25% to 100%, faint markers at 50% and 65%, a blue range band, and a dot for the estimate. Used everywhere a readiness estimate appears, so students learn to read it once.
- `Meter`: a thin progress bar for sessions and coverage.
- `Ring`: a small progress ring for session progress and daily goal.
- `Stat`: big serif number with a small label.
- `Pill`, `Tag` (trap, difficulty, subject), `Segmented` (choose one of a few), `Sheet` (bottom sheet), `Toast`, `Empty` (empty state with one action), `Icon` (consistent 1.75-stroke line icons, drawn in-house).
- `OptionButton`: an answer option with letter, text, states (idle, chosen, correct, wrong, ruled-out) and a rule-out control.
- `TopBar` and `TabBar` (bottom on phones; becomes a left rail at 900 px and above).

## Navigation
Tabs: **Today**, **Test**, **Revise**, **Progress**, **Learn**. Settings sits behind the avatar button in the top bar. Sessions, tests and lessons open full screen with a close button and a progress meter; the tab bar is hidden while answering.

| Tab | Leads with (primary action) | Also shows |
| --- | --- | --- |
| Today | The next best action, with its reason | Readiness range bar (tap to Progress), three core action tiles, this week's study days, streak |
| Test | Recommended test (check, checkpoint or mock) | All test types with length and time; subject picker |
| Revise | Start revision (due mistakes first) | Confident mistakes, due by subject, saved questions, recently mastered |
| Progress | Overall readiness with range | Per-subject range bars (tap for sections and topics), four-week change, like-with-like, study activity, how the score works |
| Learn | Continue where you left off | Subject switcher, syllabus as a list and a map, topic sheet with key facts and "Practise this topic", trap lessons |
