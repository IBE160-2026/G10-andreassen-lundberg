# Egenkontroll mot sensorveiledningen for del 1

*Skrevet: Claude Code (Opus 5.5) · 09.11.2026, på Stians oppdrag. Dette er en
KI-vurdering av repoet mot sensorveiledningen. Det er ikke en karakterprognose
eller en gruppebeslutning.*

Grunnlag: *Sensorveiledning IBE160 – Del 1, applikasjon og prosess (70 %)*,
høst 2026. En lokal kopi ble lest 09.11.2026 og samsvarer med veiledningen
som er gjengitt i [leveringskravene](ibe160-leveringskrav.md#vurdering-og-dokumentasjon-av-ki-bruk).
PDF-en er ikke lagt i repoet. Kontrollert grunnlag er grenen `scrum-19-demoflyt`
etter etterkontrollen samme dag. `main` mangler fortsatt denne grenen.
Oppdateringene under står med nyeste først.

## Oppdatering 14.12.2026

*Skrevet: Claude Code (Opus 5.5) · 14.12.2026, på Odins oppdrag. Kontrollert
grunnlag er `main` på commit `0625f8c`, etter PR #27–#32.*

**Løst siden 13.12:**
- Refleksjonsrapporten (del 2) er levert som `.md` i Wiseflow 14.12.2026.
  Odin leverte den for gruppen. Rapportteksten ligger utenfor repoet, slik
  [leveringskravene](ibe160-leveringskrav.md) beskriver.
- README har fått endelig status og nytt skjermbilde (PR #30).
- Frontendløftet for SCRUM-42 er fullført. Det gjelder riktig bemanningsdag og
  fullversjon fra menyen på mobil, og kalenderkontrollen er tilpasset. Disse
  endringene (`f59e9dc`–`71947e8`) ligger direkte på `main`, uten egen PR.
- Ingen PR står åpen, og CI på `main` er grønn etter PR #32. PR #27–#32 har
  ingen registrert godkjenning i GitHub.

**Førstegangsinstallasjon fra fersk klon (14.12):** `main` på `0625f8c` ble
klonet til en tom mappe på Windows 11. `npm run sjekk` besto alle 10 steg på
103 s: pytest 114, vitest 32 og Playwright 41. `git status` var ren etterpå.

Avgrensning: Jira er ikke kontrollert på nytt i denne oppdateringen. macOS er
ikke prøvd, og KI-forklaringen er ikke prøvd med ekte nøkkel.

**Fortsatt åpent, i prioritert rekkefølge:**
1. Jira: saker som fortsatt står i *In Review* eller *In Progress*, kontrolleres
   mot akseptansekriteriene. SCRUM-1–4 slettes bare etter avklaring mellom
   prosjektadministratorene.
2. Tids- og kallgrensene i FR-19 (PRD §9, spørsmål 3) bekreftes, eller de står
   som åpne i PRD-en.
3. SCRUM-48: en person utenfor prosjektet kjører UJ-1 etter README med
   tidtaking. Det er ikke gjort.
4. Ferdige fjerngrener kan ryddes etter avklaring mellom
   prosjektadministratorene. Sensor bruker `main`, så dette påvirker ikke
   vurderingen direkte.

## Oppdatering 13.12.2026

*Skrevet: Claude Code (Opus 5.5) · 13.12.2026, på Odins oppdrag. Kontrollert
grunnlag er `main` på commit `ce60e77`, etter PR #15–#26.*

**Løst siden 12.12:**
- Alle åpne PR-er er avsluttet. PR #15–#26 er merget, og PR #14 er lukket uten
  merge. Ingen PR står åpen, og CI på `main` er grønn (backend, frontend og
  demo med én kommando). PR #15–#26 har ingen registrert godkjenning i GitHub.
- Omfangsvalgene er tatt inn i PRD §7.2 (PR #19, SCRUM-61). Avbrutt søk er
  beskrevet som avvik i FR-11, og turnusforslaget er et valgfritt demotillegg.
- Modellvalget (PRD §9, spørsmål 3) er avklart av Odin: KI-kjøringen skjer
  lokalt med Ollama, og Claude Haiku 5.5 er et valgfritt oppsett for sensor
  (PR #25). Tids- og kallgrensene i FR-19 er ikke bekreftet. README sier at
  ekte modellsvar fra API-et ikke er stikkprøvd før levering (SCRUM-41).
- SCRUM-49: Fristen 15.12.2026 kl. 15:00 er registrert i PRD-en (PR #24).
- PRD og produktbrief har fått endelig status (PR #22). Rotmappen er ryddet for
  produktbriefmalen, og `.gitignore` er rettet (PR #21).
- Regelsettet har navn og kategori per regel, og historikken har forbehold
  (PR #16, SCRUM-24 og -55). Testsporbarhet for suksessmål og Må-tilfeller er
  dokumentert (PR #20, SCRUM-43).
- Si mer-integrasjonen og det visuelle løftet på mobil og PC er flettet inn
  (PR #25). Morgenvisningen på mobil viser nå en demodag når dagen ikke har
  vakter, for eksempel på søndag (PR #26). Før dette var visningen tom på
  slike dager.
- Testene på `main`: pytest 114, vitest 32 og Playwright 36.

**Førstegangsinstallasjon fra fersk klon (13.12):** `main` på `ac56b69` ble
klonet til en tom mappe på Windows 11. `npm run sjekk` besto alle 10 steg på
120 s, og `git status` var ren etterpå. PR #26 kom senere, og den er kontrollert
med `npm run sjekk` (10 av 10) i arbeidskopien og i CI. CI kjører på Linux, så
Linux er prøvd der.

Avgrensning: Jira er ikke kontrollert på nytt i denne oppdateringen. macOS er
ikke prøvd, og KI-forklaringen er ikke prøvd med ekte nøkkel.

**Valg som står fast:** `technology.md` i arkitekturmappen beskriver fortsatt et
annet prosjekt. Stian bestemte 13.12 at filen skal ligge uendret (kommentaren
på PR #14). Kommentaren i oppdateringen 28.11 om at sensor kan lese den som et
varseltegn, gjelder fortsatt.

**Fortsatt åpent, i prioritert rekkefølge:**
1. Refleksjonsrapporten (del 2) skrives av gruppemedlemmene før fristen.
2. Jira: saker som fortsatt står i *In Review* eller *In Progress*, kontrolleres
   mot akseptansekriteriene. SCRUM-42 får en kontrollkommentar med `ce60e77`.
   SCRUM-1–4 slettes bare etter avklaring mellom prosjektadministratorene.
3. Tids- og kallgrensene i FR-19 (PRD §9, spørsmål 3) bekreftes, eller de står
   som åpne i PRD-en.
4. Ferdige fjerngrener kan ryddes etter avklaring mellom
   prosjektadministratorene. Sensor bruker `main`, så dette påvirker ikke
   vurderingen direkte.

## Oppdatering 12.12.2026

*Skrevet: Claude Code (Opus 5.5) · 12.12.2026, på Stians oppdrag. Kontrollert
grunnlag er `main` på commit `9aa856a`, etter PR #10–#13.*

**Løst siden 03.12:**
- PR #12 og #13 er skrevet fra Odins konto og godkjent av Stian i GitHub 12.12
  før de ble merget. De er de første PR-ene med en registrert gjennomgang.
  PR #1–#11 har ingen registrert gjennomgang.
- Nettlesertestene kjører i GitHub CI (PR #11, SCRUM-43).
- README dokumenterer nøkler og miljøvariabler (PR #13) og status for
  KI-forklaringen (PR #12).
- Avviket i FR-11 om avbrutt søk er registrert i PRD-en (PR #13) og i
  [SCRUM-61](https://stiodi.atlassian.net/browse/SCRUM-61).
- Jira ble kontrollert mot akseptansekriteriene 12.12.
  - SCRUM-20, -28, -37, -42 og -57 er satt til *Done*, med en kontrollkommentar
    som viser til `3e3ac6a`.
  - For SCRUM-42 besto e2e-testene også lokalt i Firefox (13 av 13).
  - Seks saker står i *In Review* (SCRUM-24, -39, -41, -43, -55 og -59). Hver har
    en kommentar om hva som gjenstår.
  - Fordeling uten SCRUM-1–4: 38 *Done*, 6 *In Review*, 7 *In Progress*
    (SCRUM-5–8 og -10–12) og 6 *To Do*. 03.12 sto 15 saker i *In Review*.
- Testene på `main`: pytest 100, vitest 26 og Playwright 13.

**Venter på gjennomgang (ikke på `main`):**
- [PR #14](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/14):
  `technology.md` merkes som ekstern referanse. Filen beholdes.
- [PR #15](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/15):
  disposisjon for refleksjonsrapporten, med lenker til fakta.
- Grenen `scrum-24-55-regelsett-og-historikk` retter det som mangler i SCRUM-24
  og SCRUM-55. Regelsettet får navn, og hver regel får kategori. Historikken
  får et forbehold om at tidligere vaktmønstre ikke beviser at en ny tildeling
  er gjennomførbar.

Avgrensning: Det er ikke gjort en ny installasjon fra fersk klon siden 03.12.
KI-forklaringen er fortsatt ikke prøvd med ekte nøkkel, og macOS og Linux er
ikke prøvd.

**Fortsatt åpent, i prioritert rekkefølge:**
1. Åpne PR-er må gjennomgås og merges før fristen. Det som ikke er på `main`,
   teller ikke (kriterium 1 og 3).
2. To omfangsvalg: avbrutt søk (SCRUM-61) og turnusforslaget, som PRD-en ikke
   beskriver. Alternativene står i
   [beslutningsnotatet](beslutningsnotat-omfang-2026-12-12.md) (kriterium 1 og 2).
3. Odin bekrefter modellen (PRD §9, spørsmål 3). En stikkprøve med ekte nøkkel
   gjøres, eller README og PRD sier tydelig at den ikke er gjort (SCRUM-41).
4. SCRUM-49: skriftlig frist og leveringskanal for refleksjonsrapporten.
5. Refleksjonsrapporten (del 2) skrives av gruppemedlemmene.
6. SCRUM-1–4 er tomme Jira-eksempler. De slettes etter avklaring mellom
   prosjektadministratorene.

## Oppdatering 03.12.2026

*Skrevet: Claude Code (Opus 5.5) · 03.12.2026, på Stians oppdrag. Kontrollert
grunnlag er `main` på commit `3b51b31`, etter PR #7–#9.*

**Løst siden 28.11:**
- KI-sporet (SCRUM-59 → SCRUM-39 → SCRUM-41) er implementert og merget i
  [PR #7](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/7).
  Odins integrasjonsspesifikasjon 01.12
  ([spec-integrer-fjordglott-demoflyt](../_bmad-output/implementation-artifacts/spec-integrer-fjordglott-demoflyt.md))
  beholder dette sporet. Sakene står i *In Review* i Jira.
- Demo og alle kontroller kjøres med én kommando hver (PR #8), og
  Fjordgløtt-demoflyten er integrert (PR #9).
- `App.tsx` er delt i visninger og komponenter (kriterium 5).

**Førstegangsinstallasjon etter README (SCRUM-48):** Fersk klon fra GitHub til
tom mappe. Bare README-kommandoene er brukt. Miljø: Windows 11, Node.js
24.13.1, npm 11.8.0 og uv 0.12.16.

| Steg | Resultat |
|---|---|
| `git clone` | 2 s |
| `npm run demo` | Klar etter ca. 30 s: 111 pakker, 0 sårbarheter, uv valgte CPython 3.12.11. `/` gir appen, og `/api/health` svarer `ok` med regelbasert forklaring uten `.env` |
| Hovedfasit via API (`hovedscenario`, A01/X, grense 0) | P1 gir A02 først (24 → 32 t), P2 gir A03 først, som i README |
| Feil input via API | Ukjent datasett 404, gammel versjon 409, duplisert kriterium 422, søkegrense 5 gir 422 |
| Gjentatt identisk fravær | Idempotent: 200 og ingen dublett |
| `/api/explain` uten nøkkel | `mode: standard` |
| `npm run sjekk` | Alle 10 steg OK på 38 s: pytest 100, vitest 26, ruff, oxlint, typesjekk og bygg, Playwright 13 av 13 |
| `git status` etter kjøringene | Rent, ingen genererte filer utenfor `.gitignore` |

Avgrensning: Mellomlageret for uv og npm var varmt, så tidene er kortere enn på
en helt ren maskin. macOS og Linux er ikke prøvd, og KI-forklaringen er ikke
prøvd med ekte nøkkel.

**Fortsatt åpent, i prioritert rekkefølge:**
1. Ingen av PR #1–#9 har registrert gjennomgang i GitHub, og 15 saker står i
   *In Review*. En gjennomgang mellom gruppemedlemmene med kommentarer i GitHub
   eller Jira, før sakene settes til `Done`, styrker kriterium 1 og 3.
2. Odin bekrefter modell og grenser for KI-forklaringen
   ([PRD §9](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md),
   spørsmål 3). Deretter kan PRD-en få endelig status.
3. Stikkprøve av ekte modellforklaringer (SCRUM-41, akseptansekriterium 2),
   eller en tydelig avgrensning i README og PRD om at den ikke er gjort.
4. `technology.md` i arkitekturmappen beskriver fortsatt et annet prosjekt.
   Den må avklares med faglærer (kriterium 1 og 7).
5. SCRUM-49: skriftlig frist og leveringskanal for refleksjonsrapporten.
6. SCRUM-1–4 er tomme Jira-eksempler. De slettes etter avklaring mellom
   prosjektadministratorene.

## Oppdatering 28.11.2026

*Skrevet: Claude Code (Opus 5.5) · 28.11.2026, på Stians oppdrag. Kontrollert
grunnlag er `main` på commit `190fc44`.*

**Løst siden 09.11:**
- `scrum-19-demoflyt` er merget til `main` gjennom PR #5 (09.11). Sensor ser
  dermed appen. PR-en ble merget uten en registrert gjennomgang i GitHub.
- README har skjermbilde.

**Førstegangsinstallasjon etter README (SCRUM-48):** Repoet ble klonet på nytt
fra GitHub til en tom mappe, og README-kommandoene ble kjørt uten andre steg.
Miljø: Windows 11, Node.js 24.13.1, npm 11.8.0, uv 0.12.16 og Python 3.14.0.

| Steg | Resultat |
|---|---|
| `git clone` | 2 s |
| `uv sync` i `backend/` | Ferdig etter 4 s totalt |
| `npm install` i `frontend/` | Ferdig etter 12 s totalt, 0 sårbarheter |
| Backend på port 8000 | `/api/health` svarer `ok` med regelbasert forklaring, uten `.env` |
| Frontend på port 5173 | Siden lastes (200), og `/api` videresendes til backend |
| Hovedfasit via API (grense 0) | P1 gir A02 først, P2 gir A03 først, som i README |
| Feil input via API | Ukjent datasett 404, gammel versjon 409, ugyldig forespørsel 422 |
| `uv run pytest` og `npm test` | 70 og 24 tester bestått |
| `ruff check`, `ruff format --check`, `npm run lint`, `npm run build` | Alle bestått (kjørt i arbeidskopien på samme commit) |

Avgrensning: maskinen er ikke helt ren. `uv` og npm hadde mellomlagrede pakker,
så tidene er kortere enn en førstegangsinstallasjon uten mellomlager.
Installasjon av Node, Python og uv inngår ikke i tiden. Til sammen ligger
installasjonen godt innenfor 20 minutter (NFR-1, SM-3). Kommandoene i README
er også kjørt i Git Bash, og README har nå egne Bash-kommandoer for tester og
kontroller. macOS og Linux er ikke prøvd.

**Nye funn:**
- **`_bmad-output/planning-artifacts/architecture/technology.md`** ble lagt inn
  av faglærer 12.11 (commit `190fc44`). Den beskriver et annet prosjekt
  («pytagoras-website-v2», Next.js, Postgres og Stripe), ikke VaktMatch.
  Sensorveiledningen nevner planleggingsdokumenter som beskriver en annen app,
  som et varseltegn. Det bør avklares med faglærer om filen er et eksempel til
  gruppen eller lagt inn ved en feil. Deretter bør den enten merkes tydelig som
  ekstern referanse eller fjernes. Filen er ikke endret her, fordi sletting
  skal koordineres.
- **Faglærers tilbakemelding på PRD-en (12.11)** er fulgt opp i
  [oppfølgingsdokumentet](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/tilbakemelding-prd-oppfolging.md).
  Rettelsene som bare gjør kravene tydeligere, er gjort. Kuttlinjen i Må, tallene
  for KI-kontrollen og omskrivingen av beslutningssporene krever en beslutning.

**Fortsatt åpent, i prioritert rekkefølge:**
1. KI-sporet SCRUM-59 → SCRUM-39 → SCRUM-41 er ikke startet (kriterium 2). Hvis
   det ikke rekker fristen, må FR-18 flyttes og README og PRD forklare hvorfor
   (se forslaget til kuttlinje i oppfølgingsdokumentet).
2. Tolv saker står i *In Review*. PR #5 har ingen registrert gjennomgang. En
   gjennomgang mellom gruppemedlemmene med kommentarer i Jira eller GitHub ville
   styrke sporet etter kodegjennomgang (kriterium 1 og 3).
3. Avklar `technology.md` med faglærer (kriterium 1 og 7).
4. SCRUM-49: skriftlig frist, «delvurdering 3» og formell godkjenningsstatus.
5. Småryddingen under kriterium 7 og oppdelingen av `App.tsx` under
   kriterium 5 er fortsatt ikke avklart med Odin.

## Læringspunkt til evalueringen 30.11.2026

*Sammenligning og forslag ved Codex, på oppdrag fra Odin.*

Parallelt arbeid ga prosjektet en KI-forklaring på `main` og en lokal demo med
mobilkalender og raskt fravær. Begge grenene endret `/api/explain`, deler av
fraværsflyten og nettlesertestene. En prøvesammenslåing med `git merge-tree`
viste konflikter i seks frontendfiler, seks backendfiler og fem dokumentasjons-
og loggfiler. Ved å flytte demokommandoene separat ble konfliktene avgrenset
til CI-oppsettet og backendkonfigurasjonen. Kalenderen og hurtigfraværet må
tilpasses visningene på `main`.

Forslag til neste prosjektøkt med parallelt arbeid er å avklare felles
API-kontrakter tidlig og bruke mindre pull requests. Det gir mulighet til å
oppdage overlapp før endringene avhenger av hverandre. Sammenligningen brukte
den lokale demogrenen på commit `c3784b7bd992594d7c0875ef53ed1485ebba483d`
og `main` på `b6c25236f7d6282c371449685d910d7d3efa3476`.
[PR #7](https://github.com/IBE160-2026/G10-andreassen-lundberg/pull/7)
viser KI- og komponentarbeidet som ble flettet inn.

## Kriterier og vekt

| Nr. | Kriterium | Vekt | Hva sensor gjør konkret |
|---|---|---|---|
| 1 | Prosess og KI-styring | 30 % | Følger spor fra BMAD-plan til kode: commits, prompter, iterasjoner, beslutninger, PR-er og issues |
| 2 | Funksjonalitet og omfang | 20 % | Kjører kjerneflytene fra product brief og README, også feil input og gjentatte handlinger |
| 3 | Kvalitetssikring og testing | 15 % | Kjører testene etter README og ser etter spor av gjennomgang og rettede KI-feil |
| 4 | Design og brukeropplevelse | 10 % | Ser på konsistens, tilbakemeldinger, tilgjengelighet, skjermstørrelser og designspor |
| 5 | Kodekvalitet og arkitektur | 10 % | Stikkprøver koden mot beskrevet arkitektur; ser etter duplisering og død kode |
| 6 | README og kjørbarhet | 10 % | Installerer på en ren maskin, kun etter README, i inntil 15–20 minutter |
| 7 | Ryddighet i repoet | 5 % | Ser etter `.gitignore`, hemmeligheter, byggartefakter og løse filer |

Delkarakteren er et vektet snitt (A = 5 … F = 0). Grensene er A ≥ 4,5,
B ≥ 3,5, C ≥ 2,5, D ≥ 1,5 og E ≥ 0,5. Sensor kloner repoet i `IBE160-2026`
og bruker siste commit før fristen. Det som ikke er merget eller pushet da,
teller ikke.

## Status per kriterium

### 1. Prosess og KI-styring (30 %)

**Sterkt:** BMAD-sporet er brukt og oppdatert over tid: product brief med
[endringslogg](productbrief-endringslogg.md), PRD, UX, arkitektur og spesifikasjoner
per sak i `_bmad-output/`. I tillegg finnes [`.memlog.md`](../.memlog.md),
sesjonslogger i `.logs/` og Jira-nøkler i commit-meldingene. Det finnes
konkrete eksempler på at KI-forslag er kritisert og rettet. Gjennomgangen
09.11 fant elleve feil, og alle er rettet med tester som er kontrollert ved
mutasjon (se [etterkontrollen](../_bmad-output/implementation-artifacts/review-status-2026-11-09.md#etterkontroll-09112026)).

**Risiko:**
- Commit `14b187d` (08.11) legger inn 15 757 linjer i 49 filer på én gang.
  Sensorveiledningen nevner store enkeltcommits som varseltegn. Historikken
  omskrives ikke. Spesifikasjonen og kontrollrapporten forklarer hva commiten
  inneholder, og senere arbeid bør komme i små commits.
- Commitene er ujevnt fordelt over tid: 25 commits 31.10, og ingen mellom
  01.11 og 05.11. Veiledningen sier at ujevn fordeling alene ikke gir trekk.
- 27 commits ligger på `scrum-19-demoflyt` uten PR. PR-er med CI og
  gjennomgang er nettopp det sensor ser etter under arbeidsflyt.
- Stian har få commits i eget navn (9 av 78) og ingen egen `.logs/`-mappe før
  09.11. Veiledningen sier at commit-statistikk alene ikke gir trekk. Del 2
  har en personlig refleksjon for hvert medlem.

### 2. Funksjonalitet og omfang (20 %)

**Sterkt:** Den regelbaserte kjerneflyten kan kjøres fra start til slutt:
fravær, direkte erstatning eller én flytting, R1–R5, P1/P2, kostnad, valg og
simulerte svar, og nye data. Den fungerer på elleve datasett, også med feil
input og gjentatte handlinger.

**Største gap:** Product brief og PRD lover KI-forklaringer. Appen gir i dag
bare regelbaserte standardforklaringer
([SCRUM-59](https://stiodi.atlassian.net/browse/SCRUM-59) →
[SCRUM-39](https://stiodi.atlassian.net/browse/SCRUM-39) →
[SCRUM-41](https://stiodi.atlassian.net/browse/SCRUM-41)). Kriteriet ser også
etter om utelatt omfang er begrunnet. Hvis KI-sporet ikke rekker fristen, må
README og PRD si det tydelig og forklare hvorfor.

### 3. Kvalitetssikring og testing (15 %)

**Sterkt:** 70 backendtester og 24 frontendtester tester fasit og
grensetilfeller, ikke trivialiteter. Nettleserkontroll mot den faktiske appen
er gjort i tre motorer. Mutasjonskontroll viser at testene fanger kjente feil,
og CI kjører på hver PR.

**Gap:** Nettleserkontrollen ligger i `_bmad-output/` og kjøres ikke i CI.
Grenen har heller ikke kjørt PR-CI ennå.

### 4. Design og brukeropplevelse (10 %)

**Sterkt:** UX-spesifikasjon og klikkbar prototype (SCRUM-47). Appen har
konsistent visuelt uttrykk, norske feilmeldinger med gjenforsøk, tastatur og
fokusstyring, axe-pass og fungerer på 360 px.

**Gap:** Ingen manuell skjermlesertest og ingen brukertest
([SCRUM-45](https://stiodi.atlassian.net/browse/SCRUM-45) er valgfri).

### 5. Kodekvalitet og arkitektur (10 %)

**Sterkt:** Ansvarsgrensene er tydelige (`rules/` er ren beregning, `api/`
håndterer HTTP og `frontend/src/api.ts` samler HTTP-kallene) og samsvarer med
[arkitekturen](arkitektur.md). Linter og formatterer kjører i CI.

**Risiko:** `frontend/src/App.tsx` samler hele grensesnittet i én komponent
på rundt 420 linjer med svært lange JSX-linjer. Det er lesbart, men tett.
`engine.py` har noen lange funksjoner (`control_person`, `evaluate`). Det bør
vurderes å dele ut visninger (uke, fravær, alternativer, detalj, valg, data)
i egne komponenter når KI-sporet uansett endrer detaljvisningen.

### 6. README og kjørbarhet (10 %)

**Sterkt:** README har prosjektspesifikk beskrivelse, forutsetninger med
versjoner, kopierbare kommandoer, testkommandoer, `.env.example`, en
demoflyt-gjennomgang med datasettabell, mappeoversikt og lenker.

**Gap:**
- Node 24 og en ny brukers installasjon på under 20 minutter er ikke
  verifisert ([SCRUM-48](https://stiodi.atlassian.net/browse/SCRUM-48)).
- README mangler skjermbilde. Det er lagt til i samme omgang som denne
  kontrollen.
- Kommandoene i README er skrevet for PowerShell, med `Push-Location`. Sensor
  på macOS eller Linux må oversette dem selv. Bash-varianter bør vurderes.

### 7. Ryddighet i repoet (5 %)

**Sterkt:** `.gitignore` holder `node_modules`, `.venv`, `dist` og `.env` ute.
Ingen hemmeligheter ble funnet i et søk etter vanlige nøkkelmønstre 09.11.
Ingen byggartefakter er sporet.

**Mindre punkter:**
- `product-brief-template.md` i roten er en mal, ikke prosjektinnhold.
- `.gitignore` starter med overskriften «Next.js», som ikke brukes.
- `_bmad-output/…/ux-designs/…/.working/` har arbeids-PNG-er fra prototypen.

Disse punktene er ikke ryddet her. Sletting skal koordineres etter
[AGENTS.md](../AGENTS.md#robust-bruk-av-jira).

## Prioritert før fristen (forslag)

1. Merge `scrum-19-demoflyt` til `main` gjennom en PR med grønn CI og
   gjennomgang. Ellers ser sensor ikke appen (kriterium 1, 2, 3 og 6).
2. Fullfør eller begrunn KI-sporet: SCRUM-59, SCRUM-39 og SCRUM-41
   (kriterium 2).
3. Gjennomfør en dokumentert førstegangsinstallasjon med Node 24 etter README,
   og lukk SCRUM-48 (kriterium 6).
4. Fortsett med små, beskrivende commits og PR-er per sak (kriterium 1).
5. Avklar skriftlig fristen, «delvurdering 3» og godkjenningsstatusen
   (SCRUM-49).
6. Vurder småryddingen under kriterium 7 og oppdeling av `App.tsx`
   (kriterium 5 og 7).
