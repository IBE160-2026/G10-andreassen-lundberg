---
title: 'VaktMatch ved oppstart'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens oppdrag og oppgitte inspirasjon">

## Intent

VaktMatch skal få en gjenkjennelig introduksjon ved åpning. Bruk det viste symbolet med fire vaktruter i nettleserfanen og toppfeltet. La toppfeltets produktmerke starte i sentrum og gli på plass, inspirert av hvordan avishodet i GammeltNytt introduserer siden.

</frozen-after-approval>

## Implementation Notes

- `AppBrand.tsx` bruker det samme produktmerket under introen og i toppfeltet. Overgangen varer 720 ms, starter med 180 ms i sentrum og løper uavhengig av oppstartskallene til API-et.
- Tastatur, peker, rulling og endret vindusstørrelse avbryter introen. Ved redusert bevegelse åpnes arbeidsflaten direkte. Nettleserfanen og toppfeltet bruker samme SVG-kildefil. Symbolet følger oppstartskoden som en dataadresse.
- Lint, bygg og 52 Vitest-tester besto. Alle 64 Playwright-tester besto mot produksjonsbygget i Chromium og Firefox. Egen nettleserkontroll bekreftet naturlig avslutning, tastatur, peker og lesbar logo ned til 280 CSS-piksler. Produksjonsserveren leverte faneikonet som `image/svg+xml`.

## Review Triage Log

- Middels, rettet. En treg henting av ikonet kunne skjule symbolet gjennom hele introen. SVG-innholdet følger nå appkoden.
- Middels, rettet. Den faste forstørrelsen klippet toppfeltmerket i Chromium ved 280 CSS-piksler. Skalaen er nå begrenset av skjermbredden.
- Lav, rettet. Rulling uten hjulhendelse avsluttet ikke introen. Faktisk rulling fanges nå også.
- Middels, rettet. Klikk alene kunne aktivere menyen mens dekklaget lå over. Klikk avslutter nå introen, verifisert av nettlesertesten.
