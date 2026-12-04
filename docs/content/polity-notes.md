# Polity content notes

Updated 4 December 2026.

## What changed

- `src/data/polity.json`: 34 new original questions, pol-037 to pol-070. The 36 existing questions are unchanged, except that 16 of them now have a `trap` field. The verified PYQ (pyq-2024-gs1-001) is untouched.
- `src/data/polityMap.json`: every one of the 66 topics now has a `facts` array of 2 to 4 short facts. Ids, names, refs, descriptions, sections and links are unchanged.

## Counts (whole bank, 70 questions)

| Difficulty | Count | Share |
| --- | --- | --- |
| 1 | 17 | 24% |
| 2 | 32 | 46% |
| 3 | 21 | 30% |

| Pattern | Count |
| --- | --- |
| single | 21 |
| statements | 19 |
| how_many | 14 |
| pairs | 8 |
| statement_pair | 8 |

The 34 new questions are 15 at difficulty 2 and 19 at difficulty 3. By pattern they are 12 how_many, 8 statements, 7 pairs and 7 statement_pair, with no new single-fact questions. `single` is still above the 15% target because of the original bank.

Answer positions (A to D): 18, 18, 17, 17.

Questions by section: rd 12, pa 8, fe 7, ue 7, cf 6, ju 6, am 5, lg 5, cb 5, nb 5, el 4. The new questions went first to the sections that had the fewest (Judiciary, Elections, Local government, Constitutional bodies, Union executive).

Map topics that still have no question: privp, jr, a21, pesa, cm, fedf, adm, isr, feat, pil, and the five Governance topics (tra, egov, civ, ngo, wel).

## Placement decisions

- pol-060 (Governor) uses section `fe` with mapTopic `gov`. The map has a State government section (`sg`) but the bank does not, so State-level questions are placed under Federalism.

## Facts that may change before May 2027

- Delimitation freeze (pol-044, map topic `del`). Article 82 keeps the 1971-based allocation of Lok Sabha seats until the figures of the first Census after 2026 are published. Census 2027 figures are unlikely to be published before Prelims, but recheck in April 2027. Checked against the Constitution of India, Legislative Department edition updated to 1 May 2026.
- RTI terms (pol-064, map topic `rti`). The term and salary of Information Commissioners are set by Central Government rules under the 2019 amendment. The question does not state the term in years, so a change to the rules would not affect the key. Checked December 2026.
- Map facts that mention recent judgments (Sita Soren 2024 on privilege, ADR 2024 on electoral bonds, Mohit Minerals 2022 on the GST Council) reflect the law as of December 2026.

## Uncertain points and how they were handled

- Governor and death-sentence pardons: whether a Governor can pardon a death sentence is not clearly settled, so no question tests it.
- pol-067 says "most" members of the Constituent Assembly were elected indirectly, because representatives of the princely states were not chosen by provincial assemblies.
- pol-040 statement 1 says the President consults the Chief Justice of India and the Governor. That is true but incomplete: for a judge other than the Chief Justice, the Chief Justice of the High Court is also consulted. The statement remains correct as written.
- Existing question pol-016 and its card give the 61st Amendment as 1989. The amending Act is dated 1988 and came into force in March 1989. That question was left as it was. pol-043 refers to the amendment only by number.
- Four existing cards (pol-003, 009, 012 and 024) are 25 to 27 words long, just over the 25-word guideline. They were left as they were, because the task allowed only `trap` changes to existing questions.

## Verification

Every Article cited in the new questions was checked against the official text: Articles 54, 67, 71, 72, 74, 75, 77, 78, 82, 100, 112, 124, 129, 131, 137, 142, 143, 165, 169, 202, 217, 220, 222, 231, 243B, 243E, 243F, 243I, 243K, 243M, 243Q, 243S, 243ZD, 249, 250, 252, 253, 268, 270, 275, 282, 292, 293, 316, 317, 319, 324, 338, 338A, 338B, 340, 350A, 350B, 359 and 368, and paragraph 2 of the Tenth Schedule. Statutes and judgments were checked from standard references, and the RTI amendment against the sources below.

## Build status

`npm test` passes (66 tests). `npm run build` fails with 36 TypeScript errors in `src/screens/Core.tsx`, `src/screens/MapScreen.tsx` and related code. The original data files produce the same 36 errors, so they come from code being changed elsewhere, not from these data files.

## Sources

- [The Constitution of India, Legislative Department, edition updated to 1 May 2026](https://legislative.gov.in/static/uploads/2025/07/c9fe9c9b6840524844316f74bb1c556c.pdf)
- [The Constitution of India, India Code](https://indiacode.nic.in/bitstream/123456789/19632/1/the_constitution_of_india.pdf)
- [PRS, Right to Information (Amendment) Bill, 2019](https://prsindia.org/billtrack/the-right-to-information-amendment-bill-2019)
- [Central Information Commission, terms and conditions of service](https://www.cic.gov.in/terms-and-conditions-of-service-of-chief-information-commissioner)
- NCERT Class XI, Indian Constitution at Work, Chapter 1 (Constituent Assembly and historical background)
- Representation of the People Acts, 1950 and 1951; Judges (Inquiry) Act, 1968; Protection of Human Rights Act, 1993; Central Vigilance Commission Act, 2003; National Commission for Women Act, 1990
- Judgments: Minerva Mills (1980), Kehar Singh (1989), Epuru Sudhakar (2006), B.P. Singhal (2010), PUCL (2013), Lily Thomas (2013), Janhit Abhiyan (2022), ADR v Union of India (2024)
