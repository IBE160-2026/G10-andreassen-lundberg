# UX-gjennomgang og rettelser i frontenden

## 2026-12-13 — Stian Lundberg

### Oppgave
Gjennomgå frontenden mot UX- og tilgjengelighetskrav (kriterium 4 i
sensorveiledningen) og rette de små, trygge funnene før leveringen.

### Plan
- Lesende gjennomgang av `index.css`, `App.tsx`, visninger og komponenter med
  skillen ui-ux-pro-max, og kontrastberegning for 18 fargepar.
- Rette funnene om status ved knappen, navn i alternativene, knappetilstander og
  stegnavigasjonen på egen gren, med tester.

### Resultat
- Gjennomgangen fant ni punkter. Alle tekstfarger har minst 5,3:1 i kontrast.
- [PR #18](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/18)
  (`fddae91`) er merget som `0d66ec9` uten gjennomgang, etter Stians beslutning
  på grunn av fristen. CI var grønn.
  - Alternativkort, detaljvisning, konsekvenser og sidepanel viser «Navn (ID)».
  - «Forklar forskjellen» og «Finn alternativer» viser status og feil ved knappen.
  - Knappene har hover- og trykktilstand, og stegnavigasjonen blir ikke grå under lasting.
- `npm run sjekk`: 10 av 10 steg OK (Playwright 13/13), med én ny komponenttest
  og én ny enhetstest.

### Åpne punkter
- Sidepanelet kommer før innholdet på mobil i detalj-, valg- og datavisningen.
- Teksten i kalenderen er delvis under 12 px.
- Toppmenyen mangler markering av gjeldende side, og startvaktkortene har svak kant (1,8:1).
- PR #18 har ingen registrert gjennomgang og ingen Jira-nøkkel.
