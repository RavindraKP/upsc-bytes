# Art and Culture question bank: notes

Files: `src/data/culture.json` (30 questions, ids cul-001 to cul-030) and `src/data/cultureMap.json` (38 topics, 50 links, 7 sections).

## Counts

By difficulty: 1 (easy) 7, 2 (medium) 15, 3 (hard) 8.

By pattern: how_many 9, statements 7, pairs 5, single 5, statement_pair 4.

By section: Architecture and sculpture 8, Performing arts 6, Religion and philosophy 5, Painting and crafts 4, UNESCO heritage 4, Literature and scripts 2, Festivals and institutions 1.

Answer positions: A 8, B 7, C 8, D 7.

Validation passed: both files parse, every question has 4 options, a valid answer index, exactly one option marked "Correct.", a valid section and mapTopic, a unique id and no `year` or `paper` field. Section weights sum to 1 and every link points to an existing topic.

## Facts that may change before May 2027

| Fact | Used in | Source checked | Date checked |
|---|---|---|---|
| India's World Heritage properties and years of inscription (Ramappa 2021, Santiniketan and Hoysalas 2023, Moidams 2024, Maratha Military Landscapes 2025) | cul-027, cul-030, map `whs` | UNESCO World Heritage Centre, States Parties: India | 3 Dec 2026 |
| Khangchendzonga as India's mixed property | cul-029, map `whn` | UNESCO, list entry 1513, and States Parties page (1 mixed property) | 3 Dec 2026 |
| Modhera Sun Temple and Lothal only on the Tentative List | cul-027 explanation, map `whs` | UNESCO States Parties: India | 3 Dec 2026 |
| Indian elements on the UNESCO ICH Representative List (Garba 2023, Deepavali 2025; Hornbill and Bihu not inscribed) | cul-028, map `ich` | UNESCO ICH, India: elements on the lists | 3 Dec 2026 |
| Maratha Military Landscapes: twelve forts, one (Gingee) in Tamil Nadu | cul-030 | UN in India release on the inscription, July 2025 (UNESCO list page did not load) | 3 Dec 2026 |

The World Heritage Committee meets each July. Recheck cul-027, cul-028 and cul-029 after the July 2027 session only if the bank is still in use; nothing should change before Prelims on 23 May 2027 unless an ICH inscription is announced at the December 2026 ICH Committee session, which would only matter for cul-028 if Bihu or the Hornbill Festival were inscribed.

The UNESCO page lists 45 Indian properties as of this check, including the Ancient Buddhist Site of Sarnath inscribed in 2026. No question uses the total count or the Sarnath inscription, because both are recent or likely to change.

## Points I was less sure about

1. cul-017: the jaltarang as a ghana (struck) instrument follows the CCRT classification. Some writers loosely call it a water instrument. The question's key depends on this; a reviewer should confirm against CCRT material.
2. cul-016: Dikshitar's stay in Varanasi and his mostly Sanskrit compositions are well established, but the source line cites CCRT and Sangeet Natak Akademi generally rather than a specific page.
3. cul-013 card: Sattriya's recognition as classical in 2000 is widely cited; the map avoids stating a fixed count of classical dances because the Sangeet Natak Akademi list (eight) and some Ministry of Culture pages (which add Chhau) differ.
4. cul-007: I avoided the "first true arch" (Balban's tomb) and "first true dome" (Alai Darwaza) claims because sources phrase them differently.
5. cul-030: the UNESCO property page for the Maratha Military Landscapes could not be loaded; the Tamil Nadu component (Gingee) is confirmed by the UN in India release.
6. I dropped an earlier draft claim that all three Carnatic Trinity composers were born in Tiruvarur, because sources disagree on Tyagaraja's birthplace.

## Sources

- [UNESCO World Heritage Centre, States Parties: India](https://whc.unesco.org/en/statesparties/in)
- [UNESCO, Khangchendzonga National Park](https://whc.unesco.org/en/list/1513)
- [UNESCO, Ajanta Caves](https://whc.unesco.org/en/list/242)
- [UNESCO Intangible Cultural Heritage, India: elements on the lists](https://ich.unesco.org/en/state/india-IN?info=elements-on-the-lists)
- [UN in India, Maratha Military Landscapes of India inscribed on World Heritage List](https://india.un.org/en/node/297920)
- NCERT Class XI, An Introduction to Indian Art Part I; NCERT Class XII, An Introduction to Indian Art Part II; NCERT Class XII, Themes in Indian History Parts I and II (standard textbook knowledge, not fetched in this session)
- CCRT and Sangeet Natak Akademi material on music, dance, theatre and puppetry (standard references, not fetched in this session)
