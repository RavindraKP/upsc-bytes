# Round 0 baseline review: aspirant-hindi-budget-phone (Rohit)

Persona: Rohit, 24, Hindi medium, small town in Bihar, budget Android phone (tested at 360 x 740, scale 2, touch), mobile data that drops often.
Build: /tmp/baseline served on port 8104. The build still shows the old name "Prelims Readiness" in the header, page title and install manifest, not UPSC Bytes.
Date of review: 3 to 4 December 2026. Screenshots: `docs/reviews/round-0-baseline/shots/aspirant-hindi-budget-phone/`.

## 1. Verdict

- Would I use it: Yes for a few days. The questions are good and the reason given for every option teaches me something. But everything is in English, and I picked Hindi.
- Would I come back tomorrow: Maybe. If my data drops, the app will not open again, and that would make me stop.
- Would I pay: No, not now. I will not pay Rs 2,999 for an English-only app that needs the internet to open.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | n/a | 4 | Clear promise. The start button sits below the fold on a 360 px screen. |
| J2 Get started | Yes | 2 taps (Hindi, Start) | 4 | I picked "Hindi", and the app told me in English that questions are English only. |
| J3 Take an assessment | Yes | 0 (part of onboarding) | 3 | Result shows "7 / 12" and "Net marks 11.36", but no band and no plain next step. Explanations are shorthand like "246A = power to make GST laws". |
| J4 Revise | Partly | 1 (Revise tab) | 2 | On day one, Revise shows 4 cards but "Due now 0", with no button and cards I cannot tap. That is a dead end. Days later, "Review 4 due now" opened a 20-question session, not 4 cards. |
| J5 See progress | Yes | 1 (Progress tab) | 2 | Long English tables. "100%" for a section after one question. "Accuracy estimate 53%" when I got 7 of 11 answered right. |
| J6 Explore and learn | Yes | 3 (Map, topic, Practise) | 3 | Map labels are tiny and light grey, too hard to read on a small screen. Practise from a topic works well. 32 of 66 topics say "No questions yet". |
| J7 Come back tomorrow | Yes | 0 | 3 | Home shows the same screen. The only sign of due revision is small grey text, "4 weak spots + practice", under the main button. |
| J8 Hindi, text size, contrast, tap size, offline | Done | n/a | 1 | No Hindi interface, no text-size setting, bottom tabs under 44 px, and the app fails offline (see issue 1). |

## 3. Top issues

1. **Blocker. The app does not work offline. Map turns the whole screen white.**
   Screen: whole app; Map tab.
   What happened: The build tries to register `sw.js`, but the file returns 404, so nothing is cached for offline use. I switched the network off after the first load. Quiz screens already in memory still worked (I could start the check and a Quick 5 offline, and answer with feedback). But tapping Map offline gave a fully white screen with no tab bar and no way back. The console showed "Failed to fetch dynamically imported module MapScreen". Reloading while offline showed Chrome's "No internet" dinosaur page.
   Evidence: `35-offline-quick5.png`, `36-offline-map-tab.png`, `37-offline-reload.png`, `38-fresh-offline-check.png`.
   Fix: Make sure the PWA build outputs `sw.js` and precaches `index.html`, all JS (including the Map chunk), the CSS and the icons. Wrap the lazy Map screen in an error boundary that says "Map needs a connection the first time. Try again." and keeps the tab bar. Add a small "You are offline. Your answers are saved." note.

2. **Major. Choosing "Hindi" changes nothing, and the note explaining why is hidden.**
   Screen: Onboarding, then every screen.
   What happened: After I tapped Hindi, a grey note appeared below the visible screen: "Questions are in English for now. Hindi is coming." Every label, question and explanation is English. `<html lang="en">`, and there is no language switch anywhere.
   Evidence: `02-chose-hindi.png` (note not visible), `03-hindi-note-and-start.png`.
   Fix: Short term, show the note right beside the Hindi button and say it in Hindi as well ("अभी प्रश्न अंग्रेज़ी में हैं। हिंदी जल्द आ रही है।"). Next step, translate the interface labels (tabs, buttons, results) into Hindi before the questions. That is cheap and makes a Hindi-medium student feel welcome.

3. **Major. Revise is a dead end on day one, and its button does not match what it opens.**
   Screen: Revise.
   What happened: Right after the check, Revise showed "Due now 0, Active 4" and four cards. There was no button, and tapping a card did nothing. I could not practise my mistakes the same day. Days later (simulated clock), the button said "Review 4 due now" but opened "Today's session 1 / 20". The text says "Confident mistakes come first", but the first card in the list was the GST card, which I had marked as a guess.
   Evidence: `15-revise.png`, `16-revise-tap-card.png`, `30-later-revise-due.png`, `32-review-q1.png`.
   Fix: Always show one primary button on Revise ("Practise my 4 mistakes now", allowed even before they are due). Make the review button open only the due cards, or name it honestly ("Today's session: 4 reviews + 16 new"). Sort the list with confident mistakes first, to match the text.

4. **Major. Map labels are too small and too light to read.**
   Screen: Map.
   What happened: Topic names on the map are drawn on a canvas in roughly 9 to 10 px light-grey text. Even zoomed in on the screenshot, I could hardly read "Federal features" or "Administrative relations". In sunlight it would be unreadable. The "Show whole map" button is 30 px high.
   Evidence: `19-map.png`, `21-map-tap-urban.png`.
   Fix: On phones under 400 px wide, open the map on the topic list (which is readable) and put the graph behind a "See map" button. On the graph, draw labels at 12 px or more in dark text, and only for the selected topic and its links.

5. **Major. Explanations and labels use dense shorthand and English jargon.**
   Screen: Result, Revise cards, question chips, feedback.
   What happened: Key facts read like notes: "GST Council: Art 279A (101st Amendment, 2016). 246A = power to make GST laws; 269A = inter-State GST." Chips such as "The Almost-Right Option" and "The Half-True Statement" appear on every question with no meaning given. The feedback line "The real answer was next door" is an idiom I had to guess at. Plan says "its weight in the paper x the gap in your accuracy".
   Evidence: `04-first-question.png`, `10-result-top.png`, `15-revise.png`, `33-review-wrong-again.png`, `26-plan.png`.
   Fix: Write key facts as one short, full sentence ("The GST Council is set up under Article 279A."), then the extra detail. Hide the trap chip until after the answer, and make it tappable with a one-line meaning. Replace idioms with plain words ("The right answer was a very similar option").

6. **Major. Progress numbers are hard to trust.**
   Screen: Progress, result.
   What happened: The result said 7 of 12 correct. Progress said "Accuracy estimate 53%" with no explanation of why it is lower than 7 of 11. The section table shows 100% or 0% from a single question. The Elections row says 0 answered, even though I saw and skipped the Delimitation question. Section rows cannot be tapped.
   Evidence: `10-result-top.png`, `17-progress.png`, `18-progress-full.png`.
   Fix: Add one plain line under the estimate ("We count harder questions more and start careful, so this is below your raw score"). Hide section percentages until at least 3 answers, showing "Too few answers" instead. Make each section row open practice for that section.

7. **Minor. Tap targets under 44 px and some low-contrast text.**
   Screen: Tab bar, quiz, map, home.
   What happened: All five bottom tabs measure 69 x 42 px. "End session here" is 34 px high, the linked-topic chip is 36 px, and "Show whole map" is 30 px. The orange "0/6" on the Outsmart card has a contrast of 3.85:1 at 16 px, below the 4.5:1 minimum. Wrong options fade to 75% opacity after answering, which makes their reasons lighter to read. Many labels are 12 px grey.
   Evidence: `12-home.png`, `14-home-top.png`, `23-topic-practice-feedback.png`.
   Fix: Make the tab bar 56 px with taller buttons, and give all secondary buttons a minimum height of 44 px. Darken the orange to at least 4.5:1. Do not fade the option explanations, and raise small labels to 13 to 14 px in darker grey.

8. **Minor. No in-app way to make text larger, and fixed pixel sizes.**
   Screen: All.
   What happened: There is no text-size setting. When I raised the page's root font size to 130% (as a user's font preference would), nothing changed, which shows the text sizes are fixed in pixels. Pinch-zoom is allowed, which helps a little.
   Evidence: `39-text-130pct.png` (identical to normal size).
   Fix: Use rem units so the phone's font setting works, and add a "Text size: Normal / Large" switch on the Plan or settings screen.

## 4. Core actions check

- Assessment: 1 tap from home ("Start today's session" or "Quick 5"). The main button is clear, but five other cards compete with it (syllabus bar, Quick 5, Deep session, Outsmart the Examiner, plan prompt).
- Revise: 1 tap (Revise tab). On day one there is no action on that screen at all. When cards are due there is one clear button.
- Progress: 1 tap (Progress tab). There is no primary action on this screen; it is a long read-only page ending in "Reset all my data".
- One primary action per screen: Yes on onboarding, question, result ("Go to my home screen"), practice summary ("Done") and Plan ("Save my plan"). No on Revise day one (none) and Progress (none). Home has one main button but too many rivals.
- Touch feedback: Selected options and tabs change colour. Tapping a Revise card or a Progress section row does nothing, and neither looks tappable, but I expected both to open practice.

## 5. What works

- A reason for every option after answering, plus a key fact and a source. This is the most useful part for me.
- The "How sure are you?" step and the "How reliable is your confidence?" table. I learned that my "Sure" answers were right only 67% of the time.
- Net marks use the real +2 and minus 0.66 scoring, and the maths is correct (7 x 2 minus 4 x 0.66 = 11.36).
- Honest messages: "Not enough answers yet, answer 9 more" and the honest Hindi note. This is better than a fake score.
- Map topic panel: tapping a weak topic and pressing "Practise this topic and its links" works, and the practice summary feels encouraging.
- Light download: about 250 KB on first load (about 77 KB compressed), with the Map adding about 120 KB compressed. Good for my data pack.
- The app opens fast (under 1 second on first load here).

## 6. In my words

- "I chose Hindi, but everything is still in English. They were honest about it, but I still feel this app is for English-medium students."
- "The explanation under every option is very good. This is what my coaching notes never had."
- "My data went off and I tapped Map. The whole screen went white. If this happens on the bus, I will close the app and not open it again."
- "The map lines are pretty, but I cannot read those small grey names on my phone."
- "On Revise it showed my four mistakes but gave me no button to practise them. What am I supposed to do on this page?"

## Method notes

- First impression (J1): "This is a test app for Prelims. It checks where I stand in Polity. First I fill four things and start the test." This matched the app.
- My answers in the check: 7 correct, 4 wrong (two of them marked "Sure"), 1 skipped (the PYQ 2024 Delimitation question).
- I simulated "tomorrow" and "three days later" by moving the browser clock forward. My first attempt moved it only about 19 hours because of a time-zone slip, so cards correctly showed as not yet due. At three days later, all four cards were due.
- I measured contrast and tap targets with a script on each screen. Map labels are drawn on a canvas, so I judged them from screenshots only.
