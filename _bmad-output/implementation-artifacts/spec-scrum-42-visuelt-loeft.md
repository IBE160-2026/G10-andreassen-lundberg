---
title: 'SCRUM-42 Visuelt løft for VaktMatch'
type: 'feature'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Odins oppdrag om å gjennomføre retningen fra designresearchen">

## Intent

Gi mobilstarten og fraværsresultatet et visuelt hierarki der vakt, kontrollstatus og neste handling er lette å finne. Bruk samme merke, palett og typografi på PC og behold ukeplanens fulle bredde.

Bygg videre på arbeidsflyten og demodataene i publisert main. Behold handlingene, tekststatusene, tastaturfokus og lenkene mellom visningene. Forslag og simulerte svar skal følge gjeldende logikk. Gjenbruk vaktrutemerket fra kalender- og mobilgrenen.

Ved 390 px skal mobilstarten vise den første vakten uten at brukeren må rulle, og «Ring nå» skal være synlig når knappen får fokus. Ved 320 px skal start og fraværsresultat tilpasse seg uten vannrett rulling. På bred PC-visning skal sju dager kunne leses samtidig.

</frozen-after-approval>

## Implementation Notes

- Kodegrunnlag: publisert main på `3e3ac6a6f00cd2509b17a5e472389d9503a4c2ca`.
- Kildene til den visuelle retningen ligger på `frontend-visual-research` i `6e53ee794e36acdb2fa93f85e041eae9774ddfb5`. Vaktrutemerket hentes fra kalender- og mobilgrenen på `f398bb11a263c604a350dc701f255f28d380906d`.
- Toppfelt, kalender og kandidatkort bruker samme farger og typografi. Kalenderen viser antall udekkede plasser ved den aktuelle dagen, i tillegg til dekning på hver vakt. Kalender og kandidatkort bruker eksisterende demodata og handlinger.
- Hurtigsøk uten direkte kandidat fokuserer meldingen. Neste Tab går til handlingen for søk med én flytting. «Ring nå» har tilgjengelig beskrivelse med navn, vakt og opplysning om simuleringen.

## Review Triage Log

- Middels, rettet. Aktivt arbeidssteg har en bunnkant som er synlig med tvungne farger. Kontrollert mot inaktive steg i Chromium.
- Middels, rettet. Gjeldende sideinngang er understreket og kan skilles fra hover uten å tolke bakgrunnsfargen.
- Lav, rettet. Dagen med udekket vakt beholder varselfargen ved hover. Kontrollert på onsdagsvakten etter simulert fravær.
- Middels, rettet. Fokus ved resultat uten direkte kandidat flyttes til meldingen foran handlingsknappen. Navigasjon med Tab og Enter går gjennom testen for ukeutkast og én flytting.
- Middels, rettet. Direkte anrop har beskrivelse med kandidat, vakt og simuleringsstatus. Nettlesertesten leser den tilgjengelige beskrivelsen.
- Middels, rettet. Nettlesertestene kontrollerer at første vakt er synlig ved oppstart på 320 og 390 px, og at hurtigfravær ved 320 px får plass uten vannrett rulling.

## Verification

- `npm run sjekk` bestod alle ti steg i første kjøring, inkludert 100 backendtester. Etter siste justering bestod lint, produksjonsbygg, 26 frontendtester og 14 Chromium-scenarier i streng CI-modus med Node 24, uten omkjøring.
- Produksjonsbygget ble kontrollert visuelt i Chromium ved 320, 390 og 1440 px. En dag var synlig på mobil og sju på PC. Ved 390 × 600 var første vakt synlig ved oppstart og anropsknappen var innenfor skjermbildet ved fokus.
- En egen nettleserkontroll i Firefox ved 390 og 1440 px dekket oppstart, dagvisning, fokus og fravær uten vannrett rulling. Tvungne farger og varselfarge ved hover ble kontrollert i Chromium.
