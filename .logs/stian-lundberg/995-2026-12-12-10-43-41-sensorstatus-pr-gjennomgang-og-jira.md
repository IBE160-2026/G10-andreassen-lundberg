# Sensorstatus, PR-gjennomgang og Jira-avstemming

## 2026-12-12 — Stian Lundberg

### Oppgave
Kjøre alle kontroller, vurdere status mot sensorveiledningen og gjennomføre
de prioriterte punktene før leveringen (omtrent 15.12).

### Plan
- `npm run sjekk` på `main` og status mot de sju kriteriene i
  [egenkontrollen](../../docs/sensor-egenkontroll.md).
- Gjennomgå og merge PR #12 og #13, med løsning av README-konflikten mellom dem.
- Merke `technology.md` som ekstern referanse og lage en disposisjon for
  refleksjonsrapporten i egne PR-er.
- Kontrollere akseptansekriteriene i sakene som sto i In Review, mot `main`.

### Resultat
- `npm run sjekk` på `3e3ac6a`: 10/10 OK (pytest 100, vitest 26, Playwright 13).
  Playwright ga også 13/13 i Firefox (lokal kjøring).
- PR #12 og #13 er godkjent med KI-assistert gjennomgang fra Stians konto og
  merget (`3aef5f4`, `9aa856a`). README-konflikten ble løst i `1702e55`.
- PR #14 (`technology.md` som ekstern referanse) og PR #15 (disposisjon for
  refleksjonsrapporten) er opprettet med Odin som reviewer.
- Jira: SCRUM-20, 28, 37, 42 og 57 er satt til Done med kontrollkommentar.
  SCRUM-24, 41, 43, 55 og 59 har fått kommentar om hva som mangler.
  Avviket i FR-11 er registrert som SCRUM-61 og lenket til SCRUM-43.

### Åpne punkter
- SCRUM-24 og SCRUM-55: små kodeendringer gjenstår (navn og kategori på regelsettet, og teksten om at historikk ikke beviser gjennomførbarhet).
- SCRUM-61: velg mellom avbruddsgren og omfangsendring for FR-11.
- PR #14 og #15 venter på gjennomgang.
- Turnusforslaget på `main` er ikke beskrevet i PRD-en. Gruppen må velge mellom å dokumentere det og å ta det ut. Rettet samme dag: ett ukeutkast bryter ikke ordlyden i PRD §6, se [beslutningsnotatet](../../docs/beslutningsnotat-omfang-2026-12-12.md).
