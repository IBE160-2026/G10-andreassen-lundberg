---
title: 'Ringevikarer i Fjordgløtt'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Legg til fiktive ringevikarer som til sammen kan være aktuelle for de fleste
vaktene i Fjordgløtt. Bruk ordinær kompetanse-, tilgjengelighets- og
regelkontroll. Gjør det synlig i morgenflyten når forslaget er en ringevikar.

</frozen-after-approval>

## Implementation Notes

- Iben har kompetanse i drift, vakttelefon og teknisk beredskap. Tobias
  dekker drift og vakttelefon. Konstruerte dag- og kveldsvinduer utfyller
  hverandre, og vikarenes vaktjournal har ingen planlagte tildelinger.
- Onsdagens dagvakter beholder eksisterende kontrollcaser. Alle tre
  Fjordgløtt-malene får en ny kildeversjon. Morgen og fullversjon leser
  de samme kildedataene.

## Review Triage Log

- **Medium, rettet.** Testen av merket var avhengig av kalenderdagen.
  En fast fredagsvisning kontrollerer begge ringevikarene gjennom fravær,
  direkte forslag og simulert svar.
- **Avvist for gjeldende datasett.** Morgenvisningen bruker Fjordgløtt,
  der alle med typen `external` er vikarer. Lea er uavklart i dette
  grunnlaget. Merket bygger på den avgrensningen.

## Verification

- Prosjektsjekken bestod med 105 backendtester, 27 frontendtester,
  20 nettlesertester samt lint, formateringskontroll og bygg.
- Nettlesersjekk av lokal demo i 390 px bekreftet Iben for Selmas
  tekniske vakt og Tobias for Sanders kveldsvakt. Begge forslag fikk
  merket «Ringevikar» og kunne registreres med simulert ja.
- Uavhengig API-kontroll av enkeltfravær fant en valgbar ny ringevikar
  for 19 av 22 vakter i en demouke.
