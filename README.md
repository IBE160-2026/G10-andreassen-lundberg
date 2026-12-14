# G10 — Claude's disipler

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Gruppen har valgt **VaktMatch**, en webapp for å sammenligne bemanningsalternativer
ved et udekket skift. Repoet inneholder produktgrunnlaget, BMAD-oppsettet og en
kjørbar lokal demoflyt for appen (se [Kjør demoen](#kjør-demoen)).

![VaktMatch sammenligner to kontrollerte erstattere for et udekket skift, med regelstatus, timer, hvile og kostnadsanslag](docs/bilder/vaktmatch-alternativer.png)

*Skjermbilde fra lokal kjøring 14.12.2026 med syntetiske data (hovedscenarioet, søkegrense 0).*

## Kjør demoen

Appen kjøres lokalt og trenger ingen konto, database eller KI-nøkkel; se
[Nøkler og miljøvariabler](#nøkler-og-miljøvariabler). Standarddemoen viser
[regelbaserte forklaringer](#forklaringer-i-demoen).

**Forutsetninger:** Node.js 24 med npm og [uv](https://docs.astral.sh/uv/) 0.5
eller nyere. uv bruker Python 3.12 eller nyere og laster ned en egen Python-versjon
hvis maskinen mangler en som passer.

Fra repoets rot:

```sh
npm run demo
```

Kommandoen installerer frontendavhengighetene, bygger frontenden og starter
backend. Når terminalen viser `Uvicorn running on http://127.0.0.1:8000`, åpner du
<http://localhost:8000>. Backend serverer både appen og API-et på samme port. Stopp
med `Ctrl+C`. Fortsett med [Prøv demoflyten](#prøv-demoflyten).

- Stopper PowerShell `npm` med `UnauthorizedAccess` («running scripts is disabled»),
  bruker du `npm.cmd run demo`.
- Er port 8000 opptatt, kan du velge en annen port med for eksempel
  `npm run demo -- --port 8001` og åpne <http://localhost:8001>.

### Kjør alle kontroller

Stopp Vite i denne arbeidsmappen før du kjører hele kontrollen. På Windows kan
den kjørende serveren låse filer som `npm ci` skal erstatte. Fra repoets rot:

```sh
npm run sjekk
```

Kommandoen kjører backendtestene (pytest), ruff, frontendlint, frontendtestene
(vitest), typesjekk og bygg. Til slutt kjøres nettlesertestene (Playwright), som går
gjennom demoflyten i Chromium. Nettleseren lastes ned første gang. Alle steg
kjøres selv om ett feiler, og til slutt vises en oversikt med `OK`, `FEILET` eller
`IKKE KJØRT` per steg. Nettlesertestene bruker port 8110 og 5190 og hoppes over
hvis en av dem er opptatt. Du kan velge andre porter med `E2E_API_PORT` og
`E2E_WEB_PORT`. På Linux kan Chromium trenge systempakker. Kjør i så fall
`npx playwright install --with-deps chromium` fra `frontend/`.

Hvis PowerShell blokkerer `npm`, bruk `npm.cmd run sjekk`.

## Kom i gang (utviklingsoppsett)

For utvikling startes backend og frontend hver for seg, slik at endringer i
frontenden vises med en gang. Her trengs Python 3.12 eller nyere i tillegg.

Start backend i én terminal (fra repoets rot):

```powershell
cd backend
uv sync
uv run uvicorn vaktmatch.main:app --reload --port 8000
```

Start frontend i en annen terminal:

```powershell
cd frontend
npm install
npm run dev
```

Åpne <http://localhost:5173>. API-dokumentasjonen ligger på
<http://localhost:8000/docs>.

Frontend oppdateres automatisk når du endrer filer i `frontend/src/`.
Hvis backend kjører på en annen port, sett `VAKTMATCH_API_URL` i terminalen
som starter Vite, for eksempel `$env:VAKTMATCH_API_URL='http://127.0.0.1:18184'`
i PowerShell. Dette styrer Vites lokale API-proxy.

**Tester og kontroller:**

```powershell
Push-Location backend
uv run pytest
uv run ruff check .
uv run ruff format --check .
Pop-Location
Push-Location frontend
npm test
npm run lint
npm run build
Pop-Location
```

Samme kontroller i Bash (macOS, Linux eller Git Bash på Windows), fra repoets rot:

```bash
(cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check .)
(cd frontend && npm test && npm run lint && npm run build)
```

Oppstartskommandoene over virker også i Bash.

**Ende-til-ende-tester (valgfritt):** Playwright kjører demoflyten i README mot
faktisk backend og frontend. Testene starter egne servere på port 8110 og 5190,
så de kan kjøres mens utviklingsserverne er i gang. Første gang må nettleseren
lastes ned (om lag 110 MB):

```bash
cd frontend
npm run e2e:install
npm run e2e
```

Testene ligger i [`frontend/e2e/`](frontend/e2e/demoflyt.spec.ts) og er holdt
utenfor `npm test`, fordi de krever nettleser og kjørende backend.

**Miljøvariabler:** alle er valgfrie; se [Nøkler og miljøvariabler](#nøkler-og-miljøvariabler).

### Nøkler og miljøvariabler

**Det trengs ingen API-nøkler, tokens, kontoer eller database** for å kjøre
demoen, utviklingsoppsettet, testene eller CI. Uten modellinnstillinger bruker
appen regelbaserte forklaringer. Nøkler leses av backend. Testene av eksterne
modellkall bruker simulerte modeller.

Prosjektets KI-kjøring skjer lokalt med Ollama. Vi har prøvd «Si mer» med
Gemma 3 12B. Sensor og andre kan kjøre demoen nøkkelfritt eller aktivere
Claude Haiku 5.5 for «Forklar forskjellen» med egen Anthropic-tilkobling.
Se [modellguiden](docs/modelltilkobling.md) for begge oppsettene.

| Variabel | Påkrevd | Standard | Hemmelig | Formål |
|---|---|---|---|---|
| `VAKTMATCH_LLM_PROVIDER` | Bare for KI-forklaring | tom | Nei | Sett til `anthropic` for å slå på KI-forklaring. Annen verdi gir regelbasert forklaring. |
| `VAKTMATCH_LLM_API_KEY` (eller `ANTHROPIC_API_KEY`) | Ved Anthropic | tom | **Ja** | Backendnøkkel til Anthropic. |
| `VAKTMATCH_LLM_MODEL` | Nei | `claude-haiku-5-5` | Nei | Modellen som brukes. |
| `VAKTMATCH_LLM_TIMEOUT_SECONDS` | Nei | `10` | Nei | Tidsavbrudd per modellkall (FR-19). |
| `VAKTMATCH_LLM_MAX_CALLS_PER_SESSION` | Nei | `20` | Nei | Høyst antall KI-kall per nettleserøkt (FR-19). |
| `VAKTMATCH_EXPLANATION_ADAPTER` | Nei | `standard` | Nei | Sett `chat-completions` for å bruke modell i «Si mer». |
| `VAKTMATCH_EXPLANATION_BASE_URL` | Nei | `http://127.0.0.1:11434/v1` | Nei | Modellserverens baseadresse. |
| `VAKTMATCH_EXPLANATION_MODEL` | Ved `chat-completions` | tom | Nei | Modellnavnet på serveren, for eksempel `gemma3:12b`. |
| `VAKTMATCH_EXPLANATION_API_KEY` | Ved en Chat Completions-tjeneste med nøkkelkrav | tom | **Ja** | Backendnøkkel til «Si mer». |
| `VAKTMATCH_EXPLANATION_TIMEOUT_SECONDS` | Nei | `8` | Nei | Tidsgrense for «Si mer», høyst 12 sekunder. |
| `VAKTMATCH_EXPLANATION_MAX_TOKENS` | Nei | `500` | Nei | Svargrense for Chat Completions. |
| `VAKTMATCH_DATA_DIR` | Nei | `backend/data/datasets` | Nei | Annen mappe for demodatasett. |
| `VAKTMATCH_STATIC_DIR` | Nei | `frontend/dist` | Nei | Ferdigbygd frontend som backend serverer på `/`. |
| `VAKTMATCH_CORS_ORIGINS` | Nei | `["http://localhost:5173"]` | Nei | Tillatte nettleseropprinnelser som JSON-liste. |

For valgfri modelltilkobling kan du kopiere [`backend/.env.example`](backend/.env.example) til
`backend/.env` (både `npm run demo` og utviklingsoppsettet starter backend fra
`backend/`), eller sett variablene i terminalen. `.env` er ignorert av Git og
skal aldri committes. Nøkler skal heller ikke ligge i frontend, skjermbilder,
logger eller kontrollrapporter.

### Prøv demoflyten

1. VaktMatch åpner inneværende ukes vaktkalender for [Fjordgløtt driftssenter](docs/fjordglott-driftssenter.md).
   Åpne «Si mer» under «Forklaring av ukeplanen». Velg onsdag i kalenderen hvis
   bare én dag vises. På driftsvakten kl. 07–15 velger du «Åpne fravær» for
   Maja Solvik. Med «Vis mobilvisning» kan du prøve morgenflyten fra PC og bytte
   tilbake til fullversjonen.
2. Velg «Simuler fravær og søk». Bemanningen går fra 2 av 2 til 1 av 2, og
   appen søker direkte med grense **0**. Med P1 kommer Amira Bakke først.
   Velg «Si mer» for å se kontrollgrunnlaget.
   Bruk «Ring nå» og «Registrer svar» for å simulere anrop og svar i fanen.
3. Åpne et alternativ for å se kontroll, timer, hvile og kostnad. Velg
   «Forklar forskjellen» hvis du vil be om en sammenligning. Med grense **1**
   kan søket også undersøke én omfordeling.
4. Vil du prøve et generert ukeutkast, velger du «Lag turnusforslag» i
   ukesoversikten før du simulerer fravær. Se gjennom tildelingene og velg
   «Bruk ukeplan i demoen». Bruk samme fraværsflyt fra utkastets kalender.

På mobil åpner **På jobb i dag** med dagens Fjordgløtt-bemanning. Trykk på
navnet til den som er borte. Velg vakt hvis personen har flere i dag. **Meld
fravær og finn erstatter** oppdaterer bemanningen i demoen og viser et direkte
forslag over samme liste. Oppstarten bruker dagens dato i Oslo kl. 06.30 som
simulert vurderingstid. Har Fjordgløtt ingen vakter i dag (søndag), viser mobilen
samme demodag som fullversjonen og sier det i en melding. For å bytte
prioritering eller sammenligne alternativer på telefon, velg **Meny → Åpne
fullversjon**. Bruk **Tilbake til morgenvisning** for å gå tilbake. Velg
**Fjordgløtt · dagens plan** under **Datagrunnlag** i fullversjonen hvis et
fravær krever vurdering av omfordeling. Hver visning har sin egen lokale demoøkt.

For å prøve et udekket skift velger du «S2: ingen direkte erstatter» i
«Datagrunnlag», forhåndsviser endringene og laster inn. Velg så
«Registrer fravær» → «Simuler fravær og søk» → «Si mer».

For den håndregnede fasiten velger du «To direkte alternativer»
(`hovedscenario`) i «Datagrunnlag», forhåndsviser og laster inn. Velg
«Registrer fravær» for A01 og X, deretter «Simuler uten søk» og «Finn alternativer»
med grense **0**. P1 gir A02 (24 → 32 t) først og bare P2 gir A03 (32 → 40 t)
først. Øvrige funn viser blant annet A05s hvileavvik og V01s ukjente
tilgjengelighet. Tidligere valg og svar beholdes som økthistorikk ved
datasettbytte.

| Datasett | Hva det demonstrerer |
|---|---|
| Fjordgløtt | Startplan med to ringevikarer, bekreftelse for Lea og oppdatert bemanning med kildeført fravær. |
| To direkte alternativer | Hovedfasit, konkrete uke-1–4-vakter og nabovakter i uke 6. |
| Én flytting: B til X, C til Y | Velg A/X. Grense 0 har ingen beståtte; grense 1 dekker begge vakter. B og C må begge akseptere i simuleringen. |
| Én flytting uten erstatter på Y | Delvis dekning og konkrete kontroller av mulige erstattere på Y. |
| S3: V01 mangler tilgjengelighet / S3: V01 komplettert | A02/A03 forblir utilgjengelige; bare den oppgitte tilgjengeligheten kompletteres. |
| Oppdatert plan: A03 dekker X | En separat kildeoppdatering viser A03 på X, kildeført fravær for A01 og ny syntetisk sats. |
| Ny versjon, uendret innhold | Ingen innholdsendringer, men nytt vurderingsgrunnlag og ingen arvet aksept. |
| S2, S4 og S5 | Ingen direkte beståtte, lik rang og manglende P2-grunnlag. |

Personer, historikkopplysninger og satser er syntetiske. Codex konstruerte de
opprinnelige kontrollscenarioene på Odins mandat 08.11.2026. Fullversjonen av
Fjordgløtt bruker onsdag kl. 06.30 i den viste uka som simulert vurderingstid.
Kontrollscenarioene har faste datoer.
Kildeplan og datasettfiler er uendret gjennom API-et. Lukking
av fanen avslutter økten; det brukes ingen varig lagring eller ekte utsending.

### Forklaringer i demoen

Åpne et alternativ for å se «Standardforklaring» fra regelresultatet. Med
«Forklar forskjellen» får du en sammenligning med det øverst rangerte
alternativet. I standarddemoen vises den som «Standard sammenligning · KI er
ikke tilgjengelig». Med en konfigurert modell vises «KI-forklaring · generert av
språkmodell» når svaret består appens kontroller. Ved feil, tidsavbrudd eller
avvist modellsvar vises den regelbaserte sammenligningen. Regelmotoren beregner
status, rangering og kostnadsanslag. Brukeren velger alternativet.

**Teststatus.** [Nettlesertestene](frontend/e2e/demoflyt.spec.ts) sjekker at
sammenligningen virker uten KI-nøkkel. [Backendtestene](backend/tests/test_llm_explain.py)
bruker en simulert Anthropic-klient og dekker gyldige og forkastede svar,
modellfeil og tidsavbrudd. Ekte modellsvar fra API-et er ikke stikkprøvd før levering; dette er en avgrensning i FR-18 (PRD §4.5).

**Valgfri modelltilkobling.** Sett `VAKTMATCH_LLM_PROVIDER=anthropic` og
`VAKTMATCH_LLM_API_KEY` (eller `ANTHROPIC_API_KEY`) som beskrevet i
[Nøkler og miljøvariabler](#nøkler-og-miljøvariabler), og start backend på nytt.
`/api/health` viser `"explainer": "anthropic"` når Anthropic-adapteren er aktiv.
Standardinnstillingene er modellen `claude-haiku-5-5`, 10 sekunders tidsavbrudd og
20 kall per nettleserøkt. Se [arkitekturen](docs/arkitektur.md#ki-forklaring-fr-18-fr-19)
for innstillingene og hva appen kontrollerer i modellsvarene.

Se [HTTP-kontrakten](docs/api-demoflyt.md),
[kontrollrapporten](docs/demoflyt-kontrollrapport-2026-11-08.md) og
[arkitekturen](docs/arkitektur.md) for felter, kontrollbevis og begrensninger.

**Mappeoversikt:**

| Mappe | Innhold |
|---|---|
| `package.json` (rot) | Skriptene `npm run demo` og `npm run sjekk`; ingen egne avhengigheter. |
| `scripts/sjekk.mjs` | Kjører alle kontroller og skriver en samlet oversikt. |
| `backend/` | FastAPI-app (`src/vaktmatch`), tester og demodatasett (`data/datasets`). |
| `frontend/` | React/TypeScript-app med Vite. |
| `docs/` | Planlegging, beslutninger og [arkitektur](docs/arkitektur.md). |
| `_bmad/`, `_bmad-output/` | BMAD-oppsett og planleggingsartefakter. |

## Produktbrief

**[productbrief.md](productbrief.md) er repoets eneste gjeldende produktbrief.**
Den fikk endelig status 13.12.2026 på Stians oppdrag, og viser tilstanden ved
levering ([endringsloggen E36–E37](docs/productbrief-endringslogg.md#131226--endelig-status-ved-levering)).
[Kontrollrapporten](docs/demoflyt-kontrollrapport-2026-11-08.md) viser hva som er
implementert og hvilke begrensninger som gjenstår.

[Teknologi og arbeidsdeling – SCRUM-13](docs/teknologivalg.md) registrerer
React og Python/FastAPI som utgangspunkt for lokal oppstart, med justerbar
hovedfordeling av arbeid. Grunnlaget er Stians forslag 24.10.26 og Odins
tilslutning 26.10.26. Modellvalg utsettes til KI-oppgavene er mer konkrete;
hosting og Supabase/RLS kan vurderes senere.

Arbeidsretningen er oppdatert etter avklaringen i SCRUM-16: førsteversjonen
bruker fire uker historikk og en ferdig planlagt uke 5. Ved frafall sammenligner
lederen forslag med regelkontroll, synlig historisk kontekst og forklaringer.
Separat generering av en ny ukeplan er tatt ut av MVP. Turnusforslaget i
Fjordgløtt er et valgfritt forsøk i demodataene, beskrevet som demotillegg i PRD §7.2. PRD-ens MVP tar fortsatt
utgangspunkt i en ferdig planlagt uke. VaktMatch innfører ikke
forslagene i den faktiske vaktlisten. Integrasjon med eksterne bemanningssystemer
ligger utenfor MVP. I demoen kan brukeren laste inn oppdaterte data, se hva som
er endret og beregne vurderingen på nytt. Chat er en mulig senere utvidelse.
Endringene fra 6.–7. oktober var Odins innspill, bearbeidet med Codex. Se
endringsloggen for opphav og senere avklaringer.

Avklaringer fra 21. oktober er innarbeidet i briefen og demoscenarioet: R1–R5,
sortering og lederstyrt søkegrense 0–1, med 1 som standard i førsteversjonen.
Tilbud og aksept skal kunne simuleres; det enkle eksemplet kan kjøres uten steget.
Valgene er tatt av Odin innenfor felles delegert beslutningsmyndighet, slik han
har gjengitt avtalen med Stian. Se endringsloggen E28–E32 for opphav og avgrensning.
SCRUM-17 avklarer simulert fravær, bytte mellom forhåndslagde datasett og
komplettering av manglende opplysninger i demoen. Valg og simulerte svar beholdes
i økten. Odin valgte 30. oktober en komplett, avgrenset demoflyt med enkel
tilbudssimulering og begrenset datasettbytte som Må; varig logg utsettes til Bør.
Flere morgenfravær håndteres ett etter ett. [Anslått kostnad](docs/kostnadsanslag.md)
med syntetiske satser og tillegg vises separat fra P1/P2 og regelstatus.
Rask/enkel bruk, fair fordeling, tryggere beslutningsgrunnlag og økonomisk
oversikt er ønsket merverdi; effekten er ikke validert. Se endringsloggen E35.

Avklaringen 22. oktober gjør tidligere planer til synlig beslutningsgrunnlag,
uten en ny historisk poengsum eller endring i P1/P2. [Søk og låste vakter](docs/forslag-ved-frafall.md)
beskriver førsteversjonens avgrensede regelbaserte søk, beskyttede tildelinger,
resultatstatuser og målemetode. Solver og lengre kjeder vurderes senere.
Dette er avklart produktgrunnlag. Den avgrensede lokale demoflyten er implementert
08.11.2026; [kontrollrapporten](docs/demoflyt-kontrollrapport-2026-11-08.md)
skiller kjørte kontroller fra gjenværende begrensninger.

[Endringsloggen for produktbriefen](docs/productbrief-endringslogg.md) viser
endringene fra første versjon 17. september, med korte begrunnelser, opphav og
status for valgene. Den viser også hvordan alle tekstendringer kan leses i Git.
Start gjerne med [den samlede begrunnelsen for arbeidsutkastet](docs/productbrief-endringslogg.md#hvorfor-arbeidsutkastet-er-endret).

### Dokumentoversikt

| Dokument | Rolle |
|---|---|
| [productbrief.md](productbrief.md) | **Gjeldende produktbrief**, med endelig status ved levering (13.12.2026). |
| [Teknologi og arbeidsdeling](docs/teknologivalg.md) | SCRUM-13: lokal oppstart med React og Python/FastAPI, justerbar arbeidsdeling og utsatte valg. |
| [PRD](_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md) | SCRUM-46: nummererte krav, Må/Bør og avvik fra briefen. Omfang og verdiambisjon oppdatert etter Odins valg 30.10.26; ikke en full godkjenning av alle krav. |
| [PRD- og Jira-avstemming – SCRUM-46](docs/scrum-46-prd-avstemming.md) | Kontroll 31.10.26 av kildegrunnlag, alle FR/NFR og eksisterende saker. PR #4 er merget med grønn main-CI; SCRUM-13/18/46 er Done. |
| [UX – visuelt](_bmad-output/planning-artifacts/ux-designs/ux-G10-andreassen-lundberg-2026-10-31/DESIGN.md) og [oppførsel](_bmad-output/planning-artifacts/ux-designs/ux-G10-andreassen-lundberg-2026-10-31/EXPERIENCE.md) | SCRUM-47: ferdigstilt UX-grunnlag 08.11.26, konkretisert av Codex på Odins mandat. [Klikkbar prototype](_bmad-output/planning-artifacts/ux-designs/ux-G10-andreassen-lundberg-2026-10-31/mockups/prototype.html), fire skjermreferanser, [kontrollrapport](_bmad-output/planning-artifacts/ux-designs/ux-G10-andreassen-lundberg-2026-10-31/validation-report.md) og [overlevering til implementering](_bmad-output/planning-artifacts/ux-designs/ux-G10-andreassen-lundberg-2026-10-31/implementation-handoff.md). Prototypen illustrerer flyten med konstruerte data; appfunksjonene er ikke implementert gjennom UX-arbeidet. |
| [Kostnadsanslag](docs/kostnadsanslag.md) | Syntetiske satser og tillegg, synlig beregningsgrunnlag og kontrolltilfeller for økonomisk sammenligning. |
| [Egenmelding, varsling og fraværsperiode](_bmad-output/planning-artifacts/research/domain-egenmelding-varsling-og-fravarsperiode-2026-10-31/research.md) | Avgrenset kildesjekk til SCRUM-47. Skiller offentlige veiledninger, lokale rutiner og UX-forslag; ingen ny produktregel eller automatisk fraværsperiode. |
| [PRD-forberedelser til 29. oktober](docs/prd-forberedelser.md) | Kursbeskjeden 26. oktober, eksisterende grunnlag og foreslåtte research-/brainstorming-temaer før PRD-arbeidet. |
| [Forslag ved frafall – søk og resultat](docs/forslag-ved-frafall.md) | Konkretisering av SCRUM-16: nivåer, låste vakter, avgrenset søk, dekning og søkestatuser samt målemetode. |
| [Demoscenario for fravær](docs/demoscenario-fravaer.md) | Vedtatte scenarioregler, sortering, søkeomfang og tilbudssimulering med forventede svar. Implementering og faktisk kontroll er beskrevet i [kontrollrapporten](docs/demoflyt-kontrollrapport-2026-11-08.md). |
| [Arkitektur](docs/arkitektur.md) | Moduler, ansvarsgrenser, konfigurasjon og kvalitetssikring for den lokale demoflyten. |
| [Data- og HTTP-kontrakt](docs/api-demoflyt.md) | Validerte datasett, tilstandsløst API, resultatfelter og versjonsbundet øktminne. |
| [Demoflytens kontrollrapport](docs/demoflyt-kontrollrapport-2026-11-08.md) | SCRUM-19: fasit, grense-/feilkontroller, øktregresjoner, faktisk nettlesergrunnlag og avgrensninger. |
| [Jira-avstemming 08.11.2026](docs/jira-avstemming-2026-11-08.md) | Per-sak-kobling mellom pushet kode, kontrollbevis, status og gjenstående akseptansekriterier. |
| [Tilstandsvurdering 09.11.2026](_bmad-output/implementation-artifacts/review-status-2026-11-09.md) | Fire agentgjennomganger, nye tester i tre nettlesermotorer, separat installasjon og verifiserte oppfølgingspunkter. [Etterkontrollen](_bmad-output/implementation-artifacts/review-status-2026-11-09.md#etterkontroll-09112026) viser at alle elleve er rettet og testet. |
| [Egenkontroll mot sensorveiledningen](docs/sensor-egenkontroll.md) | KI-vurdering 09.11.2026 av repoet mot de sju kriteriene i del 1, med prioriterte tiltak før fristen. [Oppdateringen 28.11.2026](docs/sensor-egenkontroll.md#oppdatering-28112026) og [oppdateringen 03.12.2026](docs/sensor-egenkontroll.md#oppdatering-03122026) dokumenterer førstegangsinstallasjon etter README (SCRUM-48). [Oppdateringen 12.12.2026](docs/sensor-egenkontroll.md#oppdatering-12122026) viser status etter PR #10–#13 og Jira-kontrollen. [Oppdateringen 13.12.2026](docs/sensor-egenkontroll.md#oppdatering-13122026) er siste kontroll før levering, etter PR #15–#26. Ikke en karakterprognose. |
| [Testsporbarhet](docs/testsporbarhet.md) | Kobler suksessmålene i PRD §8 og Må-tilfellene (UJ-1–UJ-5, F5–F7, D2–D8, M1–M2, FR-11) til konkrete automatiske tester (SCRUM-43). |
| [Beslutningsnotat om omfang 12.12.2026](docs/beslutningsnotat-omfang-2026-12-12.md) | Alternativer og konsekvenser for avbrutt søk (SCRUM-61) og turnusforslaget. Skrevet av Claude Code. Stian valgte 13.12.2026 å bygge avbruddet og å dokumentere turnusforslaget i PRD §7.2. |
| [Faktagrunnlag for refleksjonsrapporten](docs/refleksjonsgrunnlag.md) | Tidslinje, eksempler på KI-feil som ble fanget, og kilder ordnet etter Canvas-malen. Samlet av Claude Code 03.12.2026. Ikke rapportteksten; vurderinger og personlige refleksjoner skrives av gruppemedlemmene. |
| [Tilbakemelding på PRD](_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/tilbakemelding-prd.md) og [oppfølging](_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/tilbakemelding-prd-oppfolging.md) | Faglærers formative tilbakemelding 12.11.2026. Oppfølgingen 28.11.2026 skiller mellom rettelser som er gjort, og punkter som krever en beslutning. |
| [Leverings- og dokumentasjonskrav for IBE160](docs/ibe160-leveringskrav.md) | Kildekontrollert oversikt over arbeidskrav, vurdering, KI-dokumentasjon, individuelle bidrag og design/UX. Sluttfristen er 15. desember 2026 kl. 15:00 for både prosjektet og refleksjonsrapporten. «Delvurdering 3» er ikke avklart. |
| [VaktMatch-vedlegget](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-07-VaktMatch/addendum.md) | Supplerende bakgrunn og åpne innspill til hovedbriefen. Ingen selvstendig brief eller utvidelse av vedtatt omfang. |
| [Turnusgenerator – alternativforslag fra Stian](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-18-turnusgenerering/brief.md) | Forslag til vurdering. Erstatter ikke hovedbriefen. [Teknisk vedlegg](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-18-turnusgenerering/addendum.md) tilhører forslaget. |
| [Forslag til felles retning fra Odin](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-18-turnusgenerering/forslag-til-felles-retning.md) og [svar fra Stians KI-assistent](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-18-turnusgenerering/svar-til-felles-retning.md) | Beslutningsgrunnlag for gruppen. Ingen felles beslutning om sammenslåing. |
| [Historisk henvisning fra 7. september](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-07-VaktMatch/brief.md) | Erstattet av hovedbriefen 17. september. Beholdt for sporbarhet; skal ikke brukes som grunnlag for PRD. |

Dokumentrollene ble tydeliggjort 6. oktober 2026 etter tilbakemeldingen fra
faglærer. Filplasseringene er beholdt slik at eksisterende referanser fortsatt
virker. Hovedbriefen revideres som arbeidsutkast. Åpne regler, prioriteringer og
omfangsvalg konkretiseres videre før PRD; individuelle innspill og felles
beslutninger skal fortsatt skilles tydelig.

### Tilbakemelding fra faglærer

Bårds tilbakemeldinger fra 6. oktober gjelder dokumentene slik de forelå ved
vurderingen: [hovedbriefen](tilbakemelding-product-brief.md),
[turnusforslaget](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-18-turnusgenerering/tilbakemelding-product-brief.md)
og [den historiske henvisningen](_bmad-output/planning-artifacts/briefs/brief-G10-andreassen-lundberg-2026-09-07-VaktMatch/tilbakemelding-product-brief.md).

Andre prosjektkandidater og tilhørende research er arkivert i Obsidian, utenfor
repoet. Eldre versjoner finnes fortsatt i Git-historikken.

Se [prosjektreglene](AGENTS.md) for språkhygiene, dokumentasjonspraksis og
[robust bruk av Jira](AGENTS.md#robust-bruk-av-jira).

## Medlemmer

- Odin A Andreassen
- Stian Lundberg

## BMAD

BMAD **6.12.0** er installert for Claude Code og Codex. Arbeidet fulgte BMAD fra
produktbrief (`bmad-product-brief`) via PRD, UX og arkitektur til spesifikasjon,
implementering og kodegjennomgang. Artefaktene ligger i `_bmad-output/`.

Se [BMAD – oppsett og oppstart](docs/bmad-setup.md) for å komme i gang på egen maskin.
