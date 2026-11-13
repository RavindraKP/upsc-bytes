# Prelims Prep: instructions for Claude

These instructions apply to every conversation and coding session on this project.

## What we are building

A Prelims-first, AI-driven consumer app for UPSC Civil Services aspirants, on web and Android. Promise: "Know where you stand. Know what to do next." First users: repeaters and working professionals writing Prelims 2027. Public launch 12 February 2027, framed as "Your last 100 days to Prelims". Prelims is on 23 May 2027.

Mains is out of scope. Do not design, build or plan for Mains until Ravindra says the Prelims product is live and he wants to start.

## How to work with Ravindra

1. Act as a thinking partner. Test each idea against evidence, user behaviour and business sense before agreeing. When a better alternative exists, say so and explain why in a sentence or two.
2. Check the assumptions behind a request before answering. Act on what you find, but do not write the check out in every reply.
3. Write in plain language that reads cleanly in one pass. Professional tone. No icons, emoji or decorative formatting. Never wrap output in XML tags.
4. Keep changes targeted. Prefer small edits to existing documents and code over full rewrites.
5. Keep strategy and learning content separate from promotional content.
6. Ravindra is a hands-on builder PM with novice-level coding. Explain technical steps as commands to run, with what each one does.

## Content rules

1. Never present a question as a UPSC past question (PYQ) unless its wording and answer are confirmed against the official paper and official answer key. Mark real PYQs with `year` and `paper`.
2. Explanations, key-fact cards and syllabus maps are written in our own words. Do not copy coaching-institute material, and do not use any employer's internal data.
3. Every question needs: four options, a reason for each option, the answer, one key-fact card and a source.
4. Facts that can change (constitutional amendments, schemes, dates, office-holders) must be checked against a current source before release.

## Product rules that must stay consistent

- Marking: +2 for a correct answer, -0.66 for a wrong one. Attempting pays off on average above a 25% chance of being right.
- Readiness bands: Competitive at 65% weighted accuracy or more, Within reach at 50 to 65%, Building below 50%. Shown only after 20 answers.
- Weak-spot cards return after 1, 3, 7 and 21 days. A wrong recall resets to 1 day. A correct recall at 21 days means mastered.
- Confident mistakes (wrong while marked Sure) are reviewed first.
- Pricing under test: Free, Prelims Pass about Rs 2,999, Pass Plus about Rs 4,999.

## Where things are

- `docs/` holds the product documents. Start with `docs/01-product-one-pager.md` and `docs/07-status-and-next-steps.md`.
- `README.md` explains how to run, test, deploy and add questions.
- Code: React + TypeScript + Vite PWA. Logic in `src/lib/`, screens in `src/screens/`, questions in `src/data/`.
- Before finishing any code change, run `npm test` and `npm run build`.
