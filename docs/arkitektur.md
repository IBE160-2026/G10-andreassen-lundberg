# Arkitektur – VaktMatch

*(Skrevet: Claude Code · 25.10.26, SCRUM-18. Bygger på [teknologivalg](teknologivalg.md).)*

Modulgrensene og verktøyvalgene uv, ruff, Vitest og oxlint ble godkjent av
Odin 29.10.26 innenfor delegert myndighet; dette er ikke en ny felles
detaljbeslutning. Se [gjennomgangen](../_bmad-output/implementation-artifacts/review-pr3-scrum-18-2026-10-29.md).
SCRUM-19 er implementert 08.11.2026 av Codex på Odins gjennomføringsmandat.
Den [delte data-/HTTP-kontrakten](api-demoflyt.md) konkretiserer den eksisterende
produktretningen. API-et oversetter feil til norsk 404/409/422/503 uten å lekke
filstier. Dette er implementeringsvalg, ikke en ny felles produktbeslutning.

VaktMatch er en lokal webapp med en Python-backend (FastAPI) og en
React-frontend. All regelberegning skjer i backend. Frontend viser resultatene
og sender lederens valg. Forklaringslaget leser ferdige kontrollresultater og
kan aldri endre dem.

```
frontend (React)  ──HTTP /api──▶  api  ──▶  data      (leser datasett)
                                       ├─▶  rules     (R1–R5, søk, status)
                                       └─▶  explain   (regelbasert / språkmodell)
```

## Moduler og grenser

| Modul | Ansvar | Kan bruke | Skal ikke |
|---|---|---|---|
| `backend/src/vaktmatch/data` | Lese og validere demodatasett (JSON) og, senere, valgfri beslutningslogg. | Pydantic | Kjenne regler, HTTP eller KI. Endre datasettfilene. |
| `backend/src/vaktmatch/rules` | Rene R1–R5-kontroller, søk 0/1, dekning, sortering P1/P2, historikk og syntetisk kostnad. | Datamodellene fra `data` | Gjøre I/O, kalle KI eller avhenge av FastAPI. |
| `backend/src/vaktmatch/explain` | Forklaring i fast svarformat. Regelbasert standard; språkmodell bak samme grensesnitt (`Explainer`). | Resultater fra `rules` | Endre status, rangering eller valg. Være nødvendig for at appen virker. |
| `backend/src/vaktmatch/api` | HTTP-endepunkter under `/api`; setter sammen lagene. | Alle lag over | Inneholde regellogikk. |
| `frontend/src` | Visning, innstillinger og lederens valg. `api.ts` er eneste sted med kall mot backend. `App.tsx` eier tilstand og handlinger; `views/` har én fil per visning, `components/` delte visningsdeler og `format.ts` formatering. | `/api` | Beregne regelstatus selv. |

Grensene gjør at en senere samtaleassistent kan bruke de samme funksjonene i
`data`, `rules` og `explain` uten å gå via grensesnittet (jf. «Tilrettelegging
for senere chat» i [produktbriefen](../productbrief.md#scope)).

## Konfigurasjon og hemmeligheter

Innstillinger leses fra miljøvariabler med prefikset `VAKTMATCH_`
(`backend/src/vaktmatch/config.py`), eventuelt fra en lokal `backend/.env`.
`.env` er ignorert av Git; [`backend/.env.example`](../backend/.env.example)
viser tilgjengelige variabler uten verdier. Uten språkmodellnøkkel brukes
regelbaserte forklaringer, så kjerneflyten krever ingen konto eller nøkkel.

## KI-forklaring (FR-18, FR-19)

«Forklar forskjellen» (`POST /api/explain`) går alltid via `Explainer`. Uten
`VAKTMATCH_LLM_PROVIDER=anthropic` og nøkkel brukes `RuleBasedExplainer`; ellers
`ClaudeExplainer` (`explain/llm.py`). KI-handlingen er én: å formulere
forskjellen mellom det undersøkte og det øverst rangerte alternativet.

- **Input:** bare ferdige kontrollfakta for de to alternativene (status, rang,
  P1/P2, uketimer, regelstatuser, berørte personer og vakter, kostnad og
  mangler). Ikke hele datasettet, og ingen personopplysninger utover syntetiske ID-er.
- **Output:** strukturert JSON med de fire faste feltene, tvunget med
  `output_config.format` (JSON-skjema).
- **Kontroll ved kjøring:** svaret forkastes hvis det nevner personer eller
  vakter fra datasettet som ikke er i faktaene, tall som ikke finnes i dem
  (utenom avledede timeendringer og faste regelgrenser), statusord ingen kontroll
  har, en annen rang enn kandidatens, eller hvis det korte svaret ikke oppgir
  alternativets egen status. Da vises standardforklaringen med «KI-svaret ble
  ikke brukt».
- **Grenser:** 10 s tidsavbrudd for hele kallet (ingen nye forsøk) og høyst 20
  KI-kall per nettleserøkt (`session_id` per fane, telles i minnet). Begge kan
  endres med miljøvariabler. Ved tidsavbrudd, modellfeil, avslag eller brukt
  kvote vises standardforklaringen med en melding om hvorfor.
- **Merking:** svaret har `mode` (`ki` eller `standard`) og `source`. Frontend
  viser «KI-forklaring · generert av språkmodell» eller standardoverskriften.
- **Test:** `tests/test_llm_explain.py` bruker en falsk klient uten nettverk og
  nøkkel. Kontrollen er en avgrenset tekstsjekk, ikke en fullstendig
  faktaverifisering; formuleringer uten tall eller ID-er kan fortsatt være upresise.

«Si mer» bruker `ExplanationService` for ukeplan og raskt fravær. Forespørselen
starter når brukeren åpner panelet. Backend bygger forklaringsfakta fra gjeldende
dataversjon og eventuelt målskift. En valgfri Chat Completions-tjeneste kan velge
blant faktareferansene. Backend validerer referansene og viser egne faktatekster.
Ved modellfeil brukes standardteksten. De to «Si mer»-endepunktene deler
kallgrensen per fane. Se [modellguiden](modelltilkobling.md).

## Data

Fjorten versjonerte, syntetiske datasett ligger i `backend/data/datasets/`.
Fjordgløtt er startscenarioet, og de opprinnelige kontrolldatasettene kan
velges fra Datagrunnlag. `schema.py` validerer
tidssoner, intervaller, referanser, unike ID-er, satser og arbeidsperioden.
`backend/data/generate_demo.py` og `backend/data/generate_fjordglott.py`
kan gjenskape filene manuelt. API-et leser datasettfilene.

Det valgfrie ukeutkastet bruker `rules/roster.py` og de eksisterende
personkontrollene. Algoritmen går gjennom framtidige vakter i uke 5 og prøver
kandidater i rekkefølge etter planlagte uketimer, med person-ID ved likhet.
Den fyller plasser der kontrollen består. Vaktene behandles én om gangen, slik
at en annen fordeling kan dekke flere plasser. Låste tildelinger, påbegynte vakter,
historikk og kildefravær beholdes. API-laget løser den virtuelle ID-en og
beregner versjonen ut fra kilde og forslag. Utkastet er avgrenset til syntetiske
demodata. PRD-ens MVP tar utgangspunkt i en ferdig planlagt uke.

Timer og overlapp beregnes i UTC, med lokal visning og kalenderavgrensning i
Europe/Oslo. `tzdata` følger backend også på Windows. Uketimer bruker bare faktisk
overlapp med arbeidsuken; hvile bruker også uke 4/6 og bekreftet kontrollperiode.
Kostnad bruker `Decimal`, deler på tilleggsgrenser og avrunder halv opp per
tildeling før summering. Desimaler over HTTP er strenger.

Ukjent (`null`) skilles fra kjent tom liste. Kjent brudd har forrang ved
ufullstendig grunnlag. Rene sluttplaner bygges uten å mutere input; låste,
påbegynte og historiske tildelinger flyttes aldri. Alle berørte kontrolleres i
sluttplanen. Andre eksisterende bemanningshull er fortsatt synlige.

API-et er tilstandsløst. React beholder aktive fravær, utkast, søkeinnstillinger,
valg og tilbud/svar i fanens minne. Nøklene inkluderer innlastingsnummer,
datasett-ID/versjon, kanoniske fravær, målskift og stabil forslag-ID. Et gjeldende
valg må finnes som komplett/bestått i ferskt resultat. Bytte mellom forslag
A → B → A kan gjenbruke svar innen samme innlasting; nye datainnlastinger
krever nye svar, også ved retur til et tidligere datasett.
Datasettbytte bevarer gyldige fravær i samme scenariofamilie og arkiverer valg/svar.
På mobil viser vaktkalenderen én dag om gangen. Der det er bredde til det,
vises hele uka i kolonner. Kalenderen brukes også til valg av startvakt.
Ved raskt fravær viser React dekningen fra simuleringen og starter direkte
søk før den separate kalenderoppdateringen er ferdig. Et forsinket
kalendersvar kan bare erstatte øyeblikksbildet det hører til. Kortforklaring
og anrop er tilgjengelige etter søket. KI-kallet ligger i detaljvisningen.

Navigasjon sperres under aktive handlinger. Klientforespørsler avsluttes
etter 15 sekunder. Anrop, tilbud og svar simuleres i fanen.

## Kvalitetssikring

- Backend: pytest (`backend/tests`), ruff for lint og formatering.
- Frontend: Vitest med Testing Library, oxlint, TypeScript-bygg.
- CI (`.github/workflows/ci.yml`) kjører alt ved push til `main` og på pull requests.
- Regelmotoren testes mot fasit, kostnad, grenser og datamangler i demoscenarioene.
- Frontendtestene verifiserer tilstandsoverganger og brukergrensesnittets API-kontrakt;
  de erstatter ikke backendfasit eller faktisk nettleserflyt.
- [Kontrollrapporten](demoflyt-kontrollrapport-2026-11-08.md) viser kjørte kontroller og nettlesergrunnlag.

## Avvik og åpne punkter

- Modell og leverandør (SCRUM-59, PRD §9 spørsmål 3): Anthropic med
  `claude-haiku-5-5` som standard. Stian valgte Haiku 30.11.2026 etter Claude
  Codes anbefaling, fordi oppgaven er fire korte felt fra ferdige kontrollfakta,
  svaret kontrolleres uansett, og Haiku er raskest og billigst (anslått under
  $0,001 per forklaring, ikke målt). Første implementasjon samme dag brukte
  `claude-opus-5-5`. Modellen kan byttes med `VAKTMATCH_LLM_MODEL`. En egen
  kostnadsgrense utover høyst 20 kall per økt er ikke vedtatt.
- Den responsive appen bruker DESIGN.md/EXPERIENCE.md fra SCRUM-47, med native
  kontroller, synlig fokus og eksplisitte demohandlinger.
- Søket er avgrenset til ett målskift/en manglende plass og høyst én flytting.
  Ingen solver, vaktdeling, full lovkontroll eller samlet løsning for flere fravær.
