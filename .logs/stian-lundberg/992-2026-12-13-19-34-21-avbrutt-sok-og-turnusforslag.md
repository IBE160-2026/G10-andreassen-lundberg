# Avbrutt søk (SCRUM-61) og turnusforslaget

## 2026-12-13 — Stian Lundberg

### Oppgave
Merge PR #16 og #17, bygge avbruddet i FR-11 (SCRUM-61) og avklare
turnusforslaget mot PRD-en.

### Plan
- Merge PR #16 og #17 og kjøre `npm run sjekk` på `main`.
- Gren `scrum-61-avbrutt-sok`: kombinasjonsgrense i `evaluate` med status
  `avbrutt`, tester, og oppdatering av FR-11.
- Turnusforslaget: Stian valgte alternativ A i
  [beslutningsnotatet](../../docs/beslutningsnotat-omfang-2026-12-12.md),
  som er å beskrive det i PRD §7.2.

### Resultat
- PR #16 og #17 er merget (`f5e1c53`, `9d3ad5c`) uten gjennomgang. Etter
  sammenslåingen ga `npm run sjekk` 10 av 10 OK.
- [PR #19](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/19) er
  merget som `62387f4` uten gjennomgang, med grønn CI.
  - `848b6d7`: Søket stopper etter høyst 2000 kombinasjoner og gir status
    `avbrutt`. Det største datasettet bruker 113. To backendtester og én
    komponenttest er lagt til.
  - `e76749f`: Turnusforslaget er beskrevet som et demotillegg i PRD §7.2.
    README og beslutningsnotatet viser begge valgene.
- SCRUM-61 er kommentert med commit-ID og satt til Done.

### Åpne punkter
- PR #16, #17 og #19 har ingen registrert gjennomgang.
- SCRUM-24 og SCRUM-55 kan kontrolleres mot `main` og settes til Done.
