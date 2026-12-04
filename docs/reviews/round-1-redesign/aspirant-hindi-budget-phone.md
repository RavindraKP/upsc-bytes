# Round 1 review: aspirant-hindi-budget-phone (Rohit)

Persona: Rohit, 24, Hindi medium, Bihar, budget Android phone. Tested at 360 x 740, scale 2, touch. Build: /tmp/round1 on port 8114. Date: 4 December 2026.
Screenshots: `docs/reviews/round-1-redesign/shots/aspirant-hindi-budget-phone/` (some early shots were overwritten by later runs; file numbers 03 and 05 to 17 are the ones that remain valid).

## 1. Verdict

- Would I use it: Yes. It is now cleaner, the text is big, and the result screen tells me what to fix next. Still all English.
- Would I come back tomorrow: Yes. It now opens with no network, which was my biggest fear.
- Would I pay: Not yet. Hindi is only promised, and the first home screen still says "Take your first check" after I took it.

## 2. Job table

| Job | Completed | Taps from home | Ease (1-5) | Main problem |
| --- | --- | --- | --- | --- |
| J1 First impression | Yes | n/a | 5 | Clear promise. "Get started" is now fixed at the bottom, visible without scrolling. |
| J2 Get started | Yes | Get started, 3 answers, 18+ box, Continue, Start (about 8 taps, under 1 min) | 4 | The language question is gone. Landing says "Questions and explanations are in English" in small grey text. Option chips are cut off at the right edge. |
| J3 Take an assessment | Yes | 0 (onboarding leads straight in) | 4 | Result is clear: "2 of 12", net marks, two weakest sections, one big button "Fix Parliament now, 5 questions". But the answer sheet says "Not quite. -0.66 marks" and then "Correct. Article 3 lets..." which reads like I was right. |
| J4 Revise | Partly | 1 (Revise tab) | 3 | A button now always exists ("Revise early"). But Revise said "Confident mistakes (0)" and "next review tomorrow: 10 cards" right after the result told me I had 4 confident mistakes that "come back first in Revise". |
| J5 See progress | Yes | 1 (Progress tab) | 4 | Honest: "0 of about 25 answers to show your range". Subject rows tappable with arrows. Confidence table says "right 25% of the time (n=4)", which is jargon. |
| J6 Explore and learn | Yes | 1 (Learn tab, Start here) | 4 | The unreadable canvas map is gone. Learn is a plain grid or list of topics with "Not started / Weak" labels, in large dark text. |
| J7 Come back tomorrow | Yes | 0 | 3 | I had finished the 12-question check, but Home still says "NEXT BEST STEP: Take your first check" with "Start, 12 min". |
| J8 Hindi, text size, contrast, tap size, offline | Done | n/a | 3 | Offline works well. Text size works but is buried and small in effect. No Hindi. |

## 3. Status of my round 0 top issues

1. Offline blocker: FIXED. Service worker registered and controlling the page; 9 files precached. With the network off I answered a question, moved across all five tabs, opened Learn, reloaded, and opened a brand new tab. All worked. A yellow bar says "You are offline. Your answers are saved on this device." No white screen (the Map is gone).
2. Hindi does nothing: NOT FIXED, but honest. Settings has a Language section: "Questions and explanations are in English. Hindi will be added only after Hindi-medium teachers have reviewed it." The note is in English only, light grey, and `<html lang="en">`. No Hindi labels at all.
3. Revise dead end: PARTLY FIXED. There is always a primary button ("Revise early", with "This does not change your review dates"). Still unclear why confident mistakes show 0 right after the check. I did not run a revision session after the due date.
4. Map labels unreadable: FIXED. Replaced by Learn grid and list. Text is 16 px and dark. Subject chip row is cut off at the right edge (Geography half visible), so I have to know to swipe.
5. Shorthand and jargon: PARTLY FIXED. Result and questions read well. But key fact still reads "Art 3: form new States / alter boundaries from existing territory" in a serif face and gets cut under the sheet. Trap lesson names ("The Almost-Right Option") remain. "Confident mistakes", "range", "n=4" are English jargon.
6. Progress numbers hard to trust: MOSTLY FIXED. Scores are hidden until about 25 answers, with a plain progress bar and "How the score works". Subject rows now lead somewhere.
7. Tap targets and contrast: MOSTLY FIXED. Bottom tabs are now 72 x 63 px. Settings icon 44 x 44. My script found no body text under 4.5:1 contrast on Today, Test, Revise, Progress or Learn, and no text under 12 px. Still under 44 px high: "Grid" and "List" (69 x 40), "Skip this question" (161 x 40), Settings toggles (about 30 px for the daily reminder and analytics switches, 40 px for the Theme and Text size switches).
8. No text size setting: FIXED in part. Settings has Text size Normal / Large with a sample sentence. Large only moves the base from 16 px to 18 px (12 percent), and the switch is far down Settings below Display, so I would not find it.

## 4. Top issues now (ranked)

1. Major. Home, after finishing the check. Home still says "Take your first check, Start, 12 min", and "0 of about 25 answers". Revise shows 0 confident mistakes. It looks as if my check was not counted. Evidence: `32-after-close.png`, `33-tab-Revise.png`. Fix: after a check, Home must say "Fix Parliament, 5 questions" or "Come back tomorrow: 10 cards", and Revise must list the mistakes the result called out.
2. Major. No Hindi at all. Evidence: `39-settings-textsize.png`. Fix: put the Hindi note on the landing screen in Hindi too. Translate the interface labels (tabs, buttons, result headings) before the questions, as the note says teachers will review the content. Add "lang=hi" where text is Hindi.
3. Major. Wrong-answer sheet is confusing. "Not quite. -0.66 marks" is followed by "Correct. Article 3 lets Parliament..." Evidence: `14-fb1.png`. Fix: start the explanation with "Right answer: C, Article 3." The sheet also covers the options on a small screen, so I cannot see my own answer while reading.
4. Minor. The Settings gear overlaps the logo. On every main tab the "y" of "Bytes" has the gear icon drawn on top (logo box 8,14 56 wide, gear at x 64). Evidence: `32-after-close.png`, `35-tab-Learn.png`. Fix: put the gear on the right side.
5. Minor. Text size switch is hard to find and weak. Fix: add "Text size" to the top of Settings (or a visible "A+" on Today), and make Large 20 px.
6. Minor. Horizontal chip rows are cut at the right edge (attempts, time per day, Learn subjects, Settings choices). Evidence: `02-onb1.png`, `35-tab-Learn.png`. Fix: wrap the chips onto two lines.
7. Minor. Light-grey helper text. Revise cards "None due. Wrong answers marked Sure show up here." and Settings helper text are grey on cream and faded. My script passed them, but they are hard to read in sunlight. Fix: darker grey and 14 px or more.
8. Minor. Remaining small tap targets: Grid/List, Skip this question (40 px), switches in Settings. Fix: 44 px minimum height.

## 5. Core actions check

- Assessment: 1 tap (Start button on Today, or Test tab). Primary action is clear.
- Revise: 1 tap (Revise tab). One primary button, "Revise early". 
- Progress: 1 tap (Progress tab). Primary action "Practise Parliament", which is a useful next step.
- One primary action per screen: Yes on Today, Revise, Progress, Learn ("Start here"), the result screen and onboarding. Home still has other cards beneath the main one but they do not compete.

## 6. What works

- Offline: the app opens, reloads and moves between all tabs without a network, with a clear banner. Over 250 KB on first load before; now 9 files are stored once.
- Pinned bottom button, large 16 px text, high contrast, 63 px tab bar.
- The result screen: score, net marks, two weakest sections, and one action.
- "Why did you miss it?" chips (Did not know, Misread, Guessed) in plain words.
- Honest "0 of about 25 answers" instead of a fake score.
- Learn grid/list is readable and works offline.

## 7. In my words

- "Now the app opens even when my data is gone. I can answer questions on the bus. This is what I wanted."
- "It says Hindi will come only after teachers check it. Okay, honest. But the buttons could be in Hindi today."
- "I finished the test and Home still tells me to take my first check. Did my answers count?"
- "The red box says 'Not quite' and then 'Correct'. I got confused for a second."
- "Text size Large is there, but I had to look for it, and it is only a little bigger."

## Method notes

- Service worker was ready (`navigator.serviceWorker.ready`), page reloaded once so it controlled the page, then `context.set_offline(True)`.
- Answers in the check were mixed, giving 2 of 12 and 0 of 12 in two runs. This is why the result shows weak sections of 0 of 2.
- Contrast was computed from computed styles for visible text. Settings toggles were measured on the Settings overlay.
