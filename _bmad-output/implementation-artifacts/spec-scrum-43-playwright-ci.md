---
title: 'SCRUM-43 Nettlesertester i CI'
type: 'bugfix'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent">

## Intent

**Problem:** GitHub Actions kjører backendtester, frontendtester og en oppstartstest for demoen. De eksisterende Playwright-scenarioene kjøres bare lokalt. SCRUM-43 krever at de automatiserte kontrollene kjøres på pull requests.

**Tilnærming:** Kjør eksisterende Chromium-tester i CI for pull requests og push til main. Playwright starter Vite og den virkelige backenden med syntetiske data. En feilet nettlesertest skal feile CI-jobben.

</frozen-after-approval>

## Implementation Notes

- Frontendjobben installerer låste backendavhengigheter og Chromium med Linux-systempakker før den kjører testkommandoen fra frontendens package.json.
- Det eksisterende Playwright-oppsettet starter begge testserverne på egne porter og kjører uten modelltilkobling.
- Kontrollgrunnlaget er publisert main på b4694e399d37350eae952638f0822d5db01dfd82.
- Alle ti steg i npm run sjekk besto på Windows med CI=true. Det omfatter 100 backendtester, 26 frontendtester og 13 nettlesertester.
- Den strenge Playwright-kommandoen i arbeidsflyten ga 13 av 13 bestått med Node 24.22.2 på Windows, uten omkjøringer. actionlint v1.7.12 godkjente arbeidsflyten.
- Kjøringen på GitHub Actions med Ubuntu gjenstår. Pull request må vise at alle 13 testene kjører og at GitHub rapporterer resultatet fra Playwright-steget. SCRUM-43 har også øvrige akseptansekriterier.

## Review Triage Log

- Medium. En omkjøring kunne skjule en ustabil test. GitHub bruker nå --fail-on-flaky-tests.
- Lav. Sporene kunne bli utilgjengelige ved feil i GitHub. Frontendjobben tar vare på Playwrights testresultater ved feil.
- Lav. Verifikasjon på GitHub manglet som kontrollpunkt. Forventet resultat ved første pull request er beskrevet over.
