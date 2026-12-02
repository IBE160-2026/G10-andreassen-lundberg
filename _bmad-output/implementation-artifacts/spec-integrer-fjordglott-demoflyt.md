---
title: 'Integrer Fjordgløtt-demoflyten'
type: 'feature'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
baseline_commit: '0fae94d0bf4c7e5193cb2b4786a851dfc505566f'
context: ['{project-root}/AGENTS.md', '{project-root}/docs/api-demoflyt.md', '{project-root}/docs/arkitektur.md']
---

<frozen-after-approval reason="Oppdraget fra Odin 01.12.2026">

## Intensjon

Flytt Fjordgløtt, mobilkalender, raskt vaktfravær og det valgfrie
turnusforsøket til en testbar integrasjonsgren fra `main`. Fjordgløtt er
startscenarioet. En ferdig plan og et forhåndsvist, valgt ukeutkast gir
inngang til samme fraværsflyt.

## Avgrensning

Planforslaget gjelder framtidige vakter i én syntetisk demouke. Låser,
historikk og kildefravær bevares. Anrop og svar simuleres i fanen.
Behold håndregnet fasit, hovedgrenens regelkontroll, KI-handlingen
«Forklar forskjellen» og tilhørende API-kontrakt. Ingen ekstern publisering
i implementeringen.

</frozen-after-approval>

## Kodekart

Arbeid fra repoets rot på integrasjonsgrenen. Lokal
kilde er `c3784b7bd992594d7c0875ef53ed1485ebba483d`. Bruk
`git show <rev>:<path>` og `git restore --source=<rev> -- <nye filer>`
i arbeidsroten. Ikke bytt ut hele App, regelmotoren eller KI-sporet.

- `backend/data` har tre nye Fjordgløtt-JSON-filer og en generator på
  kildegrenen. Flytt disse filene. Generatoren trenger den syntetiske
  navnemappingen fra lokal `generate_demo.py`. Bevar eldre kontrollfiler.
- `rules/roster.py` kan gjenbruke `control_person`, `week_hours` og
  `active_plan` fra main. API-laget kan løse den virtuelle ID-en
  `fjordglott-generert` fra `fjordglott` for state, evaluering, forklaring
  og sammenligning. Både kildeinnhold og utkast skal gi stabil versjon.
  Hold datalaget uavhengig av regelmotoren. Katalogen skal kun vise de
  forhåndslagde datasettene. Reserver den virtuelle ID-en mot kollisjoner.
- Flytt `WeekCalendar.tsx`, `calendarDates.ts` og relevant CSS. Bruk
  kalenderen i `WeekView` og som startvaktvelger i `AbsenceView`. Behold
  fokus ved skjemafeil og bred kalender på desktop med full arbeidsbredde.
  Gjenbruk `App.tsx` sin asynkrone øktlogikk og eksisterende visninger.
- Ved raskt fravær bruk dekning fra simuleringssvaret straks. Start
  direkte søk med oppdatert grunnlag, grense 0 og gjeldende kriterier.
  Oppdater øvrige kalenderkontroller separat uten overskriving av et
  nyere grunnlag. Ved søkefeil gjenta søket uten å registrere fraværet
  på nytt. Bruk eksisterende valg/svar og basisnøkler for «Ring nå».
  Vis kort regelbasert forklaring i kortet, og behold eksplisitt KI-oppkall
  fra detaljvisningen. Avslag kan gi neste beståtte direkte alternativ.
- For testsuiten er `frontend/e2e/demoflyt.spec.ts` hovedfilen.
  Velg `hovedscenario` via Datagrunnlag i fasittestene. Behold direkte
  oppstart i tastaturtesten. Kildegrenen har to nettlesertester for
  fravær fra ferdig/generert plan. Overfør relevante forventninger og
  behold bare dette ene Playwright-oppsettet.

## Oppgaver og akseptanse

- [x] Legg til datasettene og ukegeneratoren med API-sti, versjonskontroll
  og backendtester for generering og videre bruk.
- [x] Integrer mobilkalender, utkastforhåndsvisning, hurtigfravær og
  anropssimulering i eksisterende visninger.
- [x] Tilpass fasittestene og legg til nettlesertester for begge
  innganger, søk før ventende kalenderoppdatering og KI på forespørsel.
- [x] Oppdater README, API- og arkitekturbeskrivelsen. Bevar faglærerens
  PRD-avgrensning. Bruk Fjordgløtt-veiledningen fra kilden som grunnlag.

- Gitt Fjordgløtt ved oppstart, når en vakt åpnes fra mobilkalenderen og
  fravær markeres, vises en bestått, direkte erstatter hvis en finnes.
  Et anrop kan simuleres før et separat kalender- eller KI-svar.
- Gitt et turnusforslag, når planen forhåndsvises og velges, brukes den
  versjonerte planen i den samme fraværsflyten. Ved manglende direkte
  forslag kan brukeren undersøke andre alternativer med grense 1.
- Gitt håndregnet fasit, når grense 0 og P1/P2 prøves, beholder eksisterende
  tester de samme resultatene og KI-endepunktet svarer som før.

## Gjennomføringsnotater

- Viderefører datagrunnlaget fra `aa38cabea3fe821b91c8e94bdacebb4252fd87fc`,
  kalenderen fra `cdaae68ee0ed062644fe6cd27f30d49279c54078` og fraværs-
  og turnusforsøket fra `5e17e9f7f01e05ae881ba431b119783823145d33`.
- Regelmotoren, KI-implementeringen og kontrollscenarioene fra `main`
  inngår i den nye demoflyten. Kortforklaringen vises fra regelresultatet.
- Turnusforslaget beholder en stabil versjon basert på kilde og utkast.
  Begge datageneratorene ble kontrollert i midlertidige mapper.
- Node 24.22.2 og Chromium: alle ti steg i `npm run sjekk` besto.
  99 backendtester, 25 frontendtester og 12 nettlesertester.

## Gjennomgang

| Funn | Vurdering og grunnlag |
|---|---|
| Ny rangering etter kontakt | Middels. En simulert aksept ble etterfulgt av et nytt ringeforslag ved bytte fra P1 til P2. |
| Utdatert ukeutkast | Middels. Ved 409 sendte «Prøv igjen» samme versjon. |
| Søk utenfor omfang | Middels. Ved to udekkede plasser avviste begge grensene søket. Hurtigflyten må vise søkestatus. |
| Ringekort på liten skjerm | Middels. Ved 390 × 600 lå handlingen under grunnlagspanelet etter søket. |
| Søkehandling fra kalenderen | Middels. Knappen åpnet alternativvisningen uten å vurdere valgt vakt. |
| Valg mellom flere ansatte | Lav. Personbytte kunne endre startvakten selv om begge var tildelt den. |
| Synlig låsestatus | Middels. Kalenderen viste bare enkelte ulåste tildelinger. |
| Kildeversjon og navn i forhåndsvisning | Middels. Serveren kunne bruke nyere kilde mens kortet brukte gamle personnavn. |
| Lokal, trinnvis bemanning | Lav. Et konstruert scenario ga et hull som en annen fordeling kunne dekket. Påvirker ordlyden i forhåndsvisningen og dokumentasjonen. |
| Navn i økthistorikken | Lav. Visningen falt tilbake til datasettlokal ID ved datasettbytte. |
| Lokal sti i spesifikasjonen | Lav. Fastsatt arbeidsrot var maskinspesifikk. |
| Tidlige kalenderår | Lav. Fire sifre må bevares ved kalenderformatering. |
| Identifisering av vakter | Lav. Samtidige vakter med samme kompetanse må kunne skilles visuelt. |
| Dagvalg i mobiltesten | Middels. Oppstart på allerede valgt dag verifiserte ikke dagbytte. |
| Startvaktvalg i mobiltesten | Middels. Forhåndsvalgt vakt verifiserte ikke aktivt bytte av startvakt. |
| Sen kalenderoppdatering | Middels. Testen kontrollerte navnet på nytt grunnlag, men manglet observasjon av regelkontrollfeltet. |
| Versjonsavvisning i frontendtesten | Middels. En fersk forhåndsvisning verifiserte ikke avvisning av et foreldet utkast. |
| Datasammenligning fra ukeutkast | Middels. API-testen brukte det genererte datasettet bare som neste datasett. |
| Tidsavgrensning mot lås i turnustest | Middels. Alle historiske tildelinger i fiksturen var låste. |
| Utkast som del av versjonsgrunnlaget | Middels. Stabil kildetest kunne passere selv om endrede utkast beholdt samme versjon. |
| Fjordgløtt v1.1 og v1.2 | Middels. Katalogtesten kontrollerte metadata, mens vikarens rangering og dekning etter kildeoppdatering var uprøvd. |

Funnet om den trinnvise generatoren er håndtert i planforhåndsvisningen og
arkitekturen. De øvrige funnene ble rettet i visning, datavalidering eller test.
Etter rettelsene besto alle ti kontrollsteg med 100 backendtester, 26
frontendtester og 13 Chromium-tester. Den ferdigbygde demoen ble også prøvd
ved 390 px med generert plan, simulert fravær, anrop og aksept.

## Verifisering

Kjør `npm run sjekk` med Node 24 og Chromium. Kjør om nødvendig
`npm.cmd exec --yes --package node@24 -- npm run sjekk` på Windows.
