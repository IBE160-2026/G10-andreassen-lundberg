# Fjordgløtt-demoflyten

## 2026-12-01 kl. 10:47 — SirClaudealot

### Oppgave

Integrer Fjordgløtt, mobilkalender, hurtigfravær og turnusforslag på en gren fra main.

### Plan

- Gjenbruk demokoden og tilpass den til regelkontroll, API og visninger på main.
- Kontroller ferdig og generert plan, håndregnet fasit og forklaringsflyt. Se [integrasjonsspesifikasjonen](../../_bmad-output/implementation-artifacts/spec-integrer-fjordglott-demoflyt.md).

### Resultat

- Commit 6acecabc04ceed82cea39521db121c415acbf485 klargjør begge inngangene til fraværsflyten og merker turnusforslaget som et valgfritt, syntetisk forsøk.
- Alle ti steg i npm run sjekk besto. Den ferdigbygde appen ble prøvd i Chromium ved 390 px fra generert plan til simulert aksept.
- Det åpne punktet fra forrige integrasjonsøkt er løst i den lokale grenen.

### Åpne punkter

- Fysisk mobil og en brukertest med en person som har vaktansvar gjenstår.
