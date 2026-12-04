# Science and Technology: authoring notes

Files: `src/data/scitech.json` (30 questions, ids sci-001 to sci-030) and `src/data/scitechMap.json` (8 sections, 38 topics, 44 links). Written 3 to 4 December 2026. All questions are original. None is marked as a past paper question.

## Counts

| Difficulty | Count |
|---|---|
| 1 (NCERT recall) | 7 |
| 2 (UPSC-typical) | 15 |
| 3 (hard) | 8 |

| Pattern | Count |
|---|---|
| how_many | 9 |
| statements | 8 |
| statement_pair | 5 |
| pairs | 4 |
| single | 4 |

Answer positions: A 7, B 8, C 8, D 7.

| Section | Weight | Questions |
|---|---|---|
| bio: Basic biology and nutrition | 0.18 | 5 |
| dis: Diseases, vaccines and public health | 0.12 | 4 |
| bt: Biotechnology and genetics | 0.15 | 4 |
| sp: Space technology | 0.15 | 5 |
| def: Defence technology | 0.07 | 2 |
| nuc: Nuclear and energy technology | 0.08 | 2 |
| ict: IT, computing and AI | 0.15 | 4 |
| phy: Everyday physics, chemistry and new materials | 0.10 | 4 |

The section weights are my estimate of recent Prelims papers. They have not been measured against an actual count of papers.

## Facts that may change before May 2027 (checked December 2026)

- NavIC (sci-014): coverage of about 1,500 km beyond India, SPS and RS services, a design of 3 GEO plus 4 inclined GSO satellites, and NVS-01 (May 2023) carrying an indigenous atomic clock. Checked against ISRO's Satellite Navigation Services and NVS-02 pages. The question tests the system's design. How many satellites are actually working changes over time: some clocks have failed, and NVS-02 did not reach its planned orbit in 2025. The question does not depend on those numbers.
- India's exemption for genome-edited plants (sci-016): the March 2022 Environment Ministry order and the 2022 DBT SOPs cover SDN-1 and SDN-2 only. Checked against news reports of the order and DBT's SOP document. This would change only if the rules are revised.
- PFBR (sci-022 and map topic `nprog`): it uses liquid sodium coolant and reached first criticality on 6 April 2026. Checked against a Department of Atomic Energy press release.
- LVM3 described as ISRO's "heavy-lift" vehicle (sci-011). This stays true until NGLV flies.
- Map facts that may need updating: SpaDeX docking (January 2025), NISAR launch (30 July 2025), India as one of the seven ITER members, and Gaganyaan status. The Gaganyaan topic is described in general terms only, and no question is based on it.

## Points I was unsure about

- sci-014 has the answer "All four". That is a valid UPSC answer, but a reviewer may prefer to swap in one false statement.
- sci-007, statement 2 (mRNA vaccines do not alter DNA): based on US CDC and WHO explainers, not NCERT.
- sci-008: Nipah can also spread between people. It is still classed as zoonotic because it reaches humans from bats and pigs, and the stem asks about animal-to-human spread.
- sci-019, statement 4: the example of conventional ballistic missiles (Prithvi, Pralay) comes from general DRDO knowledge. I did not check it against a DRDO page.
- I did not open the NCERT chapters themselves. Sources are cited by chapter title, not number, because the 2023 rationalised books renumbered chapters. The acid rain threshold of 5.6, toothpaste being basic, bleaching powder (CaOCl2) and Plaster of Paris (hemihydrate) all come from NCERT Class X 'Acids, Bases and Salts'.
- The map topics `ncd` and `defs` have no questions yet.
- `npm test` passes (62 tests). `npm run build` currently fails with TypeScript errors in `src/App.tsx`, `src/screens.tsx` and `src/screens/*`, such as a missing `lib/analytics` and `Bank` vs `Subject` types. These come from app code that is being changed elsewhere, not from these data files.

## Sources

- [ISRO, Chandrayaan-3](https://www.isro.gov.in/ISRO_EN/Chandrayaan3.html)
- [ISRO, National Space Day 2024](https://www.isro.gov.in/NSPD2024/)
- [ISRO, GSLV-F16 / NISAR](https://www.isro.gov.in/ISRO_EN/Mission_GSLVF16_NISAR.html)
- [ISRO, Satellite Navigation Services (NavIC)](https://www.isro.gov.in/ISRO_EN/SatelliteNavigationServices.html)
- [ISRO, NVS-02: Advancing India's Regional Navigation Capabilities](https://www.isro.gov.in/ISRO_EN/NVS-02_Advancing_Navigation_Capabilities.html)
- [ISRO, PSLV-C58 / XPoSat](https://www.isro.gov.in/PSLV_C58_XPoSat_Mission.html)
- [ISRO, PSLV](https://www.isro.gov.in/ISRO_EN/PSLV_CON.html)
- [ISRO, LVM3](https://www.isro.gov.in/ISRO_EN/GSLVmk3_CON.html)
- [ISRO, PSLV-C25 / Mars Orbiter Mission](https://www.isro.gov.in/PSLV_C25.html)
- [ISRO, Aditya-L1 halo orbit insertion](https://www.isro.gov.in/ISRO_EN/halo-orbit-insertion-adtya-l1.html)
- [DAE, PFBR attains first criticality](https://dae.gov.in/prototype-fast-breeder-reactor-at-kalpakkam-tamil-nadu-attains-first-criticality)
- [DRDO, Astra](https://drdo.gov.in/astra)
- [DBT, SOPs on Genome Edited Plants (2022)](https://dbtindia.gov.in/sites/default/files/SOPs%20on%20Genome%20Edited%20Plants_0.pdf)
- [Business Standard, Centre exempts genome-edited crops from GM rules (30 March 2022)](https://business-standard.com/article/economy-policy/central-govt-exempts-genome-edited-crops-from-stringent-gm-regulations-122033001454_1.html)
- [US CDC, About Kyasanur Forest Disease](https://www.cdc.gov/kyasanur/about/index.html)
- NCERT Class X Science; NCERT Class XI and XII Biology and Physics (chapters as cited in each question)
- Nobel Prize press releases: Physiology or Medicine 2012 (iPSCs), Physics 2010 (graphene)
