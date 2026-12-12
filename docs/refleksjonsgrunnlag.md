# Faktagrunnlag for refleksjonsrapporten

*Skrevet: Claude Code (Opus 5.5) · 03.12.2026, på Stians oppdrag.*

> Dette er **ikke** refleksjonsrapporten. Dokumentet samler fakta, datoer og
> kilder fra repoet og Jira, ordnet etter temaene i Canvas-malen (se
> [leveringskravene](ibe160-leveringskrav.md#individuelle-bidrag-og-refleksjonsrapport)).
> Vurderinger, læring og de personlige refleksjonene skal gruppemedlemmene
> skrive selv. Kontroller tall og datoer mot kildene før de brukes.

Krav fra malen: gruppebesvarelse på 3 000–5 000 ord, med en personlig
refleksjon for hvert medlem. Den leveres samtidig med applikasjonen, omtrent
15.12.2026. Fristen er gitt muntlig og ikke bekreftet skriftlig (SCRUM-49).

## Tidslinje

| Dato | Hendelse | Kilde |
|---|---|---|
| Sep. 2026 | BMAD installert (PR #1). Tre prosjektforslag (PR #2), og VaktMatch ble valgt. | PR #1–#2, `_bmad-output/planning-artifacts/briefs/` |
| 20.09 | Product brief levert, en uke før den forlengede fristen 27.09. | [Leveringskrav](ibe160-leveringskrav.md) |
| 06.–07.10 | Briefen omarbeidet: faste handlinger og KI-forklaring i stedet for chat, generelt demodomene, og lederen beholder beslutningen. Lesbar endringslogg innført. | [Endringslogg](productbrief-endringslogg.md) E13–E27, [`.memlog.md`](../.memlog.md) |
| 21.–22.10 | Jira-backlog opprettet (epics E1–E8). Scenarioregler R1–R5, P1/P2 og søkegrense 0–1 avklart. Regler for bruk av Jira innført. | SCRUM-14–17, SCRUM-51, [AGENTS.md](../AGENTS.md#robust-bruk-av-jira) |
| 26.10 | Teknologivalg: React og Python/FastAPI, med arbeidsfordeling. | SCRUM-13, [teknologivalg](teknologivalg.md) |
| 29.10 | Første PRD. Kodeskjelett, CI og arkitektur (PR #3). KI-gjennomgang av PR #3. | SCRUM-46, SCRUM-18, [review-pr3](../_bmad-output/implementation-artifacts/review-pr3-scrum-18-2026-10-29.md) |
| 31.10 | PRD samordnet med Jira. PR #4 merget med grønn CI. | [SCRUM-46-avstemming](scrum-46-prd-avstemming.md) |
| 08.11 | UX-grunnlag og prototype (SCRUM-47). Hele demoflyten implementert i én stor commit (`14b187d`). 16 gjennomgangsfunn rettet. | [Kontrollrapport](demoflyt-kontrollrapport-2026-11-08.md), [Jira-avstemming](jira-avstemming-2026-11-08.md) |
| 09.11 | Fire agentgjennomganger. Elleve tiltak (K1–K11) rettet med regresjonstester kontrollert ved mutasjon. PR #5 merget. | [review-status](../_bmad-output/implementation-artifacts/review-status-2026-11-09.md), [egenkontroll](sensor-egenkontroll.md) |
| 12.11 | Faglærers tilbakemelding på PRD-en. | [Oppfølging](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/tilbakemelding-prd-oppfolging.md) |
| 28.11 | Førstegangsinstallasjon etter README verifisert (PR #6). | SCRUM-48 |
| 30.11 | KI-forklaring med faktakontroll (PR #7). KI-gjennomgang av `main` fant feilen G1. | SCRUM-39/41/59, [review-main](../_bmad-output/implementation-artifacts/review-main-2026-11-30.md) |
| 01.–02.12 | Demo og kontroller med én kommando (PR #8). Fjordgløtt-demoflyten integrert (PR #9). | [spec-integrer-fjordglott-demoflyt](../_bmad-output/implementation-artifacts/spec-integrer-fjordglott-demoflyt.md) |
| 03.12 | Ny førstegangskontroll: alle 10 kontrollsteg bestått. | [Egenkontroll 03.12](sensor-egenkontroll.md#oppdatering-03122026) |

## Arbeidsmetodikk, teknologi og verktøy

- **BMAD-sporet:** brief → research → PRD → UX → arkitektur → spesifikasjon
  per sak → implementering → kodegjennomgang. Alt ligger i `_bmad-output/`.
- **KI-verktøy:** Odin har hovedsakelig brukt Codex og Stian Claude Code.
  Kilden er opphavsmerkingen i `.memlog.md`, logger og dokumenter. Commits fra
  begge verktøy står i medlemmenes navn eller GitHub-kontoer.
- **Sporbarhet:** Jira-nøkkel i commit-meldinger, `.memlog.md` (beslutning,
  antakelse eller endring, med opphav), sesjonslogger i `.logs/`,
  endringslogg for briefen og regler for språk og kreditering i `AGENTS.md`.
- **Teknologi:** FastAPI, uv, ruff og pytest i backend. React, Vite,
  TypeScript, oxlint, Vitest og Playwright i frontend. GitHub Actions for CI.
- **Arbeidsfordeling (26.10, justerbar):** UX, grensesnitt og forklaringer hos
  Odin. Data, regler, søk og teknisk oppsett hos Stian.

## Utfordringer og løsninger

**Tekniske:**
- Commit `14b187d` (08.11) la inn 15 757 linjer i 49 filer på én gang.
  Sensorveiledningen nevner dette som varseltegn. Senere arbeid er delt i
  mindre commits og PR-er.
- Søkeomfanget ble avgrenset til grense 0–1, med målt responstid
  (SCRUM-15, SCRUM-58). Større kjeder og solver ble utsatt.

**Samarbeid:**
- Parallelt arbeid på to grener ga konflikter i 17 filer. Læringspunktet
  30.11 er å avklare API-kontrakter tidlig og bruke mindre PR-er (se
  [egenkontrollen](sensor-egenkontroll.md#læringspunkt-til-evalueringen-30112026)).
- Ingen av PR #1–#9 har registrert menneskelig gjennomgang i GitHub.
- Beslutningsmyndighet: begge har lik delegert myndighet (SCRUM-51). Regelen
  om å skille individuelle valg fra felles beslutninger ble innført etter
  tolkningsfeil i loggene.

## KI-spesifikke utfordringer: eksempler på KI-feil som ble fanget

- **For vid tolkning:** 07.10 tolket Codex Odins innspill som at
  plangenerering skulle tas ut av MVP. Odin korrigerte dette, og feilen er
  rettet med `override` i `.memlog.md`.
- **Logikkfeil i koden:** G1 (30.11): en fraværende ansatt ble foreslått som
  erstatter for sitt eget fravær. Feilen ble rettet med en regresjonstest, og
  testen ble kontrollert ved mutasjon.
- **Gjennomgangsfunn:** 16 funn 08.11 og elleve tiltak (K1–K11) 09.11. Alle
  ble rettet med tester.
- **Modellvalg:** Claude Code foreslo først `claude-opus-5-5`. Stian valgte
  `claude-haiku-5-5` samme dag (30.11).
- **Gjennomgang som ikke er uavhengig:** KI-gjennomgangene er gjort av samme
  modellfamilie som skrev koden, og rapportene sier dette selv.
- **Feil planleggingsdokument:** `technology.md` i arkitekturmappen beskriver
  et annet prosjekt. Filen er merket som ekstern referanse 12.12; det er
  fortsatt ikke avklart om den var ment som et eksempel for gruppen.

## KIs fordeler og begrensninger (fakta å vurdere)

- Fra første kodeskjelett (29.10) til full demoflyt med 100 backend- og 26
  frontendtester (03.12) gikk det fem uker.
- KI-generert kode ble kontrollert ved mutasjon av testene og ved separate
  gjennomganger, ikke bare ved at testene var grønne.
- Begrensning: KI-forklaringen er ikke prøvd mot ekte API. Testene bruker en
  falsk klient.

## Etikk og personvern

- Bare syntetiske data. Personer, historikk og satser er konstruert.
- Lederen beholder beslutningen. KI forklarer, men endrer ikke status,
  rangering eller valg (FR-19, testet i SCRUM-41).
- KI-svar som nevner fakta utenfor kontrollresultatet, forkastes. Appen
  fungerer uten KI-nøkkel. Det brukes ingen chat eller fritekst.
- Det er ingen varig lagring. Økten avsluttes når fanen lukkes.

## Kodekvalitet

- Tydelige modulgrenser: `rules/` gjør ren beregning, og `api/` håndterer
  HTTP. Se [arkitekturen](arkitektur.md).
- `App.tsx` er delt fra 430 til 279 linjer (30.11).
- Linter, formatering og tester kjøres i CI og med `npm run sjekk`.

## Fordeling av commits på `main` (per 03.12)

| Konto | Sep. | Okt. | Nov. | Des. |
|---|---|---|---|---|
| SirClaudealot (Odin) | 6 | 46 | 13 | 4 |
| Stian Lundberg / ClaudeVanDamme96 | 1 | 2 | 32 | 0 |
| juzmule | 1 | 0 | 0 | 0 |
| Bård Pettersen (faglærer) | 1 | 4 | 2 | 0 |

Sensorveiledningen sier at commit-statistikk alene ikke gir trekk.

## Til de personlige refleksjonene (skrives av hver enkelt)

Hvert medlem bør skrive om eget bidrag, egen bruk av KI, hva de lærte og hva
de ville gjort annerledes. Repoet inneholder ikke private refleksjoner, og
dette dokumentet skal ikke fylles med dem.
