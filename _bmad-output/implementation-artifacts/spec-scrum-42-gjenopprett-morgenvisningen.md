---
title: 'Gjenopprett morgenvisningen i frontendbygget'
type: 'bugfix'
created: '2026-12-05'
status: 'in-progress'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Tilbakemelding etter prøving på fysisk mobil">

## Intent

Den lokale testlenken viste fullversjonen ved mobilbredde. Gjenopprett dagens
bemanning, fravær fra bemanningslista, direkte forslag og KI-hjelpen med hvile
og timer fra den tidligere mobildemoen. Samme bygg skal beholde fullversjonens
synlige inngang til turnusforslaget og de tydelige fraværsknappene.

</frozen-after-approval>

## Implementation Notes

- Mobilflyten med hvile og timer finnes i `a7e211f69e351fbbe1ba18f81128208087ee206f`. Det visuelle løftet og knappeendringen ble utviklet fra en felles forgjenger på en annen gren. Integrasjonen gjenbruker morgenvisningen og datagrunnlaget fra mobilgrenen.
- Begge grenene er samlet lokalt. Morgenvisningen beholder sitt datogrunnlag,
  sin oppstart og sin grafikk. Fullversjonen bruker dagens dato i kalenderen
  og beholder den nye turnusknappen, fraværsteksten og kandidatkortet.
- Nettlesertestene bruker fullversjonen ved arbeidsbredde og morgenflyten fra
  mobilbredden. Kontroll av hvile, timer, kandidatbytte, oppstart, dagskift
  og versjonsfeil kjører videre.

## Gjennomgang

- **Middels, rettet.** PC-introen fikk mørkt bakteppe og beholder mørk
  bakgrunn bak den lyse ordmerkingen mens logoen beveger seg.
- **Middels, rettet.** Valgt kalenderdag har understreking også med
  tvungne farger.
- **Lav, rettet.** Den historiske kontrollrapporten peker til Git-versjonen
  som inneholder den opprinnelige rårapporten og kontrollskriptet.
- Morgenvisningen åpner ved inntil 767 CSS-piksler, som tidligere i
  mobilgrenen. Det gjelder også et smalt eller innzoomet PC-vindu.

## Kontroll

- Ruff, frontendlint og produksjonsbygget besto. 106 backendtester,
  27 frontendtester og 32 nettlesertester besto.
- Skjermbilder av morgenvisningen med åpent fraværsskjema ble sammenlignet
  med dagens tidligere mobilbygg. Bildene var identiske ved 320 og 390 px
  i Chromium og 390 px i WebKit. PC-bygget ble prøvd med turnusforslag,
  forkasting og bytte til morgenvisningen og tilbake.
