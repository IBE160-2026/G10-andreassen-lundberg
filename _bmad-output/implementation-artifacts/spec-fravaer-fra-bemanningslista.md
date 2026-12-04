---
title: 'Fravær fra dagens bemanningsliste'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

La brukeren velge personen ved å trykke på navnet i dagens bemanningsliste
på mobil. Åpne fraværshandlingen under navnet. Behold oversikten på siden når
fraværet meldes og et direkte forslag eller søkeresultat vises.

</frozen-after-approval>

## Implementation Notes

- Ett navn kan være åpent om gangen. Den eneste vakta velges automatisk.
  Ved flere dagens vakter vises vakter som radiovalg under navnet.
- Bruk eksisterende registrering og direkte søk. Først når brukeren bekrefter
  fraværet, oppdateres bemanningen. Resultatet vises over samme liste.
- 104 backendtester, 27 frontendtester og 19 nettlesertester besto.
  Den ferdigbygde demoen ble kontrollert fra åpent navn til simulert svar.

## Review Triage Log

- Middels, rettet. Feil ved registrering vises i raden og får tastaturfokus.
- Lav, rettet. Når raden viser flere vakter og bare én kan meldes, står den
  aktuelle vakta ved bekreftelsen.
- Middels, rettet. Søkeresultatet annonseres som status. Fokus flyttes til
  fraværssaken når registreringen er bekreftet, og beholdes under søket.
- Middels, rettet. Nettlesertesten sender et flervaktvalg til begge API-kallene
  og kontrollerer at den andre vakta fortsatt står i dagens liste.
