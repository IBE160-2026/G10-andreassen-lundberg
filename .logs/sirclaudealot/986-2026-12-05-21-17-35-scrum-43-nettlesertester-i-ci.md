# SCRUM-43 nettlesertester i CI

## 2026-12-05 kl. 21:17 — SirClaudealot

### Oppgave

Ta tak i et konkret kontrollpunkt før ferdigstilling av prosjektleveransen.
Utført av Codex på Odins oppdrag om å prioritere det viktigste.

### Plan

- Bruk eksisterende Playwright-scenarier og sett dem inn i CI på en gren fra publisert main.
- Kjør kontrollpakken og den nye CI-kommandoen lokalt.

### Resultat

Commit 81ad4dc94ca15bcbb3222857c9c5ece771051207 legger nettlesertestene inn i
frontendjobben og bevarer Playwright-spor ved feil. Alle ti lokale kontrollsteg
besto. Den strenge Playwright-kommandoen ga 13 av 13 bestått med Node 24 på Windows.
Se [spesifikasjonen](../../_bmad-output/implementation-artifacts/spec-scrum-43-playwright-ci.md).

### Åpne punkter

- Bekreft første GitHub-kjøring av Chromium-testene på Ubuntu. Kriteriet følges i
  [SCRUM-43](https://stiodi.atlassian.net/browse/SCRUM-43).
