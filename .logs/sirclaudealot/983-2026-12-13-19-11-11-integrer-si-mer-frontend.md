# Integrert «Si mer» og frontend-oppsett

## 2026-12-13 kl. 19:11 — SirClaudealot

### Oppgave

Integrer ukeplan- og fraværsforklaringen i leveringsgrunnlaget. Gjør en
lokal frontend-arbeidsmappe klar og kontroller sensorens oppstart uten nøkkel.

### Plan

- Ta utgangspunkt i `origin/main` og integrer «Si mer» i de eksisterende
  frontendvisningene.
- Behold «Forklar forskjellen» med den eksisterende Anthropic-adapteren
  og dokumenter oppsettet for den valgfrie Chat Completions-modellen.
- Prøv oppstarten fra en ren klone, og kjør den komplette kontrollen der.

### Resultat

Arbeidsgrenen `integrer-si-mer-frontend` ble opprettet fra `8df0178`. «Si mer»
og modelladapteren ligger i `521f4b9`. Underveis ble UX-endringene fra
`origin/main` (`0d66ec9`) flettet inn i `c77a192`. Justeringene som gjør
Playwright-kontrollene kjørbare med de lokale npm-skriptene ligger i
`16ab109` og `e3b5c2b`. [README](../../README.md) viser oppstart og
demoflyt. Se også [modelloppsettet](../../docs/modelltilkobling.md) og
[API-dokumentasjonen](../../docs/api-demoflyt.md).

En ren klone startet med Node 24 og `npm run demo` uten modellinnstillinger.
Chromium viste ukeplan, direkte erstatter og udekket vakt ved 390 px.
Etter flettingen besto alle ti steg i `npm run sjekk`, inkludert 101 backendtester,
28 frontendtester og 15 nettlesertester. Lokal Gemma 3 12B ga validerte
modellsvar i alle tre demoscenariene. Utviklingsserverne er kontrollert
med Vite på port 5184 og API på port 18184.

### Åpne punkter

Fysisk mobiltest og prosjektets modellavklaringer følges i de eksisterende
punktene i [issues.md](issues.md).
