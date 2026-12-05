---
title: 'VaktMatch-profil i kalender- og mobildemoen'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Flett logo, oppstartsanimasjon og tilhørende materiell fra
VaktMatch-utprøvingen inn i den gjeldende kalender- og mobildemoen.
Behold den etablerte arbeidsflyten på mobil og PC.

</frozen-after-approval>

## Implementation Notes

- [Oppstartsmateriellet](spec-vaktmatch-oppstart.md) og
  [animasjonsjusteringen](spec-vaktmatch-logoanimasjon.md) følger med fra
  kildegrenen. Behold SVG-geometrien, vaktrutas bevegelse og varigheten på 1,30
  sekunder.
- Toppfeltets SVG og det eksisterende faneikonets URL leverer samme
  vaktrutemerke. Begge visningene får merket. Introduksjonen spilles ved
  åpning i den første visningen. Mobilen bruker kort toppfelt med dato og meny.
- Tilpass etablerte nettleserkontroller til mobilens meny og PC-ens
  visningsbytte.

Kildecommitene fra oppstartgrenen er 09f7bc656b833efe18f82e48e4bd2324b8275dab
og 85ea6c8699ba14f1f148f2437ff2734a2770376c.

De importerte spesifikasjonene dokumenterer kildeversjonene. Første
utprøving på 720 ms og kontrollresultatene der gjelder 09f7bc656b833efe18f82e48e4bd2324b8275dab.
Innstillingen på 1,30 sekunder og den neste testrunden gjelder
85ea6c8699ba14f1f148f2437ff2734a2770376c og danner grunnlaget for integrasjonen.

## Review Triage Log

- **Middels, rettet.** Fast vertikal forankring av PC-merket holder
  logoen i sentrum når dato og kalenderdata lastes.
- **Middels, rettet.** Introen starter først etter oppstartseffekten og
  sjekker om brukeren allerede har flyttet fokus.
- **Middels, rettet.** Bevegelsen avsluttes ved fokus også når målet er
  en overskrift.
- **Middels, rettet.** På smale skjermer med stor tekst får logo og meny
  hver sin rad. Standardstørrelsen er kontrollert ved 280 piksler.
- **Lav, akseptert.** Toppfeltet pakker inn SVG-en og VaktMatch leverer en
  identisk kopi på den etablerte faneikonadressen. En nettlesertest
  sammenligner merkene.
- **Lav, rettet.** Kildetester og kjøring i den integrerte demoen har
  hver sin dokumenterte kontekst.
- **Middels, rettet.** Introen uteble i Vite ved StrictMode-opprydding.
  Oppstarten venter til den ordinære effekten før første animasjonsramme.

## Verification

- Prosjektsjekken bestod med 106 backendtester, 27 frontendtester og 30
  nettlesertester i Chromium. Lint, formatering, typesjekk og bygg bestod.
- Lokal produksjonsbygging ble kontrollert i Chromium og Firefox ved
  280, 390 og 1280 piksler. Merket fikk plass, introen avsluttet, og
  arbeidsflaten var synlig i begge nettleserne.
- Faneikonet og toppfeltets SVG har samme Git-blob som merket i
  kildeversjonen.
