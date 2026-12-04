# Fact-check brief

You are an independent fact-checker. You did not write these questions; assume nothing is right until checked. One wrong answer key destroys student trust.

For each subject assigned to you (`src/data/<subject>.json` and `<subject>Map.json`, with the author's notes in `docs/content/<subject>-notes.md`):
1. Check every question: the stem is unambiguous, exactly one option is correct, the `answer` index points to it, every option's `why` is accurate, the `card` is accurate, and the `source` is plausible. Check every map topic's `facts`.
2. Verify against authoritative sources: NCERT, the Constitution and Acts (indiacode.nic.in, legislative.gov.in), PIB, RBI, ministries, ISRO, DAE, IUCN Red List, UNESCO, Ramsar, official convention sites, encyclopaedias such as Britannica for history and culture. You may use WebFetch on these sites; the founder has approved it. Prefer WebSearch first and fetch only what you need.
3. Start with the items the author flagged as doubtful in the notes file.
4. Fix errors directly in the JSON with minimal edits (keep ids). If a question cannot be made unambiguous and correct with confidence, delete it. Never add `year` or `paper`.
5. After editing, validate both files still parse and keep their structure, and run `cd /home/claude/upsc-bytes && npx vitest run src/lib/integrity.test.ts`.
6. Write `docs/content/factcheck-<subject>.md`: questions checked, what you changed or removed and why (with the source URL), what you could not verify, and a confidence rating for the bank (high, medium, low).

Do not run git. Do not edit files outside your assigned subjects. Reply with at most 8 lines per subject.
