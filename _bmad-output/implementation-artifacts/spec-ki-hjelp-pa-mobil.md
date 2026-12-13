---
title: 'KI-hjelp i mobilens fraværskort'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Gi lederen én hjelpeknapp i mobilens fraværskort. Forklar i enkelt språk
hva VaktMatch sjekker, hva den aktuelle vurderingen fant og hva lederen
bør gjøre videre.

</frozen-after-approval>

## Implementation Notes

- Vis forklaringen i samme kort på forespørsel. Bruk eksisterende
  forklarings-API for gjeldende kandidat og behold et kort regelbasert svar
  ved manglende modell, forespørselsfeil og søk uten direkte forslag.
- Hjelpen følger fremdriften i fraværssaken fra første forslag til svar.
  Den holdes avgrenset til gjeldende sak og kandidat.

## Review Triage Log

- **Middels, rettet.** Forklarings-API-et utelater sammenligningskandidaten
  i morgenvisningen. En API-test ber om forklaring for neste rangerte forslag.
- **Middels, rettet.** En utdatert versjon går til fraværskortets håndtering
  av utdatert plan og stanser anropshandlingene til planen lastes på nytt.
- **Middels, rettet.** Hjelpen viser årsaken til at den regelbaserte
  forklaringen brukes. Ved en transportfeil kan lederen åpne panelet igjen
  for å prøve å hente KI-forklaringen på nytt.
- **Middels, rettet.** Panelet knytter vurderingen til opplysningene i demoen
  og viser eventuell usikkerhet fra det kontrollerte KI-svaret.
- **Middels, rettet.** Et fullført søk uten direkte erstatter viser opptil
  to områder der eksisterende regelfunn viser avvik eller manglende data.
- **Middels, rettet.** Nettlesertesten venter på at forespørselen for den
  forrige kandidaten er avbrutt ved avslag.

## Verification

- Prosjektsjekken bestod med 106 backendtester, 27 frontendtester og 31
  nettlesertester. Den dekker forklaring på forespørsel, kandidatbytte,
  utdatert grunnlag og tomt direkte søk.
- Lokal demo ved 390 piksler viste den regelbaserte forklaringen for Jonas
  og Iben, med 0 til 8 registrerte timer og steg for å bekrefte vakta.
  Modellsvar ble kontrollert med testmodell, mens den lokale demoen
  kjører med regelbasert forklaring.
