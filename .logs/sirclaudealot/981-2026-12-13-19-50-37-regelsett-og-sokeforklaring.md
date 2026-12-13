# Felles regelsett og søkestatus i forklaringene

## 2026-12-13 kl. 19:50 — SirClaudealot

### Oppgave

Samordne «Si mer» med regelsettet og historikkforbeholdet som ble lagt til
detaljvisningen i PR #16.

### Plan

- Flett gjeldende `origin/main` inn i frontend-grenen.
- Bruk det samme navngitte regelsettet i ukeplan og fraværsforklaring.
- Før forbeholdet ved avbrutt søk videre til detaljvisning og forklaring.

### Resultat

`b5ad504` og `6d6cced` tar inn `main` frem til `0052275`.
`b18bdf6` viser regelsettet i begge visninger og merker at rangeringen
ved avbrudd gjelder undersøkte forslag. [Modelloppsettet](../../docs/modelltilkobling.md)
beskriver hva brukeren ser.

Et kontrollert avbrudd i P2-søket ga A02 som foreløpig førstevalg, mens
fullført søk ga A03. Testen verifiserer advarselen via begge
forklaringsendepunkter. Alle ti steg i `npm run sjekk` besto i
kontrollklonen, med 107 backendtester, 30 frontendtester og 16
nettlesertester. Den lokale frontend-serveren ga samme regelsett i
ukeplanforklaringen som i API-et.

### Åpne punkter

Ingen nye.
