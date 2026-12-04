# Environment: authoring notes

Files: `src/data/environment.json` (32 questions, ids env-001 to env-032) and `src/data/environmentMap.json` (8 sections, 43 topics, 50 links). Validated with a Python check (structure, ids, answer indices, sections, map topics, no `year`/`paper`, weights sum to 1, links valid, cards under 25 words) and with the repo's `npm test` (66 tests pass, including the data integrity test).

## Counts

By difficulty: 1 (easy) 8, 2 (medium) 14, 3 (hard) 10.

By pattern: how_many 9, statements 9, pairs 5, statement_pair 5, single 4.

Answer positions: 8 each at A, B, C and D.

By section (weight in brackets): Ecology and ecosystems 4 (0.12), Biodiversity and conservation 4 (0.14), Species of India and IUCN 6 (0.16), Protected areas and wetlands 4 (0.14), Environmental laws 3 (0.12), Environmental institutions 2 (0.04), Climate change and international conventions 6 (0.18), Pollution 3 (0.10).

## Facts that may change before May 2027

| Fact | Where used | Checked against | Date |
|---|---|---|---|
| IUCN status: Great Indian Bustard CR, Ganges river dolphin EN, snow leopard VU, one-horned rhino VU, olive ridley VU, white-rumped vulture CR | env-009, env-012, env-014, map `iucnsp` | IUCN Red List assessments as last known; not re-opened this session (see doubts) | Dec 2026 |
| Wild Life Act schedules after the 2022 amendment (six cut to four; vermin schedule removed; CITES schedule added; in force 1 April 2023) | env-019, map `wpa` | PRS bill summary and bill track page; Bar & Bench report on commencement | Dec 2026 |
| Not every Indian biosphere reserve is on UNESCO's network (Kachchh cited as an example) | env-008 | MoEFCC and UNESCO network lists, from established knowledge | Dec 2026 |
| India's updated NDC (2022) figures | map `indiacc` only, not in any question | PIB 2022 release, from established knowledge. India may submit a new NDC for 2035; if it does, change this fact to say "2022 NDC" or update it | Dec 2026 |
| India's Kigali HFC freeze year 2028 | env-024 card, map `ozone` | UNEP Ozone Secretariat / PIB August 2021 | Dec 2026 |

Things I avoided on purpose because they change often: counts of Ramsar sites, tiger reserves, biosphere reserves and protected areas; current office-holders; whether Keoladeo and Loktak are still on the Montreux Record (env-017 uses only Chilika's 1993 to 2002 history, which is fixed).

## Doubts and limits

1. Verification was weaker than the brief asks. Web search returned page titles but not page text. Mid-session, web fetch was stopped first by the coordinator's request to limit permission prompts and then by a usage limit. I fetched two PRS pages (the WPA 2022 bill track and bill summary). The other facts rest on established knowledge from the standard sources named in each `source` field. Before release, a person should check these against the primary pages: the IUCN statuses in env-009, env-012 and env-014; Kachchh not being on UNESCO's network (env-008); and the NGT Schedule I list (env-020).
2. Wild Life Act schedule numbering. PRS confirms four schedules: two for animals, one for plants and one for CITES specimens. It does not give their numbers. I believe Schedule III is plants and Schedule IV is CITES specimens, but I kept that numbering out of the questions and cards, so nothing depends on it.
3. env-003 and the `water` and `biomag` map topics cite NCERT chapters ('Mineral Nutrition', 'Environmental Issues') that were dropped in the 2023 rationalised syllabus. The citations say "2006 edition". The facts are still correct and still tested.
4. env-017 (Chilika) depends on Chilika being "the largest brackish water lagoon in Asia". That is the official description used by the Chilika Development Authority, but some sources word it differently. The key, option B (both statements correct; II does not explain I), stands either way, unless an examiner disputes Statement-II.
5. env-020 lists five Acts. The Water Cess Act, 1977, which appears in NGT Schedule I, was repealed in 2017. It appears only in an explanation, not as a counted item, so the key does not change.

## Sources

- [PRS: The Wild Life (Protection) Amendment Bill, 2021 (bill track)](https://prsindia.org/billtrack/the-wild-life-protection-amendment-bill-2021)
- [PRS: Bill summary, Wild Life (Protection) Amendment Bill](https://prsindia.org/billtrack/prs-products/prs-bill-summary-3903)
- [Bar & Bench: Wild Life (Protection) Amendment Act, 2022 to come into force from April 1, 2023](https://www.barandbench.com/news/wild-life-protection-amendment-act-2022-to-come-into-force-from-april-1-2023)
- [India Code: Wild Life (Protection) Act, 1972](https://www.indiacode.nic.in/bitstream/123456789/1726/1/aA1972-53.pdf)
- [India Code: National Green Tribunal Act, 2010](https://www.indiacode.nic.in/bitstream/123456789/2025/1/A201019.pdf)
- [CPCB: Air quality and National AQI](https://cpcb.nic.in/pollution-assessment-2/)
- [BirdLife International: Great Indian Bustard factsheet](https://datazone.birdlife.org/species/factsheet/great-indian-bustard-ardeotis-nigriceps)
- [IUCN Red List](https://www.iucnredlist.org)
- [Ramsar Convention Secretariat](https://www.ramsar.org)
- [CITES](https://cites.org)
- [Convention on Biological Diversity](https://www.cbd.int)
- [UNFCCC: Paris Agreement](https://unfccc.int)
- [UNEP Ozone Secretariat](https://ozone.unep.org)
- [UNCCD](https://www.unccd.int)
- [UNESCO Man and the Biosphere Programme](https://www.unesco.org/en/mab)
- NCERT Class XII Biology, chapters 'Ecosystem', 'Organisms and Populations', 'Biodiversity and Conservation'; NCERT Class XI Biology (2006 edition) 'Mineral Nutrition'; NCERT Class XII Biology (2006 edition) 'Environmental Issues'
