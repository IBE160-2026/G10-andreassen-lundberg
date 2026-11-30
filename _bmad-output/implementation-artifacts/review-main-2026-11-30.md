# Kodegjennomgang av main etter PR #5

*Skrevet: Claude Code (Opus 5.5) · 30.11.2026, på Stians oppdrag. Grunnlaget er
`main` på commit `f82deb6`, som inneholder appkoden fra PR #5 (SCRUM-19).*

> **Hvem som har gjennomgått:** Gjennomgangen er gjort av KI, av samme
> modellfamilie som skrev det meste av koden. Den er **ikke** en uavhengig
> menneskelig gjennomgang. Den erstatter ikke at Odin eller Stian ser over
> funnene og tar stilling til dem. Ingen kode er endret i denne gjennomgangen.

## Formål og metode

PR #5 ble merget 09.11 uten registrert gjennomgang i GitHub (se
[egenkontrollen](../../docs/sensor-egenkontroll.md#oppdatering-28112026)).
Denne rapporten gir et sporbart gjennomgangsgrunnlag for sensorkriterium 1
(prosess), 3 (kvalitetssikring) og 5 (kodekvalitet og arkitektur).

Gjennomgangen følger `bmad-code-review` med tre perspektiver: blind lesing av
koden, kanttilfeller og kontroll mot [PRD-en](../planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md)
og [arkitekturen](../../docs/arkitektur.md). Skillen setter normalt opp
parallelle gjennomgangsagenter. Her ble perspektivene kjørt etter hverandre av
én agent, fordi gjennomgangen selv kjørte som underagent. Perspektivene er
derfor ikke uavhengige av hverandre.

**Omfang:** `backend/src/vaktmatch` (rules, api, data, explain, main, config) og
`frontend/src` (`App.tsx`, `api.ts`, `session.ts`). Testfilene er lest der de
var nødvendige for å kontrollere et funn.

**Verifisering:** Hvert funn er kontrollert mot koden. Atferdsfunn er i tillegg
kjørt mot API-et med FastAPI `TestClient` på datasettet `hovedscenario`
(fravær A01/X). Funn som ikke lot seg bekrefte, står under «Avvist».
Grunnlinjen var grønn: 70 backendtester, 24 frontendtester, `ruff`, `oxlint`
og `npm run build` besto 30.11.

## Sammendrag

| Klasse | Antall |
|---|---|
| Rett nå | 3 |
| Utsett | 4 |
| Avvist etter kontroll | 5 |

Ingen funn viser feil i kontrollresultat, rangering eller kostnad for
fasittilfellene. De viktigste funnene gjelder unødvendige alternativer i listen
(G1) og at forklaringslaget ikke bruker grensesnittet arkitekturen beskriver (G2).

## Rett nå

### G1 · Den fraværende ansatte foreslås som erstatter for sitt eget fravær (middels)

**Sted:** `backend/src/vaktmatch/rules/engine.py:549-556` (direkte) og
`engine.py:561-574` (én flytting).

**Feil:** Søket hopper bare over ansatte som fortsatt står på målskiftet i den
aktive planen (`before`). Fraværet fjerner den fraværende fra `before`, og
dermed tas personen med som kandidat.

**Konkret scenario (kjørt):** Fravær A01 på X i `hovedscenario`.
- Grense 0: 9 alternativer. Ett av dem er «A01 · direkte» med regelavvik (R2:
  «fravær»).
- Grense 1: 109 alternativer. 10 av dem har A01 som hovedkandidat: 1 delvis,
  8 med flytting og 1 direkte. Alle har regelavvik.

Kontrollen gir riktig resultat, fordi forslagene får regelavvik. Men lederen
får forslag som aldri er reelle i «Øvrige undersøkbare funn». Antallet
undersøkte kombinasjoner blir også høyere enn nødvendig. FR-4 nevner A04–A08
som avvik og V01 som uavklart, men ikke A01.

**Forslag:** Hopp over ansatte som har fravær (simulert eller kildeført) på
målskiftet, både i den direkte løkken og i flyttingsløkken. Legg til en
regresjonstest for A01/X på begge grenser. Kontroller fasittabeller og antall i
README og demoscenariet etterpå. Ingen eksisterende test sjekker
`combinations_examined` eller A01 som kandidat.

### G2 · Forklaringslaget bruker ikke `Explainer`-grensesnittet (middels, arkitektur)

**Sted:** `backend/src/vaktmatch/api/routes.py:229-244`,
`backend/src/vaktmatch/explain/rule_based.py:4-17`,
`backend/src/vaktmatch/explain/factory.py:10-17`.

**Feil:** `/api/explain` lager forklaringen direkte med
`demoflow.compare_explanation` og har `mode: "standard"` og meldingen
«KI-forklaring er ikke tilgjengelig» skrevet fast i koden.
`app.state.explainer` brukes bare til feltet `explainer` i `/api/health`
(`routes.py:53`). `RuleBasedExplainer` med sine `_SUMMARIES` brukes bare i
`tests/test_explain.py`. Det finnes dermed to parallelle kilder til
standardtekst. [Arkitekturen](../../docs/arkitektur.md) (tabellen over
modulgrenser, rad `explain`) sier at språkmodellen skal ligge bak samme
grensesnitt.

**Konsekvens:** Når FR-18 (SCRUM-39) skal kobles på, finnes det ikke et
naturlig sted å bytte forklaringstjeneste. Regelen i FR-19 om at KI-svar som
avviker skal forkastes, får heller ikke ett felles kontrollpunkt. En sensor som
sammenligner koden med arkitekturen, ser at de ikke stemmer (kriterium 5).

**Forslag:** La `Explainer.explain` ta ferdig beregnet alternativ og referanse
og returnere det faste formatet med fire felt (kort svar, avveining,
konsekvenser, usikkerhet). Den regelbaserte varianten kan pakke inn
`standard_explanation`/`compare_explanation`. Kjør `/api/explain` gjennom
`ExplainerDep`, og fjern eller erstatt `_SUMMARIES`. Dette bør samordnes med
arbeidet på KI-sporet, så endringen bare gjøres én gang.

### G3 · Import inne i funksjon (lav, kodekvalitet)

**Sted:** `backend/src/vaktmatch/api/routes.py:167`.

`from ..data.schema import Absence` står inne i `simulate_absence`, selv om
filen allerede importerer fra samme modul i linje 10. Det virker, men ser ut
som en rest fra en tidligere versjon. Flytt importen til toppen.

## Utsett

### U1 · Regelen for «framtidig uke-5-vakt» står sju steder (lav, duplisering)

**Sted:** `routes.py:89-92`, `routes.py:154-158`, `routes.py:202-204`,
`engine.py:545-547`, `engine.py:576-578`, `frontend/src/App.tsx:75-76` og
`frontend/src/session.ts:18-20`.

Regelene stemmer overens i dag. Men en endring på ett sted, for eksempel om
påbegynte vakter, må gjentas seks andre steder. **Forslag:** Lag en felles
hjelpefunksjon i `rules` som brukes av API-et. Frontend bør bruke feltet
`eligible` fra backend i stedet for å regne regelen ut selv. Det kan vente til
KI-sporet er ferdig, fordi det er lav risiko og ingen kjent feil.

### U2 · Datasettfilene leses på nytt ved hver forespørsel (lav, ytelse)

**Sted:** `backend/src/vaktmatch/data/repository.py:36-50`.

`get_dataset` kaller `get_info`, som leser metadata fra alle JSON-filene. Etter
det leses filene enda en gang. Målt: omtrent 12 ms per `state`-kall med 11
datasett. Det er godt innenfor kravet, så funnet utsettes. Det blir først
relevant med flere eller større datasett.

### U3 · Dekningsmerket bruker ulike tekster og stiler (lav, design)

**Sted:** `frontend/src/App.tsx:291` og `App.tsx:381`.

Merket får verdien `'Full'` eller `'delvis'`. `'Full'` finnes verken i `labels`
eller i CSS-en. Resultatet er «Forslagets dekning: Full» uten farge og
«Forslagets dekning: Delvis dekning» i gult. Bruk faste statusnøkler, for
eksempel `full`/`delvis`, med etikett og stil for begge (kriterium 4).

### U4 · `App.tsx` bør deles opp (kriterium 5)

`App.tsx` har 421 linjer. Én komponent har rundt 30 `useState`, sju
handlingsfunksjoner og alle seks visningene skrevet inline. De lengste linjene
inneholder hele skjema- og listevisninger på én linje. Det gjør stikkprøver
vanskelige og øker risikoen for flettekonflikter.

**Konkret forslag til oppdeling** (ingen endring i atferd):

| Ny fil | Innhold fra dagens `App.tsx` |
|---|---|
| `components/Badge.tsx`, `Explanation.tsx`, `Consequences.tsx`, `CostDetail.tsx` | Linje 23-71, flyttet uendret |
| `components/AlternativeCard.tsx` | `card` (linje 285-303) |
| `views/WeekView.tsx` | Linje 329-344 |
| `views/AbsenceView.tsx` | Linje 346-359 |
| `views/AlternativesView.tsx` | Linje 361-377 |
| `views/DetailView.tsx` | Linje 379-396 |
| `views/ChoiceView.tsx` | Linje 398-407 (valg, tilbud og historikk) |
| `views/DataView.tsx` | Linje 409-417 |
| `useSession.ts` (egen hook) | `records`, `selectedKey`, `selectAlternative`, `updateOffer` |
| `App.tsx` | Tilstand for grunnlag og søk, `requestId`/`busy`, navigasjon og ramme |

Gjør det i to steg: først komponentene og visningene med props og samme
tilstand i `App`, deretter `useSession`. `App.test.tsx` tester gjennom
brukergrensesnittet og skal derfor bestå uendret. Det er en god kontroll av at
oppdelingen ikke har endret atferden. **Utsatt** fordi KI-sporet skal endre
detaljvisningen. Oppdelingen bør gjøres etter at det er merget, for å unngå
konflikter.

## Avvist etter kontroll

| Mistanke | Hvorfor avvist |
|---|---|
| `loadDataset` (`App.tsx:262`) bruker `kept.includes(a)`, altså referanselikhet, og kunne melde at alle fravær er fjernet. | `preserveAbsences` (`session.ts:15`) bruker `filter` og returnerer de samme objektene, så sammenligningen er riktig. |
| `combinations_examined` telles før duplikater fjernes (`engine.py:648-649`). | Målt: antallet undersøkt var likt antallet unike forslag for begge grenser (9/9 og 109/109). Ingen synlig effekt i dag. |
| Ved grense 1 rangeres «A02 · flytting» foran «A02 · direkte». | Det er tilsiktet: P1 gjelder hovedkandidatens timer etter omfordelingen. Det er beskrevet i README («Standard søkegrense er 1 …»). |
| Svært mange kalenderdager i forhåndsvisningen kan krasje serveren. | `OverflowError` håndteres i `routes.py:194-197` og gir 422. |
| `/api/explain` med ukjent alternativ-ID. | Gir 422 med norsk melding (kjørt). |

## Kontroll mot PRD

- Kjerneflyten FR-1–17, FR-20, FR-21 og FR-24 dekkes av koden og testene.
  Fasittilfellene i FR-4 (A02/A03 består, A04–A08 avvik, V01 uavklart)
  gjenfinnes i resultatet for grense 0. A01 kommer i tillegg, se G1.
- **FR-18 (KI-forklaring) og FR-19 (KI endrer aldri grunnlaget) er ikke
  implementert.** `/api/explain` returnerer alltid standardforklaringen. Dette
  er kjent (SCRUM-59/39/41) og står ikke som eget funn. G2 er forutsetningen
  for å gjøre det ryddig.
- NFR-3 (norske feilmeldinger) er oppfylt gjennom de felles feilbehandlerne i
  `main.py:19-50`.

## Neste steg

1. Odin eller Stian vurderer funnene og registrerer avgjørelsen, for eksempel
   som kommentar i Jira eller i denne filen. Det er den menneskelige delen av
   gjennomgangssporet.
2. G1 og G3 kan rettes med en gang. G2 bør gjøres sammen med FR-18.
3. U4 gjøres etter at KI-sporet er merget.

## Oppfølging 30.11.2026

*Skrevet: Claude Code (Opus 5.5) · 30.11.2026, på Stians oppdrag.*

- **G1 rettet** i `backend/src/vaktmatch/rules/engine.py`: ansatte med registrert
  fravær som overlapper målskiftet, hoppes over som direkte kandidat og som
  flyttet hovedkandidat. Erstattere hoppes også over for vakter som overlapper
  eget fravær. En ansatt som bare er fraværende på X, kan fortsatt dekke en
  vakt på en annen dag i en omfordeling; det er i tråd med fravær per vakt.
  Hovedscenarioet gir nå 8 direkte alternativer ved grense 0 (før 9) og 98 ved
  grense 1 (før 109). Fasiten A02/A03 er uendret. Regresjonstest:
  `test_g1_absent_employee_is_never_proposed_for_own_absence`, kontrollert ved
  at den feiler uten rettingen.
- **G2 og G3** er gitt til KI-sporet (SCRUM-39/41), slik rapporten anbefaler.
- **U4 steg 1 utført:** `App.tsx` er delt fra 430 til 279 linjer. Visningene ligger i
  `frontend/src/views/`, delte deler i `components/` og formatering i `format.ts`.
  Tilstanden er fortsatt i `App`. `App.test.tsx` og e2e-testene består uendret
  (25 og 10 tester). Steg 2 (`useSession`-hook) er ikke gjort.
