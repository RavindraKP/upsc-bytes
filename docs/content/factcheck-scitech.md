# Fact-check: scitech

Checked 4 December 2026. Scope: all 30 questions (sci-001 to sci-030) in `src/data/scitech.json` and all 38 topics in `src/data/scitechMap.json`.

## Changes

1. `sci-019`, option 2 explanation: changed "such as Prithvi and Pralay" to "such as the Prithvi". The answer is unchanged. Pralay is officially a quasi-ballistic missile that manoeuvres in flight, so it is a weak example under a stem about unpowered arc-shaped flight. Prithvi with a conventional warhead is confirmed on the DRDO page: https://drdo.gov.in/prithvi-missile-warheads-army-version
2. `scitechMap.json`, topic `elec`: changed "AC at 220 V and 50 Hz" to "about 230 V (NCERT gives 220 V) and 50 Hz". India's nominal standard supply is 230 V. NCERT says 220 V, so both are stated. No question depends on it.

No answer index was changed and no question was removed. The integrity test passes (29 tests).

## Checked against sources

- PFBR: first criticality 6 April 2026, 500 MWe, liquid sodium coolant (sci-022, `nprog`): https://dae.gov.in/prototype-fast-breeder-reactor-at-kalpakkam-tamil-nadu-attains-first-criticality
- NavIC: 1,500 km beyond India, 3 GEO plus 4 inclined GSO satellites, SPS and RS (sci-014): https://www.isro.gov.in/ISRO_EN/SatelliteNavigationServices.html. The NVS-01 atomic clock claim was not reopened but the author's ISRO source supports it.
- All other questions were reasoned through against NCERT-level science: vitamins, blood, photosynthesis, zoonoses, vaccines, PSLV stages, mission facts (Chandrayaan-3 on LVM3-M4, MOM on PSLV-C25, NISAR with NASA), PHWR and thorium, quantum, blockchain, ISS gravity, acid rain, bleaching powder, Plaster of Paris and graphene. Each stem has one correct option and the answer index matches it.

## Could not verify directly

- India's 2022 genome-editing exemption limited to SDN-1 and SDN-2 (sci-016): not reopened. It matches the author's cited DBT and Business Standard sources and standard knowledge.
- NVS-01 indigenous clock, SpaDeX January 2025 docking, NISAR launch date, ITER membership: from standard knowledge and the author's notes.
- NCERT chapter wording was not opened (acid rain 5.6, toothpaste basic, CaOCl2). These match standard NCERT Class X content.
- sci-003 statement 3 ignores Rh type, which is the usual convention for ABO questions.
- Items that may change before May 2027: NavIC satellites in service, Gaganyaan status, LVM3 being the heavy-lift vehicle until NGLV flies.

## Confidence

High.
