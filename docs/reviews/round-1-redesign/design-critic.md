# Design critic review: round-1-redesign

Reviewer: `design-critic`. Build: `/tmp/round1`, port 8116. Viewport 390 x 844 (touch), plus three shots at 1280 x 800.
Screenshots: `docs/reviews/round-1-redesign/shots/design-critic/`. Date: 4 December 2026.
Font note: Figtree rendered. Fraunces did not, so serif headings show as a Times-style fallback. I judge the serif by the intended design, and say so where it matters.

## 1. Verdict

- Would I use it? Yes. It now looks like a product, not a form.
- Would I come back tomorrow? Probably, but the result and home screens do not yet reflect what I just did (see issue 1).
- Would I pay Rs 2,999? Closer. The answer sheet and the warm identity earn trust. Two data inconsistencies would stop me.
- Premium feel: **6.5 out of 10** (baseline 4).

## 2. Baseline top issues: fixed or not

| Baseline issue | Status | Evidence |
| --- | --- | --- |
| 1. Verdict below the fold | Fixed | `09-feedback.png`: tinted bottom sheet, verdict in the first line, Continue pinned. Desktop shows it as a right column (`31-desktop-feedback.png`). |
| 2. Home: six competing actions | Mostly fixed | `14-after-close.png`: one hero, one primary button, then three equal tiles. Still a lot of cards (see issue 5). |
| 3. Check result gives no standing | Partly fixed | `12-result.png`: "6 of 12", net out of 24, two weakest topics, one primary CTA, answers collapsed. But no band, and the ring reads "0". |
| 4. Revise dead end and no design | Partly fixed | `15-tab-revise.png`: "Revise early" gives an action. It is still a list of count cards, not a flip deck, and shows 0 confident mistakes when the result said 1. |
| 5. Progress hard to trust, not interactive | Partly fixed | Subject rows are full-width bars with chevrons and tappable. But the ring says 0 after 12 answers and bars are empty. Reset is gone from the page. |
| 6. Map is decoration | Fixed | `15-tab-learn.png`: Grid and List toggle, topic tiles with state colour and icon plus word ("Weak"). Graph removed. |
| 7. Generic visual system | Mostly fixed | Warm paper, ink, marigold, icon tab bar, logo, illustration. Serif and wordmark glitch need work. |
| 8. Small targets, thin motion | Mostly fixed | Chips 48, options 57, CTA 56, tab bar 63. Smaller: Back 44, "Skip this question" 40, "Save for revision" 44, flag buttons 44. Press-down tactile buttons present. I did not see count-up or screen transitions. |

## 3. Job table

| Job | Done | Taps from home | Ease | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 5 | Clear promise, pillar illustration, one button. |
| J2 Get started | Yes | 3 screens, 7 taps (Get started, 3 answers, age box, Continue, Start) | 4 | Age box is needed; Continue stays grey until done. Chip rows scroll sideways and cut off "Third or more" and "More than 4 hours". |
| J3 Assessment | Yes | 3 taps per question (option, confidence, Check) plus Continue | 4 | Result lacks a band. |
| J4 Revise | Partly | 1 | 3 | Revise shows "Nothing due" on day 0 and 0 confident mistakes despite one. |
| J5 Progress | Partly | 1 | 3 | "0 of about 25 answers" after 12 answers. |
| J6 Learn | Yes | 1 | 4 | Grid is good; tiles tap to topic. |
| J7 Return | Not tested end to end | 0 | n/a | After the check, home still said "Take your first check". |
| J8 Persona | Yes | n/a | n/a | 6.5 out of 10. |

## 4. Top issues (ranked)

**1. Numbers disagree across screens. Major. Result, Home, Progress, Revise.**
After 12 answers: the result says "You are at 0" and "range appears after about 25 answers"; Progress says "0 of about 25 answers" but, lower down, "Guess right 38% (n=8)". The result said 1 confident mistake; Revise says "Confident mistakes (0)". Home still says "Take your first check" after the check. I closed the result with X, not the CTA, but a user will do the same.
Evidence: `12-result.png`, `14-after-close.png`, `15-tab-progress.png`, `15-tab-revise.png`.
Fix: Count every answered question toward "N of 25". Show "12 of 25" in a half-filled ring. Update home and Revise on any exit.

**2. Result screen has no verdict. Major. Check result.**
"6 of 12" and "Net marks 8.04 of 24" are plain text. The ring holds a lone "0". There is no band or marker. Fix: make the net marks the hero numeral (44 px, tabular), with a ring at 12 of 25, and one sentence such as "Too early for a band. 13 more answers unlock it." (Elevate result screens, Khan Academy mastery levels).

**3. The answer sheet hides the question. Minor-Major. Feedback.**
On mobile the sheet covers about 60 percent of the screen, so I cannot see which option was right or how mine was marked (desktop does, with green and red tinted options). The first line under "Not quite" explains the right option without saying which one it is ("Correct. All three reflect..."). Fix: pin a one-line "Right answer: D" chip at the sheet top. Draw from Duolingo, which shows the correct answer first.

**4. Header wordmark glitch. Minor-Major. All tab screens.**
A small person-like mark overlaps the "y" in "UPSC Bytes" on every tab (`15-tab-*.png`). The welcome screen shows the proper grid logo. It looks like a bug on the most repeated brand moment. Fix: use the welcome logo lock-up in the header.

**5. Home is still a card stack. Minor. Home.**
Hero card, ring card, three tiles, week strip, "Up next" card, reminder card, all on white with similar borders. The three tiles wrap awkwardly ("Take a / test", "See / progress"). Fix: make the three actions a single list or segmented row with one-word labels (Test, Revise, Progress). Duolingo and Headspace each keep one hero and quiet rows.

**6. Serif and eyebrow overuse. Minor. All.**
With the Fraunces fallback, headings look like Times; with Fraunces loaded they should look warmer. Ship the font files locally so it never falls back. All-caps eyebrows appear 3 to 4 times per screen ("NEXT BEST STEP", "YOUR RANGE", "UP NEXT"). Keep one.

**7. Test recommendation label, question header. Minor. Test, Question.**
"Recommended" lost its pill padding (`15-tab-test.png`). "1 of 12" collides with the "Polity" pill in the question header. The progress track is faint at rest.

**8. Empty state is flat. Minor. Revise, Progress.**
Empty grey cards at 0 with no illustration. Use the pillar illustration and a single sentence plus one action.

## 5. Core actions check

- Assessment: 1 tap (home hero "Start, 12 min", or Test tab). Pass.
- Revise: 1 tap (Revise tab or tile). Pass.
- Progress: 1 tap. Pass.
- One primary action per screen: Welcome yes. Onboarding yes. Question yes (CTA greys until sure). Sheet yes. Result yes. Home yes. Test yes. Revise yes. Progress: two dark buttons compete (Practise and the page itself), but the second is a link. Learn yes.

## 6. J8: premium-feel rating, 6.5 out of 10, and what lifts it 3 points

What moved it from 4: warm paper and ink, marigold used for highlights, a real logo, one illustration, tactile buttons, icon plus label tab bar, the bottom sheet, tonal rows, the Grid view, and a desktop two-column layout with a right-hand feedback panel.

Changes to reach about 9.5:
1. Type (Duolingo, Elevate): host Fraunces and Figtree locally; hero numerals at 44 to 56 px with tabular figures on result, ring and Progress.
2. Colour (Headspace): marigold is used for the hero card, the pill and the logo. Keep it for wins only; make the home hero paper-white with a marigold ring, so marigold carries meaning.
3. Spacing (Khan Academy): reduce cards on home to one hero plus rows; 32 px between groups.
4. Components: ring that fills with answers (Khan Academy, Elevate); flip-card revise deck with 1, 3, 7, 21 dot ladder (Anki, Quizlet); "Right answer" chip in the sheet (Duolingo); tap on a Grid tile opens a bottom sheet (Khan Academy mastery grid).
5. Motion (Duolingo, Headspace): count-up on result, ring fill, sheet slide, 2 px shake on a wrong answer, green pulse on a right one, screen-enter transitions. Keep reduced-motion.
6. Empty states and celebration (Headspace): a session-complete moment with a single large change number.

## 7. What works (keep)

- Welcome screen: one promise, one illustration, one button.
- Neutral confidence control with nothing pre-selected, then one Check button.
- Tinted bottom sheet with pinned Continue; on desktop a two-column layout.
- Grid and List learning map with icon plus word for state, not colour alone.
- Honest copy: "Guess answers right: 3 of 8. Break-even is 1 in 4."
- Key-fact card with a named source.
- Targets: options 57, buttons 56, tab bar 63.

## 8. In my words

- "It finally looks like something I would keep on my home screen. The answer sheet is the best part."
- "I answered 12 questions and the app says I have answered none. That makes me doubt the rest."
- "Tell me my number and my next step in one look, not three cards."
- "The header logo looks broken. For something I see every day, that matters."
