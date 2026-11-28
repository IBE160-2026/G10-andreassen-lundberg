# Sensorklar levering og PRD-oppfølging

## 2026-11-28 kl. 20:46 — Stian Lundberg

### Oppgave
Gå gjennom hva som gjenstår i Jira og repoet, og gjennomføre det som kan gjøres
uten beslutninger fra gruppen eller faglærer.

### Plan
- Kartlegge åpne Jira-saker og repoets tilstand mot sensorveiledningen.
- SCRUM-48: ny klon av `main`, installere og kjøre kun etter README, og måle tiden.
- Følge opp faglærers PRD-tilbakemelding (12.11) med rettelser som bare
  presiserer, og skille ut punktene som krever beslutning.
- Oppdatere egenkontrollen og README og føre memlog.

### Resultat
- Ny klon av `main` (190fc44) er installert og kjørt etter README: `uv sync` og
  `npm install` tok under 20 s med mellomlager. Backend og frontend svarte, og
  `/api` ble videresendt. Fasiten via API ga A02 først med P1 og A03 først med P2.
  Feil input ga 404, 409 og 422, og 70 backend- og 24 frontendtester besto.
  Lint, formatkontroll og bygg besto.
- Commit `da7f421`: README har fått Bash-kommandoer for tester og kontroller, som
  er kjørt og bestått. Egenkontrollen har fått seksjonen «Oppdatering 28.11.2026»
  med installasjonsresultatet og nye funn. Rotloggen `.memlog.md` er oppdatert.
- Commit `5c2091d`: PRD-en har fått nøkkeltilfeller i FR-4, FR-9, FR-13 og FR-24,
  testbare konsekvenser for FR-22 og FR-23, flyttet SM-6 og fire nye begreper.
  `tilbakemelding-prd-oppfolging.md` viser hva som er rettet og hva som krever
  beslutning. PRD-ens memlog er oppdatert.
- Funn: `technology.md`, som faglærer la inn 12.11, beskriver et annet prosjekt.
  Filen er ikke endret.
- Gren: `scrum-48-sensorklar-levering`, ikke pushet. Jira er ikke endret.
- Den lokale kopien av sensorveiledningen (PDF) er lagt i `.git/info/exclude`.

### Åpne punkter
- Kuttlinje i Må, tall for KI-kontrollen og status `draft` for PRD-en krever beslutning (se tilbakemelding-prd-oppfolging.md)
- `technology.md` i arkitekturmappen beskriver et annet prosjekt; avklar med faglærer om den skal merkes eller fjernes
- Tolv saker i In Review mangler registrert gjennomgang, og PR #5 ble merget uten review
- SCRUM-48 kan settes til Done med kommentar og commit-ID når grenen er pushet og merget
