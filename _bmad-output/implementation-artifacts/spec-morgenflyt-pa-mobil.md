---
title: 'Dagens bemanning og morgenfravær på mobil'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Gi mobilen en egen rolle ved morgenfravær. Vis hvem som er satt opp i dag.
Velg en person og ved behov én av personens vakter, finn en direkte erstatter
og simuler svar. Legg ukeplanlegging, datagrunnlag og full sammenligning til
PC-visningen.

</frozen-after-approval>

## Implementation Notes

- Morgenvisningen avleder dagens plan fra Fjordgløtt. Datoen versjoneres
  separat, og vurderingen bruker Oslo-tid kl. 06.30. Hele planen inngår i
  regelmotorens kontrollgrunnlag.
- Dagens bemanning begrenser fraværsvalget, mens regelmotoren også kan finne
  en direkte erstatter uten en eksisterende vakt i dag.
- Fullversjonen tilbyr «Fjordgløtt · dagens plan» ved omfordeling. Mobil- og
  PC-visning beholder hver sin demoøkt når brukeren bytter mellom dem.
- 104 backendtester, 27 frontendtester og 18 nettlesertester besto. I den
  ferdigbygde demoen ga fravær for Sander på kveldsvakta et direkte forslag.

## Review Triage Log

- Middels, rettet. Klokken leses i felles rot når visningen åpnes, og fortsetter
  å oppdatere datoen mens morgenvisningen er skjult.
- Middels, rettet. Morgenlista skjuler gårsdagens data mens ny plan lastes og
  hvis lastingen feiler. Nettlesertesten dekker feilen ved dagskift.
- Middels, rettet. Vellykket oppstart i fullversjonen rydder eventuell gammel
  feilmelding når brukeren vender tilbake.
- Middels, rettet. Fokus går fra simulert anrop til svar og videre til
  bekreftelse eller neste forslag.
- Lav, rettet. Nettlesertester velger synlig landemerke eller header når
  fullversjon og morgenvisning finnes i samme fane.
- Middels, rettet. En nettlesertest bruker dagens faktiske mobile API helt
  frem til søk. Den faste onsdagsfasiten tester handlingene ved positivt treff.
- Middels, rettet. Fullversjonens dagsplan bruker samme dato kl. 06.30.
  API-testen kontrollerer at mandagens målskift kan vurderes med omfordeling.
- Middels, rettet. API-testen dekker fravær utenfor dagen, forhåndsvisning
  over flere dager, søkegrense og utløpt dagsversjon.
