# Testsporbarhet, Jira-opprydding og ryddig rotmappe

## 2026-12-13 — Stian Lundberg

### Oppgave
Fullføre SCRUM-43, rydde Jira-tavla og rydde rotmappen før leveringen.

### Plan
- SCRUM-43: Samle kontrollbevis per suksessmål og Må-tilfelle, og legge til
  en test for F7.
- Stian bestemte 13.12 at de valgfrie sakene SCRUM-45, 50 og 54 skal lukkes
  som utenfor omfang. SCRUM-1–4 skal lukkes, fordi Odin ifølge Stian har
  godtatt at de fjernes. Malen i rotmappen skal fjernes og `.gitignore` rettes.

### Resultat
- [PR #20](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/20) er
  merget som `8ce2bf0`. Den legger til
  [testsporbarheten](../../docs/testsporbarhet.md) og en F7-test.
  `npm run sjekk` ga 10/10 OK.
- [PR #21](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/21) er
  merget som `b000135`. Den fjerner `product-brief-template.md` og retter
  overskriften i `.gitignore`.
- Begge PR-ene er merget uten gjennomgang, med grønn CI.
- Jira:
  - SCRUM-43 er satt til Done med kontrollkommentar.
  - SCRUM-45, 50 og 54 er lukket som utenfor omfang.
  - SCRUM-1–4 er lukket med kommentar. Verktøyet kan ikke slette saker.

### Åpne punkter
- SCRUM-1–4 må slettes manuelt av en prosjektadministrator.
- SCRUM-39, 41 og 59 venter på at Odin bekrefter KI-modellen og på en stikkprøve med ekte API-nøkkel.
- SCRUM-48: En person utenfor prosjektet må installere og kjøre appen. SCRUM-49 står fortsatt i To Do.
- PR #14 og #15 står åpne.
