# Oppfølging av tilbakemeldingen på PRD

*Skrevet: Claude Code (Opus 5.5) · 28.11.2026, på Stians oppdrag. Dokumentet
viser hva som er rettet i [PRD-en](prd.md) etter
[faglærers tilbakemelding 12.11.2026](tilbakemelding-prd.md), og hva som
krever en prosjektbeslutning. Forslagene under er KI-forslag, ikke vedtak.*

## Rettet 28.11.2026

Rettelsene gjør kravene lettere å teste. De endrer ikke omfang, prioritet eller
beslutninger.

| Punkt | Rettelse i PRD-en |
|---|---|
| 4.2 Testene hviler på eksterne dokumenter | Nøkkeltilfeller er lagt inn i FR-4 (A02/A03 består, A04–A08 avvik, V01 uavklart), FR-9 (F2), FR-13 (S1 med timer) og FR-24 (O2 med beløp). FR-22 og FR-23 har fått testbare konsekvenser. Fasittabellene i demoscenarioet og kostnadsanslaget er fortsatt fullstendig grunnlag. |
| 5 Mekaniske funn | SM-6 er flyttet etter SM-3. Det er forklart hvorfor FR-24 og SM-6 har beholdt numrene sine. Begrepslisten har fått fravær, vikar, R1–R5 og tilbud. Det er presisert at «målskift» og «vakten» betyr det samme, og at «arbeidsøkt» i NFR-8 er noe annet enn en nettleserøkt. |

Hoppet over spørsmål 2 i §9 er allerede forklart i teksten. Interne lenker
fungerer ifølge tilbakemeldingen. Ingen av delene er endret.

## Rettet 30.11.2026

*Skrevet: Claude Code (Opus 5.5) · 30.11.2026, på Stians oppdrag. Rettelsene er
redaksjonelle. De endrer ikke omfang, prioritet eller hvem som har tatt
beslutningene.*

| Punkt | Rettelse i PRD-en |
|---|---|
| 4.4 Beslutningsspor i kravtekst | Opphav er fjernet fra kravteksten i FR-10, FR-15 og FR-18 og fra innledningene til §4.6 og FR-24. Tabellen i §7.2 har fått en egen kolonne for opphav og nye rader for valg i økten (FR-15) og grenser for KI-kontrollen (FR-19). Krediteringen er uendret. |
| 4.4 §10 | Beslutningsteksten er erstattet av en liste med ni antakelser (A-1–A-9), hver med berørte krav og grunnlag. |
| 4.4 Status | Frontmatter er satt til `status: draft` til spørsmål 3–5 i §9 er lukket. |
| 4.5 UJ-1 | UJ-1 slutter når Kari velger A03. Kostnad, tilbud, datasettbytte og neste fravær er flyttet til en ny UJ-5. UJ-2 og UJ-3 har fått konstruerte eksempelpersoner (Jonas og Amira). Koblingene i FR-3, §4.6, §4.7 og SM-2 viser til UJ-5. |
| 4.3 Tall for KI-kontrollen | FR-19 har fått 10 s tidsavbrudd, høyst 20 kall per økt og meldingen «KI-svaret ble ikke brukt» ved avvik. Merket som implementert 30.11.2026 av Claude Code på Stians oppdrag (SCRUM-39/41). Spørsmål 3 i §9 er merket som foreslått lukket og avventer bekreftelse. |

**Lukket 13.12.2026:** Kuttlinjen (4.1) er beskrevet i PRD §7.1. Alle Må-krav er
bygd, så ingenting er kuttet, og FR-18 er levert med en avgrensning om at ekte
modellsvar ikke er stikkprøvd. Spørsmål 3–5 i §9 er lukket: Odin bekreftet
modell og grenser, og Stian bekreftet A-6 og målbrukeren. PRD-en har status
`final`.

## Krever beslutning (Odin og Stian)

| Punkt | Hva tilbakemeldingen ber om | Forslag til beslutning | Avhenger av |
|---|---|---|---|
| 4.1 Kuttlinje i Må | Dele Må i en kjerne og et trinn som bare bygges hvis kjernen er testet grønn, med kuttrekkefølge og dato. | Kjernen (FR-1–17, FR-19 med standardforklaring, FR-20, FR-21 og FR-24) er allerede implementert og testet. Da gjenstår bare FR-18 (KI-forklaring) som betinget Må. Velg en dato der FR-18 eventuelt flyttes til Bør, og README og PRD forklarer hvorfor. | SCRUM-59 |
| 4.3 Tall for KI-kontrollen | Tidsavbrudd, maks antall kall og en kontroll mens appen kjører, der et KI-svar som avviker fra kontrollresultatet forkastes. | Ta tallene fra tilbakemeldingen inn i FR-19 sammen med modellvalget: 10 s tidsavbrudd, høyst 20 kall per økt og meldingen «KI-svaret ble ikke brukt» ved avvik. Lukk spørsmål 3 i §9 samtidig. | SCRUM-59, SCRUM-39, SCRUM-41 |
| 4.4 Beslutningsspor i kravtekst og status `final` | Flytt hvem som besluttet hva til §7.2. Gjør §10 til en ekte liste over antakelser. Vurder status `draft`. | Flytt beslutningsopphavet fra FR-10, FR-15 og FR-18 til en kolonne i §7.2 uten å endre krediteringen. Sett status `draft` til spørsmål 3–5 er lukket. | Ingen |
| 4.5 UJ-1 bærer for mye | Avslutt UJ-1 når Kari velger A03. Flytt tilbud, kostnad og datasettbytte til en ny UJ-5. Navngi personen i UJ-2 og UJ-3. | Kan gjøres som ren redigering, men endrer koblingene i SM-2 og FR-ene. Bør gjøres samtidig med 4.4. | Ingen |
| §9 spørsmål 4 | Modellering av ekstern vikar. | V01 er modellert som forhåndsgodkjent vikar i datasettene. Spørsmålet kan lukkes med en henvisning til [datakontrakten](../../../../docs/api-demoflyt.md) hvis Stian bekrefter at modellen er god nok. | Stian |

## Refleksjonsspørsmål

Spørsmålene i del 7 av tilbakemeldingen hører til refleksjonsrapporten (del 2)
og besvares der.
