# Oppsummering av testautomatisering

*Skrevet: Claude Code (Opus 5.5) · 30.11.2026, på Stians oppdrag, med
`bmad-qa-generate-e2e-tests`. Gjelder SCRUM-48. Testene er KI-generert og
kontrollert ved kjøring; de er ikke gjennomgått av et gruppemedlem ennå.*

## Genererte tester

Testrammeverket fantes fra før bare som et Python-skript for engangskontroll
([`verify-browser.py`](../demoflyt-verifikasjon-2026-11-08/verify-browser.py)),
som skriver en rapport. Det er ikke en gjentakbar testsuite. Derfor er
`@playwright/test` 1.58.0 lagt inn som utviklingsavhengighet i frontend, med
samme knappenavn og etiketter som skriptet bruker.

### E2E-tester

- [x] [`frontend/e2e/demoflyt.spec.ts`](../../../frontend/e2e/demoflyt.spec.ts), ti uavhengige tester

| Test | Dekker |
|---|---|
| Hovedfasit grense 0 | Fravær A01/X, P1 gir A02 (24 → 32 t) før A03, P2 alene gir A03 (32 → 40 t) først, siste kriterium kan ikke slås av |
| Øvrige funn | A05 har regelavvik, V01 er uavklart |
| Valg og tilbud | Valget endrer ikke vaktlisten (X er fortsatt udekket), tilbud kan ikke sendes to ganger, aksept gir full simulert aksept |
| Datasettbytte | Tidligere valg blir historikk, ingen gjeldende aksept på nye data |
| Én flytting | Grense 0 har ingen rangerte forslag, grense 1 gir B/C, og begge må akseptere |
| Feil input | Tom ansatt og 0 kalenderdager gir koblede feltfeil, feiloppsummeringen får fokus, ingen simulering |
| Gjentatte klikk | Dobbeltklikk på «Finn alternativer» sender én forespørsel og gir ett gyldig resultat |
| Backend utilgjengelig | Norsk feilmelding, ingen falske resultater, «Prøv igjen» laster grunnlaget |
| 360 px | Ingen vannrett rulling i ukesoversikt, alternativer, detaljer og datagrunnlag |
| Tastatur | Hopplenken er første Tab-stopp, fraværsinngangen kan nås, og overskriften får fokus |

### API-tester

API-endepunktene er allerede dekket av backendtestene (70 tester), med 404, 409
og 422 for feil input. Ingen nye API-tester er laget.

## Dekning

- Kjerneflytene i README «Prøv demoflyten»: 4 av 4, pluss flyten for én flytting.
- Feilveier: ugyldig skjema, backendfeil og gjentatte klikk. Tidsavbrudd og
  gjenforsøk av simulering er fortsatt bare dekket av engangsskriptet.
- Nettleser: bare Chromium.

## Resultat

Kjørt 30.11.2026 på Windows 11 med Chromium 145 (Playwright 1.58.0): 10 av 10
bestått, og 30 av 30 med `--repeat-each=3`.

## Funn som ble rettet

- Ved første innlasting fikk h1 fokus, slik at hopplenken og sideinngangene ble
  hoppet over med Tab. Nå flyttes fokus bare ved bytte av visning.
- Feiloppsummeringen i fraværsskjemaet fikk ikke fokus etter mislykket innsending.
  Nå får den fokus.
