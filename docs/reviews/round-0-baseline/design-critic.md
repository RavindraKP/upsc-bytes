# Design critic review: round-0-baseline

Reviewer: `design-critic` (senior product designer, global education products)
Build: `/tmp/baseline`, served on port 8106
Viewport: 390 x 844 (mobile, touch), plus three screenshots at 1280 x 800
Screenshots: `docs/reviews/round-0-baseline/shots/design-critic/`
Date: 3 December 2026

## 1. Verdict

- **Would I use it?** Yes. The content and the feedback per option are good. But the interface looks like a careful internal tool, not a product I would choose over a free Telegram quiz.
- **Would I come back tomorrow?** Probably. The next-day home screen does say "9 weak spots + practice". But nothing on screen looks forward to my return or makes coming back feel good.
- **Would I pay Rs 2,999?** Not on looks alone. Nothing here feels premium yet. Premium feel: **4 out of 10**.

## 2. Job table

| Job | Completed | Taps from home | Ease (1 to 5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | 0 | 4 | Clear promise ("Know where you stand for Prelims"), but it shows the old name "Prelims Readiness" and looks like a government form, not a product. |
| J2 Get started | Yes | 1 from first open (2 with one change) | 4 | Answers come pre-filled, so a user can start without reading. The copy says "Four quick questions" but there are five fields. The date shows in US format (05/23/2027). |
| J3 Take an assessment | Yes | 24 taps for 12 questions (answer, then confidence) | 3 | The result is "3 / 12" and "Net marks 0.72" with nothing to compare against, no band and no verdict. Then comes a 2,300 px list of answers, with the only button at the very bottom. |
| J4 Revise | Day 0: no. Day 1: yes | Day 0: 1 tap to a dead end. Day 1: 2 taps | 2 | On day 0 the Revise tab lists 9 cards in red borders with no action and no tappable card. The review session, when it exists, looks exactly like "Today's session" (it is even labelled "Today's session 1 / 20"). |
| J5 See progress | Partly | 1 | 3 | "Accuracy estimate 47%" after 4 of 13 correct is unexplained. Section bars are 6 px slivers. Nothing can be tapped. The only button on the screen is "Reset all my data". |
| J6 Explore and learn | Yes | 3 (Map, topic in list, Practise) | 3 | The network graph is decorative. Labels overlap or are 6 to 8 px in "Show whole map", so I used the plain list under it instead. |
| J7 Come back tomorrow | Yes | 0 | 4 | The right action is offered (weak spots folded into today's session). But the screen is the same as yesterday: same hero, same "Not enough answers yet", no welcome back and no sense of what changed. |
| J8 Persona job | Yes | n/a | n/a | Premium feel 4/10. See section 5 for the redesign direction. |

## 3. Top issues (ranked)

**1. Answer verdict is below the fold. Major. Session question screen.**
After I answer, the screen tints my option red and the right one green, then prints four explanation paragraphs. "Incorrect (-0.66 marks)", the confident-mistake note, the key fact and the Next button sit 700 to 1,000 px further down. On a phone I never see the verdict without scrolling, and Next is about two screens away. The same happens on a correct answer: "Correct (+2 marks)" is below the fold, with no celebration.
Evidence: `11-session-feedback.png`, `11b-session-feedback-full.png`, `21-correct-feedback.png`.
Fix: Put the verdict in a bottom sheet that slides up over the question, with the verdict line, marks, a one-line reason and a pinned "Continue" button. Collapse the per-option explanations by default (show them for my option and the correct one, with "Why not the others" to expand). This is Duolingo's pattern, and it is the single biggest gain in feel.

**2. Home has six competing actions in four visual styles. Major. Home.**
The home screen has a readiness card, a syllabus bar card, a filled navy button, two white cards (Quick 5, Deep session), a cream card with an orange border, and a dashed-border card. The headline is either "Ready when you are" or "1-day streak", and the biggest text in the first card is "Not enough answers yet", a negative state. There is no direct entry to Revise or to a mock.
Evidence: `08c-home-top.png`, `27-return-next-day.png`.
Fix: One hero block: days to Prelims, the readiness gauge (or "12 of 20 answers to unlock" as a filling ring), and one primary button. Below it, a short "Up next" list (weak spots due, trap lesson, plan) as plain rows, not cards. Move Quick 5 and Deep session into a session-length choice inside the primary flow.

**3. The check result does not tell me where I stand. Major. Check result.**
"Correct 3 / 12" and "Net marks 0.72" sit in two equal tiles. There is no "out of 24", no band, no comparison and no next step near the top. One review item reads only "Consider the following statements:" because the statements are not shown, so it makes no sense out of context. Right and wrong are shown only by a 4 px coloured left border, which fails for colour-blind users.
Evidence: `07-check-result.png`, `07b-check-result-full.png`.
Fix: Lead with a single verdict sentence and a gauge ("Building. 3 of 12, net 0.72 of 24"). Then show three insight rows (confident mistakes, strongest section, weakest section) and the primary action "Fix my 9 weak spots". Collapse the full answer list into "Review all 12 answers". Add a tick or cross icon plus the words "Right" or "Wrong" to each review row.

**4. Revise is a dead end on day 0 and has no design of its own. Major. Revise.**
Due now 0, Active 9, Mastered 0, then nine cards with red borders and the answer fact printed openly. There is nothing to tap. The card under "Federalism" for the Concurrent List has no section heading. On day 1 "Review 9 due now" appears, but it opens the normal question screen labelled "Today's session 1 / 20", so revising feels the same as practising.
Evidence: `14-revise.png`, `28-revise-next-day.png`, `29-review-session.png`.
Fix: Turn Revise into a deck. Show the front of each card (the question) and hide the fact until I flip it. Show a four-step memory ladder (1, 3, 7, 21 days) on each card. On day 0, offer "Revise now anyway" or "Next review tomorrow at 7:00". Use neutral cards with a small red "Confident mistake" tag, not red borders everywhere.

**5. Progress numbers are hard to trust and nothing is interactive. Major. Progress.**
After 4 of 13 correct, I see "Accuracy estimate 47%" with no explanation. The session summary said "48% to 47%" after my first session question. The section table shows bars 6 px wide, so 0% and 100% look nearly the same. "Overall" and "This week" are identical columns. Section rows cannot be tapped to practise. The only button on the page is the destructive "Reset all my data", styled like a normal button.
Evidence: `15-progress.png`, `15b-progress-full.png`, `16-progress-sections.png`, `12-end-session.png`.
Fix: Show the estimate with its basis and range ("47%, likely 38 to 56%, from 13 answers. Raw: 4 of 13"). Replace the table with full-width horizontal bars per section (label above the bar, value at the end). Make each row open that section's practice. Hide "This week" until it differs. Move reset into a settings sheet with a confirmation step.

**6. The syllabus map is decoration, not information. Major. Map.**
A force-directed graph of 66 nodes with overlapping labels ("Welfare vulnera background") and labels cut off at the edges. "Show whole map" shrinks labels to about 6 to 8 px. Map nodes are far below 44 px tap targets. The legend totals 66 topics while home says "0 of 34 topics strong", which is not explained. The useful part is the plain list below the graph.
Evidence: `17-map.png`, `18-map-whole.png`, `19-map-topic-selected.png`, `32-desktop-map.png`.
Fix: Make a mastery grid the default view: one row per section, one tile per topic, coloured by state, each tile 44 px or larger and tappable. Keep the graph as a secondary "Connections" view for the selected topic only (the topic plus 3 to 5 links), where it is readable.

**7. Generic, unbranded visual system. Major. All screens.**
System font (Roboto on Android, San Francisco on iPhone), one navy, every element a bordered white card with a 14 px radius, a text-only tab bar, no illustration, no logo and no brand moment. The confidence row is three identical filled navy buttons, which reads as three primary actions. The header still says "Prelims Readiness" with "Polity · beta" on every screen.
Evidence: `04-answer-picked.png`, `08c-home-top.png`, `24-examiner-lessons.png`.
Fix: See section 5 (J8). In short: a brand typeface that covers Latin and Devanagari, a warm paper background with one brand colour, tonal surfaces instead of borders everywhere, an icon-and-label tab bar, and the "UPSC Bytes" wordmark.

**8. Small tap targets and thin motion. Minor. Several screens.**
Measured heights: tab bar items 42 px, "End session here" 34 px, "Why did you get this wrong" chips 36 px, linked-topic chips 36 px, "All traps" back link 34 px, "Show whole map" 30 px. Amber text on cream ("0/6", about 3.9 to 1) is below 4.5 to 1. Motion is limited to a 0.98 press scale and colour fades. There are no screen transitions, no answer animation, no count-up on results and no haptics. On desktop (1280 px) the phone column sits in the centre with a full-width bottom tab bar.
Evidence: `09-press-state-primary.png`, `11b-session-feedback-full.png`, `30-desktop-home.png`, `31-desktop-question-feedback.png`.
Fix: Set a 48 px minimum for every tappable element. Darken amber text to about #8A5A00. Add the motion set in section 5. On desktop, use a left navigation rail and a two-column question layout, with keyboard keys 1 to 4 for options.

## 4. Core actions check

| Core action | Taps from home | Notes |
| --- | --- | --- |
| Take an assessment | 1 ("Start today's session") | The 12-question check happens only at onboarding. I found no checkpoint or mock on home. Deep session is the closest. |
| Revise | 1 (Revise tab) on day 0 leads to a dead end. 2 on day 1 (Revise, then "Review 9 due now"). Also 1 via "Start today's session" when weak spots are due. | Revise has no entry on home itself. |
| See progress | 1 (Progress tab) | Reachable, but the readiness band, the one number the product promises, is hidden until 20 answers. |

One primary action per screen:
- Onboarding: yes ("Start the Polity check").
- Question, before answering: no. After an option is chosen, three equal filled buttons appear (Sure, Fairly sure, Guess).
- Answer feedback: one button (Next), but it is off screen.
- Check result: one button, but it is at the bottom of a 2,300 px page.
- Home: no. Six tappable blocks in four styles compete.
- Revise on day 0: none.
- Progress: none, except "Reset all my data".
- Map: yes ("Practise this topic and its links"), once a topic is selected.
- Plan: yes ("Save my plan"). The priorities below it are not tappable and only say "Read in your own books".
- Session complete: yes ("Done"), with "One more Quick 5" as a clear secondary.

## 5. J8: premium-feel rating and redesign direction

**Rating: 4 out of 10.**

What earns the 4: it is calm and legible. It has a real token set with semantic colours and a dark theme, honest per-option explanations, sensible line lengths, and none of the worst AI tells (no purple gradients, no glassmorphism, no emoji icons).

What holds it at 4: it has no identity. Every surface is the same bordered card. The type is the phone's default. There is one colour with no brand. Feedback arrives as a wall of text. The data views (map graph, section table) look like analysis output rather than designed views. Nothing moves, and nothing marks a moment.

The direction I would take: **calm authority, rewarding feedback**. The users are 22 to 32 year-old repeaters and working professionals under real stress. Premium for them does not mean playful. It means the app feels like a sharp, well-printed book that also responds when you touch it. Take the feedback mechanics from Duolingo, the interactive teaching from Brilliant, mastery views from Khan Academy, calm pacing from Headspace, big-number results from Elevate, and confidence-based recall from Brainscape and Anki. Do not use a mascot or a game look. Repeaters will read those as childish.

The changes below are grouped by the protocol's categories. The first three groups (type, colour, feedback components) are the 3-point lift. The rest take it further.

### Type (draws from Duolingo and Elevate)
1. Use one brand family that covers Latin and Devanagari, so Hindi medium is first-class: **Anek** (Ek Type, free on Google Fonts, variable weight and width), with **Mukta** as a fallback. Duolingo shows how much an owned typeface carries a brand: its headings are instantly recognisable.
2. Add a text serif for key-fact cards and trap lessons only (for example **Source Serif 4**, with **Tiro Devanagari Hindi** for Hindi). It signals "reference material" against the sans-serif interface, the way a good textbook does.
3. Fix a type scale and stick to it: 13, 15, 17, 20, 24, 32, 44 px. Question text 19 to 20 px. Scores and gauges at 44 px with tabular figures. Elevate's result screens show how large, confident numerals make a stat feel premium.
4. Reduce the all-caps grey eyebrows ("171 DAYS TO PRELIMS", "TODAY'S SESSION COMPLETE"). Use one per screen at most.

### Colour (draws from Headspace for warmth, Duolingo for strict right-and-wrong colours)
5. Move from cool grey and bank navy to a warm, calm base. All pairs below pass WCAG AA (checked):
   - Background "paper" #FAF7F2. Text "ink" #141B2D (16 to 1). Secondary text #5A6072 (5.9 to 1).
   - One brand colour, deep peacock teal #0E6B68 (white on it 6.3 to 1). Use it only for primary actions, the "you are here" marker and the brand.
   - Fixed meaning colours, never decorative: correct or strong #1E7A46, wrong #B42318, confident mistake or attention #8A5A00 on #FDF3E1 (5.4 to 1), not started in slate.
6. Stop using red as a container border. Red marks a wrong answer or a confident-mistake tag, not a whole page of cards (the Revise screen today).
7. Keep the existing dark theme tokens and re-derive them from the new palette.

### Spacing and surfaces (draws from Khan Academy and Headspace)
8. Use an 8 px grid with a 4 px half-step: screen margin 20 px, gap between groups 32 px, inside a group 12 px.
9. Replace "border on everything" with tonal layers. The page is paper, the primary block is white with a soft shadow, and secondary items are plain rows with dividers. Most of today's cards should become list rows. Headspace gets its calm from fewer, larger surfaces.
10. Use two corner radii only: 20 px for hero surfaces and sheets, 12 px for controls.

### Components
11. **Answer feedback bottom sheet** (Duolingo). After "Check", a sheet slides up from the bottom, tinted green or red, with the verdict, marks, a one-line reason and a pinned full-width Continue button in thumb reach. Explanations expand inside the sheet. This fixes issue 1 and is the most-felt change in the app.
12. **Answer then confidence, in one flow** (Brainscape's confidence rating, Duolingo's Check button). After an option is chosen, show a neutral three-part control (Sure, Fairly sure, Guess) with nothing pre-selected, then one primary "Check" button. One primary action, not three.
13. **Readiness gauge** (Khan Academy mastery levels, Elevate result dials). A horizontal three-zone band (Building, Within reach, Competitive) with a marker and a range bar showing uncertainty. Before 20 answers it shows as a filling ring ("13 of 20 answers"), so the empty state builds anticipation instead of saying "Not enough answers yet".
14. **Mastery grid for the syllabus** (Khan Academy's course mastery squares). Sections as rows and topics as tappable tiles in state colours. Tapping a tile opens a bottom sheet with the topic, its 3 to 5 linked topics and "Practise". The network graph becomes an optional view inside that sheet.
15. **Revise as a flip-card deck** (Anki, Quizlet). The question is on the front and the key fact on the back. Then "I knew it" or "I missed it", and a four-dot memory ladder (1, 3, 7, 21 days) that fills as a card climbs. Give it its own header ("Weak spots, 9 due") so it never looks like a normal session.
16. **Session-complete moment** (Duolingo lesson end, Headspace session end). One large count-up of the change that matters ("Polity +1.1 points"), then the weak spots captured shown as a small stack of cards, then one button. Drop the stat tiles that show 0.
17. **Interactive trap lessons** (Brilliant). In the worked example, I mark each statement True or False before the reveal, and the options that include a false statement get struck through as I go. Today it is a static page of bullets.
18. **Navigation.** Four tabs with icons and labels, 56 px tall: Home, Practice (map and sessions), Revise, Progress. Fold Plan into Home. On desktop, use a left rail and a two-column question view with the question on the left and the feedback on the right, plus keys 1 to 4 and Enter, as on Brilliant and Khan Academy on the web.
19. **Brand header.** The "UPSC Bytes" wordmark on Home only. Inner screens show a back arrow and the screen title. "Polity · beta" becomes a subject switcher on Home.

### Motion and feedback (draws from Duolingo for snap, Headspace for calm)
20. A small motion set: 120 ms press, 200 ms selection, 240 ms sheet slide (ease-out), 400 ms count-up on results. On a correct answer, a short green pulse on the option and a light vibration on Android. On a wrong answer, a 2 px horizontal shake, no sound. Progress bars fill with animation. Keep the existing `prefers-reduced-motion` support.
21. Every tappable element gets three visible states (rest, pressed, selected) and a minimum 48 px target.

### Illustration and voice (draws from Headspace)
22. One restrained line-illustration style with abstract civic motifs (columns, domes, paper, ink), used only for onboarding, empty states and session-complete. Do not use the State Emblem or national symbols: their use is legally restricted, and they would also look like coaching-centre branding.
23. Keep "the Examiner" as a voice in the copy. Do not make it a character.

Expected effect: changes 1 to 7 and 11 to 13 take the build from 4 to about 7, because they fix the three things a user feels in the first two minutes: the look of the brand, the answer moment and the home hierarchy. Changes 14 to 23 take it toward 8 or 9.

## 6. What works (keep)

- A tidy token system (`--bg`, `--ink`, `--good`, `--bad` and so on) with a dark theme and `prefers-reduced-motion` support. Re-skin it, do not rebuild it.
- A per-option explanation for every question, including the wrong options. This is the strongest learning asset in the app.
- Confidence tagging and the "Confident mistake" label. They make the product feel smarter than its competitors.
- Calm, plain, honest copy, for example "The Counting Trap got you this time. It won't next time."
- The next-day primary button adapts to "9 weak spots + practice". The logic is right. It now needs a design that shows it.
- Fast start: one tap from first open to the first question.
- The key-fact card with a named source builds trust. Keep the source line.

## 7. In my words

- "It is clean and it does not waste my time, but it looks like every other form-based quiz site I have closed."
- "When I get an answer wrong, I have to scroll to find out if I was wrong. That is the one moment that should hit me instantly."
- "The map looked impressive for a second, then I could not read it, so I used the list underneath."
- "I would pay for the explanations and the weak-spot system. I would not pay for how it looks today."
- "Show me one number I trust and one thing to do next, and make tapping feel good. That is premium to me."
