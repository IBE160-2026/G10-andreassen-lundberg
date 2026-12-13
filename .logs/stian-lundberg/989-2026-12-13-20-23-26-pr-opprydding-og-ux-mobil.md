# PR-opprydding og UX-rettelser for mobil

## 2026-12-13 — Stian Lundberg

### Oppgave
Lukke de siste åpne PR-ene og rette de to UX-funnene som sto igjen.

### Plan
- PR #14 skal lukkes uten merge (`technology.md` skal ligge uendret), og PR #15 skal merges.
- Sidepanelet skal komme etter innholdet på mobil, og minste tekst i kalenderen
  skal være 12 px.

### Resultat
- PR #14 er lukket uten merge, og PR #15 er merget som `a39e929`.
- [PR #23](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/23) er
  merget som `2658177` uten gjennomgang. CI var grønn.
  - Sidepanelet står etter innholdet i koden. På PC står det fortsatt til venstre.
  - Minste tekst i kalenderen er 12 px, og navn i vaktkortene er 14 px.
  - En ny e2e-test sjekker rekkefølgen.
  - `npm run sjekk`: 10 av 10 steg OK.
- SCRUM-1–4 er ikke slettet, fordi Jira-verktøyet ikke kan slette saker.

### Åpne punkter
- SCRUM-1–4 må slettes manuelt i Jira.
- SCRUM-48: En person utenfor prosjektet må installere og kjøre appen.
- SCRUM-49 er ikke avklart.
