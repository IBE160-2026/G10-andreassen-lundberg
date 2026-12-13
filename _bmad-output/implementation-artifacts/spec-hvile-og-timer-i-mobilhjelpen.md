---
title: 'Hvile, timer og tydelig bemanning i mobilhjelpen'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Gi lederen mer grunnlag i mobilens KI-hjelp. Vis hvile rundt den foreslåtte
vakta og registrerte arbeidstimer. Forklar hva som mangler av bemanning i
klart språk.

</frozen-after-approval>

## Implementation Notes

- Hvilekortet bruker kontrollen for den foreslåtte vakta. Vis målt tid,
  manglende nabovakt eller uavklart grunnlag ut fra kontrollresultatet.
- Timegrafen viser planlagte timer denne uka før og med den foreslåtte
  vakta. Forrige uke vises som registrert historikk med merking ved
  ufullstendig grunnlag.
- Kortteksten beskriver bemanningsbehovet og hva lederen kan gjøre videre.
  Kandidatkortene følger gjeldende forslag.

## Review Triage Log

- **Middels, rettet.** Fredagstesten bruker samme prøvegrunnlag for
  forklaringen som for fraværet og vurderingen.
- **Middels, rettet.** Etter simulert ja viser hjelpen fortsatt hva
  vaktplanen mangler og at lederen skal oppdatere den.
- **Middels, rettet.** To udekkede plasser gir et konkret manuelt neste steg.
  Nettlesertesten registrerer to fravær på samme vakt.
- **Middels, rettet.** Utdypingen viser historikkilden og avgrenser
  timetallet til registrerte vakter.
- **Middels, rettet.** Kandidatbyttetesten bruker ulike timetall for
  planen og historikken og kontrollerer merking av delvis grunnlag.

## Verification

- Prosjektsjekken bestod med 106 backendtester, 27 frontendtester
  og 31 nettlesertester. Bygg, lint og 31 nettlesertester bestod etter
  gjennomgangen.
- Onsdagstesten viser 16 timer hvile på begge sider for Amira. Ved
  kandidatbytte skifter hviletiden etter vakta til 23 timer.
- Nora og Iben ble prøvd i den lokale demoen ved 320 og 390 piksler.
  Iben har ingen registrerte nabovakter og går fra 0 til 8 timer i
  ukesplanen. Testen kontrollerte også historikkilden og oppfølging av ja.
