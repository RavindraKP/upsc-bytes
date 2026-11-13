# Question content guide

## Sources
1. Past UPSC questions (PYQs): only from the official paper, with the answer from the official UPSC answer key. Set `year` and `paper` so the app shows the PYQ label.
2. Original questions: written by us in UPSC style, checked by a subject reviewer.
3. Never copy explanations or questions from coaching material or any employer's internal data.

## Every question needs
- A section and a map topic code (see `content/topic-ids.csv`).
- A pattern: single, statements, how_many, pairs or statement_pair.
- Difficulty 1 to 3.
- Four options, and a reason for each option written in our own words.
- The answer letter, a one-line key fact for the revision card, and a source.

## Workflow
1. Fill `content/questions-template.csv` in Excel or Google Sheets, one question per row. Put each numbered statement on its own line inside the stem cell.
2. Save as CSV UTF-8.
3. Run `npm run import -- yourfile.csv`. Fix every row it reports.
4. Run `npm run import -- yourfile.csv --write`, then `npm test`.

## Quality checks before release
- The answer matches the official key (for PYQs) or two references (for originals).
- Facts that can change have been checked against a current source.
- The key fact stands on its own without the question.
- The wrong-option reasons explain the trap, not just "incorrect".
