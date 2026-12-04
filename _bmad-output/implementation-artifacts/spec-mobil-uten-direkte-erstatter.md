---
title: 'Gråmarkering uten direkte erstatter på mobil'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Vis hvilke av dagens planlagte vakter som vil stå uten en bekreftet direkte
erstatter dersom den som er satt opp, melder fravær. Bruk gråmarkering og
en kort tekst. Fravær skal fortsatt kunne registreres fra samme liste.

</frozen-after-approval>

## Implementation Notes

- Bruk ordinært direkte søk for én ekstra fraværstildeling om gangen, med
  gjeldende fravær som grunnlag. Send kun treff fra fullførte søk uten et
  valgbart alternativ.
- Beregn markeringen ved innlasting og etter simulert fravær. Fullversjonen
  beholder sin arbeidsflyt og muligheten for omfordeling.
- Marker hver berørte vakt. Gi navneraden grå bakgrunn når alle valgbare
  vakter for personen har markering.

## Review Triage Log

- **Middels, rettet.** En berørt enkeltvakt har grå bakgrunn også i en rad
  med flere vakter.
- **Lav, rettet.** Statusen følger vakta inn i radiovalget.
- **Middels, rettet.** Nettlesertesten sender en oppdatert liste fra
  fraværsresponsen og kontrollerer den gjenværende vakta.
- **Lav, rettet.** Modellresponsen utelater feltet i fullversjonen ved
  serialisering. Den samme serialiseringen er kontrollert med Pydantic 2.9
  og den låste versjonen.
- **Lav, rettet.** API-dokumentet forklarer hvorfor en vakt utenfor
  søkeomfang kan stå uten markering.

## Verification

- Prosjektsjekken bestod med 106 backendtester, 27 frontendtester og 21
  nettlesertester. Lint, formatering, typesjekk og bygg bestod.
- Onsdagens tekniske vakt ga grå markering og lot fraværet registreres.
  En test med flere vakter bekreftet separat merking og oppdatering
  fra fraværsresponsen. En 390 px sjekk bekreftet grå bakgrunn og
  tilgjengelig status i den ferdigbygde demoen.
- Fredagens faktiske morgenplan hadde fem ansatte og ingen markeringer.
