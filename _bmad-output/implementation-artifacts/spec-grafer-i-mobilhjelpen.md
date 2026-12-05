---
title: 'Animerte grafer i mobilens KI-hjelp'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Vis relevante tall i korte, animerte grafer i mobilens KI-hjelp.
Oppsummer vurderingen og neste steg med kort tekst.

</frozen-after-approval>

## Implementation Notes

- Bemanningsgrafen bruker dagens registrerte dekning og dekning med det
  aktuelle forslaget. Ukestimegrafen bruker kandidatens registrerte timer
  før og med forslaget.
- Verdiene er synlige som tekst. Stolpene fylles når hjelpen åpnes og
  vises direkte når brukeren har valgt redusert bevegelse.
- Ved manglende forslag vises dagens bemanning og neste steg. Den
  utdypende forklaringen ligger fortsatt under «Mer om vurderingen».

## Review Triage Log

- **Middels, rettet.** Grafene bruker separate systemfarger på spor og
  stolpe når tvungne farger er aktive.
- **Middels, rettet.** Diagrammene får hver sin rad når skjermbredden
  eller tekststørrelsen krever det. Faste tallkolonner er erstattet med
  en rad som kan brytes uten at etikett og verdi overlapper.
- **Middels, rettet.** Nettlesertesten kontrollerer stolpeproporsjoner,
  animasjonens nøkkelbilder og en fylt stolpe med redusert bevegelse.
- **Middels, rettet.** Kandidatbytteprøven kontrollerer uketimene til den
  nye kandidaten etter avslag.

## Verification

- Prosjektsjekken og alle 31 nettlesertester bestod. Etter siste
  justering av innrykk bestod bygg og de tre berørte nettlesertestene.
- I den ferdigbygde demoen viste Jonas og Iben 0 av 1 til 1 av 1 og
  0 til 8 uketimer. Grafene ble prøvd ved 320 og 390 piksler og ved
  200 prosent tekststørrelse.
