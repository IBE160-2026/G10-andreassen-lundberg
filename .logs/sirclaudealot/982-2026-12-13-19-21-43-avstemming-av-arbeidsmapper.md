# Avstemming av arbeidsmapper

## 2026-12-13 kl. 19:21 — SirClaudealot

### Oppgave

Ta vare på de ukommitterte prosjektfilene i den opprinnelige arbeidsmappa,
og avstem frontend-grenen før videre frontendarbeid.

### Plan

- Kontroller arbeidsmappene og sammenlign med oppdatert `origin/main`.
- Bevar endringene i den opprinnelige demoen og før manglende
  dokumentasjon og testdekning inn i gjeldende frontend-gren.

### Resultat

Den opprinnelige demo-grenen fikk lokale commits `5c71a5e` og `0d3ff28`.
Det lokale skjermbildet ligger utenfor commitene. Frontend-grenen tok inn
`origin/main` ved `9b9c86c`. Det eksisterende oppfølgingsvalget for SCRUM-49
ble ført i [leveringskravene](../../docs/ibe160-leveringskrav.md#åpne-avklaringer)
og [rotloggen](../../.memlog.md) i `2ff879f`. Oppfølgingspunktet er lukket i
[issues.md](issues.md). Kursopplysningene står fortsatt med samme
dokumenterte avklaringsstatus.

`32ae861` la til kontroll av modellens HTTP-format, oppdatert ukedekning
ved fravær og mobilpanelet ved 200 prosent tekst. Alle ti steg i
`npm run sjekk` besto fra kontrollklonen med 103 backendtester,
28 frontendtester og 15 nettlesertester.

### Åpne punkter

Ingen nye.
