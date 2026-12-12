# Regelsett, historikkforbehold, egenkontroll og omfangsnotat

## 2026-12-12 — Stian Lundberg

### Oppgave
Rette det som mangler i SCRUM-24 og SCRUM-55, oppdatere egenkontrollen mot
sensorveiledningen og skrive et beslutningsnotat for to åpne omfangsvalg.

### Plan
- Gren `scrum-24-55-regelsett-og-historikk` fra `origin/main`.
  - Regelradene får `rule_set` og `category`, med kategoriene fra
    [demoscenarioet](../../docs/demoscenario-fravaer.md#fem-vedtatte-scenarioregler).
  - Konsekvensvisningen viser regelsettets navn og kategori per regel.
  - Historikkvisningen får et forbehold om at tidligere mønstre ikke beviser
    gjennomførbarhet.
- Gren `docs-egenkontroll-og-omfangsnotat` fra `origin/main`. Den får en
  oppdatering 12.12 av egenkontrollen og et nytt beslutningsnotat.

### Resultat
- `4ab25e1` på `scrum-24-55-regelsett-og-historikk`.
  - Tre nye tester: én i backend, én komponenttest og én e2e-test mot ekte backend.
  - `npm run sjekk`: 10 av 10 steg OK (pytest 101, vitest 27, Playwright 14).
- `681b215` på `docs-egenkontroll-og-omfangsnotat`.
  - [Egenkontrollen](../../docs/sensor-egenkontroll.md#oppdatering-12122026)
    har fått en oppdatering for 12.12.
  - [Beslutningsnotatet](../../docs/beslutningsnotat-omfang-2026-12-12.md)
    beskriver alternativene for SCRUM-61 og turnusforslaget.
  - README lenker til begge.
- Ingen av grenene er pushet.
- Det åpne punktet om turnusforslaget i forrige logg er rettet. Det står ikke
  i strid med ordlyden i PRD §6, men PRD-en beskriver det ikke.

### Åpne punkter
- Begge grenene venter på gjennomgang før de kan pushes og få hver sin PR.
  SCRUM-24 og SCRUM-55 kan settes til Done først etter merge og kontroll.
- Navnet på regelsettet («Scenarioregelsett R1–R5 · demoscenario fravær») er
  satt av Claude Code og er ikke bekreftet av gruppen.
- Omfangsvalgene i beslutningsnotatet er ikke tatt.
