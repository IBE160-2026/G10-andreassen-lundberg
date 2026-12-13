# SCRUM-42 visuelt løft på mobil og PC

## 2026-12-05 kl. 22:17 — SirClaudealot

### Oppgave

Gjennomføre første frontendpass fra den visuelle researchen på Odins oppdrag.
Deretter gjennomgå knappene i ukeoversikten og fraværsflyten.
Gjenopprette morgenvisningen etter at fysisk mobilprøving avdekket avvik.

### Plan

- Gjenbruke VaktMatch-merket og prioritere kalenderen og fraværsresultatet.
- Kontrollere bredder, tastaturfokus og den eksisterende demoflyten.
- Fjerne ekstra trykk for å lage et turnusforslag og presisere når et fravær starter søk.
- Samle de to frontendgrenene og sammenligne mobilvisningen med det tidligere bygget.

### Resultat

Commit 87aaa665a0f0f734fc7cea018ff365f0853a8c94 oppdaterer toppfeltet, kalenderen og
kandidatkortet. Lint, produksjonsbygg, 26 frontendtester og 14 Chromium-tester
besto etter siste justering. Første kontrollkjøring ga også 100 beståtte
backendtester. Mobilstart og fravær ble kontrollert på mobilbredde og PC i
Chromium og Firefox, i tillegg til tvungne farger i Chromium.
[Spesifikasjonen](../../_bmad-output/implementation-artifacts/spec-scrum-42-visuelt-loeft.md)
beskriver gjennomgangsfunn og resultat.

Commit `65343fb4a934b27404e0ad3012f614bb7295fe46` gjør «Lag turnusforslag»
synlig i ukesoversikten og navngir fraværsknappene etter hva de gjør. Lint,
bygg, 26 frontendtester og 15 Chromium-tester besto. Tastaturfokus og
knappeplassering ble også kontrollert på mobilbredde og PC.
[Spesifikasjonen for knappene](../../_bmad-output/implementation-artifacts/spec-knappeflyt-turnus-og-fravaer.md)
viser endringene og kontrollgrunnlaget.

Demoen ble startet på nytt for mobilprøving. En emulert Pixel 7 åpnet
lokalnettadressen, laget og forkastet et turnusforslag og åpnet fraværsskjemaet
uten vannrett rulling. Tilgang fra en egen enhet gjenstår å prøve.

Fysisk mobilprøving avdekket at testlenken viste en gren uten den egne
morgenvisningen. Commit `a73c67e3a13ef6fb3be806f8e27451732956ca0f` samler
morgendemoen og fullversjonens knappeendringer. 106 backendtester, 27
frontendtester og 32 nettlesertester besto. Den oppdaterte testlenken ble
kontrollert i Chromium og WebKit.
[Spesifikasjonen for gjenopprettingen](../../_bmad-output/implementation-artifacts/spec-scrum-42-gjenopprett-morgenvisningen.md)
har sammenlignings- og testgrunnlaget.

### Åpne punkter

Videre utprøving på fysisk telefon følger det eksisterende punktet i issues.md.

## 2026-12-13 kl. 23:58 — SirClaudealot

### Oppgave
Forbered hele frontend-løftet til publisering på main.

### Plan
- Samle den lokale frontenden fra `G10-vaktmatch-ui` og avstem den mot den eldre frontendfinpussen.
- Kjør prosjektkontrollene og åpne produksjonsbygget i Chrome.

### Resultat
`8bca973` samler 24 frontendfiler med toppfelt, vaktkalender, mobilflyt, kandidatkort, søkedialoger og nedlasting av bemanningskontroll. Den eldre finpussens kalendertekst, pekerrespons ved udekket vakt og markering i tvungne farger er med. Den synlige bemanningsoverskriften gir også seksjonen navn for skjermlesere. `d7d6c07` fjerner en antakelse om kalenderens plassering i et 600 piksler høyt vindu. Alle 114 backendtester, 32 frontendtester og 40 nettlesertester besto, sammen med lint og bygg. Ukesoversikten og mobilmenyen ble kontrollert i [den lokale forhåndsvisningen](http://localhost:8012/).

### Åpne punkter
Ingen nye.
