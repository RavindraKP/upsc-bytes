# Content authoring brief for subject agents

You are writing original practice content for UPSC Bytes, an app for UPSC Civil Services Prelims (General Studies Paper I) aspirants. Quality and accuracy matter more than volume: one wrong answer key destroys student trust.

## Hard rules
1. Every question is ORIGINAL, written in our own words. Never present anything as a UPSC past question: do not add `year` or `paper` fields. Do not copy text from coaching material, test series, websites or books; paraphrase facts in fresh words.
2. Do not use any file in /mnt/user-data/uploads. Do not use any coaching institute's internal data.
3. Every fact must be correct. Verify anything you are not certain of with web search against an authoritative source (NCERT textbooks, the Constitution of India, Acts on indiacode.nic.in, PIB, RBI, ministry websites, ISRO, IUCN, UNESCO, Survey of India and similar). Facts that can change (schemes, amendments, office-holders, recent dates, rankings, numbers) must be checked against a current source; avoid them if they are likely to change before May 2027. Avoid current-affairs questions about events after mid-2026.
4. Exactly one correct option. Distractors must be plausible and unambiguous wrong.
5. Plain, precise English in the UPSC style. No emoji.

## Question format (JSON object)
Read /home/claude/upsc-bytes/src/data/polity.json and match its structure exactly. Each question:
- `id`: subject prefix plus three digits, for example `geo-001`.
- `section`: a section id from your bank's `sections`.
- `topic`: a short human-readable topic name.
- `pattern`: one of `single`, `statements`, `how_many`, `pairs`, `statement_pair`.
- `difficulty`: 1 (easy, NCERT recall), 2 (medium, UPSC-typical), 3 (hard, UPSC at its toughest). Aim for about 25% 1, 45% 2, 30% 3.
- `stem`: the question. For `statements` and `how_many`, put numbered statements in the stem with line breaks (`\n`) as polity.json does. For `statement_pair`, use the UPSC Statement-I / Statement-II format with the standard four options.
- `options`: exactly 4, each `{ "text": ..., "why": ... }`. `why` explains why that option is right or wrong; the correct one starts with "Correct."
- `answer`: index 0 to 3. Spread correct answers across positions roughly evenly.
- `card`: one key-fact line a student should remember (under 25 words).
- `source`: a specific authoritative source, for example "NCERT Class XI, Fundamentals of Physical Geography, Ch. 3" or "Article 280, Constitution of India" or "RBI, Monetary Policy Framework".
- `mapTopic`: the id of a topic in your syllabus map.
- `trap` (optional but encouraged): one of `extreme_word` (only, always, never, all), `partially_true`, `similar_names`, `chronology`, `scope_swap` (central vs state, constitutional vs statutory), `negation` (NOT, incorrect), `number_detail`. Use it when the question tests that trap.

Pattern mix to aim for, matching recent UPSC papers: about 30% `how_many`, 25% `statements`, 15% `pairs`, 15% `statement_pair`, 15% `single`.

## Bank file
`src/data/<subject>.json` with: `subject`, `subjectName`, `sections` (each `{id, name, weight}`, weights summing to 1, reflecting the share of that section in recent Prelims papers for this subject), `patterns` (copy the 5 from polity.json), `questions`.

## Syllabus map file
`src/data/<subject>Map.json` with the structure of src/data/polityMap.json: `sections` ({id, name}), `topics` (each {id, section, name, ref, desc, facts}), and `links` (pairs of topic ids that are conceptually related, 1 to 2 per topic on average). `ref` names the standard reference (NCERT chapter or primary source). `desc` is one plain sentence on what the topic covers and why it matters for Prelims. `facts` is an array of 2 to 4 short key facts in our own words. Cover the full Prelims syllabus for the subject in 25 to 45 topics. Topic ids are short lowercase strings, unique within the file. Every question's `mapTopic` must exist here.

## Before you finish
1. Validate with a Python script: both files parse; every question has 4 options, a valid answer index, a valid section and mapTopic, a unique id, no `year` or `paper` field; section weights sum to 1; every link refers to existing topics.
2. Re-read every question once as a sceptical examiner: is the key unambiguous and correct? Fix anything doubtful or drop the question.
3. Write `docs/content/<subject>-notes.md`: count by difficulty and pattern, the facts that may change before May 2027 (with the source checked and date), anything you were unsure about, and your sources as [Title](URL).

Do not run git. Do not edit any file other than your own subject files and notes.
