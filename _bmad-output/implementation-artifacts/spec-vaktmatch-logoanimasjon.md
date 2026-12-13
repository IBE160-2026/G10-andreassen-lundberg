---
title: 'Roligere intro med animert vaktrute'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens tilbakemelding på den lokale demoen">

## Intent

Behold VaktMatch-introen fra [utprøvingen](spec-vaktmatch-oppstart.md). Senk tempoet og la en del av logoen bevege seg før logoen går til toppfeltet. Vis den ferdige logoen med en gang ved interaksjon eller redusert bevegelse.

</frozen-after-approval>

## Implementation Notes

- Introen varer 1,30 sekunder. Den mintgrønne ruta bruker de første 560 millisekundene på å gli på plass mens logoen står i sentrum.
- Det samme SVG-merket ligger i toppfeltet og i nettleserfanen. Bare ruta i toppfeltet animeres. Ved avbrudd gjenopprettes ruta og toppfeltets plassering med én gang.
- Lint, bygg og 52 Vitest-tester besto. 40 Playwright-tester besto mot produksjonsbygget i Chromium og Firefox ved 360, 390, 430 og 1280 piksler.

## Review Triage Log

- Middels, rettet. Logoen kunne dekke «Registrer fravær» og fange første pekerklikk ved 390 × 750. Den slipper nå pekeren gjennom under introen.
- Middels, rettet. En fokusert kontroll kunne bli liggende bak dekklaget. Fokusbytte avslutter nå introen, med unntak av sidens automatiske fokus på overskriften.
- Lav, rettet. Testene kontrollerer nå faserekkefølgen og at toppfeltet er tilbake i riktig stilling etter ordinær avspilling.
