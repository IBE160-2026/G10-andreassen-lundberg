---
title: 'Aktuell demouke og mobilvisning'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Brukeren skal kjenne igjen dagens dato i vaktkalenderen og kunne prøve
mobilvisningen fra PC. Fjordgløtt viser inneværende Oslo-uke med tydelig
markering av dagens dato og separat tidspunkt for simuleringen. Legg en
knapp for å bytte mellom mobil- og skrivebordsvisning i samme økt.

</frozen-after-approval>

## Implementation Notes

- De tre Fjordgløtt-grunnlagene bruker samme ukestart, datojusterte vakt-ID-er
  og ukeversjon. Regelkontrollen bruker fortsatt onsdag kl. 06.30 som
  vurderingstidspunkt i demouken. Kontrollscenarioene beholder sine fasitdatoer.
- Bruk responsiv CSS i den samme appen for mobil på telefon og mobilvisning
  på PC. Test både datogrunnlag og bytte av visning med registrert fravær.
- Rull den fokuserte ringeknappen helt inn i visningen etter hurtigsøk.
- Kontrollpakken besto med 102 backendtester, 27 frontendtester og 15
  Chromium-tester. Forhåndsvisningen ble også prøvd mot den ferdigbygde appen.

## Review Triage Log

- Middels, rettet. En åpen fane får en handling for å laste gjeldende uke
  ved ukeskift. Testen flytter nettleserklokka over mandag.
- Middels, rettet. Forhåndsvisning kontrolleres mot den viste kildeversjonen,
  og valgt datasett må fortsatt ha versjonen som ble forhåndsvist.
- Lav, rettet. Mobilknappen skjules ved opptil 420 px når vanlig visning
  allerede brukes. Returknappen gjenoppretter den vanlige responsive visningen.
- Middels, rettet. Fjordgløtt-datasettet valideres på nytt etter datoflytting,
  inkludert unike ID-er og referanser.
- Lav, rettet. HTTP-kontrakten beskriver ukeversjon, vakt-ID-er og typisk
  ny innlasting etter 409 ved ukeskift.
