# Beslutningsnotat: to omfangsvalg før fristen

*Skrevet: Claude Code (Opus 5.5) · 12.12.2026, på Stians oppdrag. Notatet beskriver
alternativer og konsekvenser. Det tar ingen beslutning, og ingen av alternativene er
valgt. Valget tas av prosjektadministratorene etter reglene i
[AGENTS.md](../AGENTS.md#robust-bruk-av-jira) og registreres i dokumentet det gjelder.*

Kontrollert grunnlag: `main` på `9aa856a`.

## 1. Avbrutt søk i FR-11 (SCRUM-61)

**Krav:** [PRD FR-11](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md)
(Må · SCRUM-31, SCRUM-38) sier at et avbrutt søk merkes som ufullstendig.

**Tilstand:**
- API-modellen (`api/models.py`) og grensesnittet (`format.ts`) kjenner statusen
  `avbrutt` med teksten «Avbrutt – ufullstendige resultater».
- Søkemotoren i `rules/engine.py` setter bare `fullfort` eller `utenfor_omfang`.
  Den har ingen tids- eller kombinasjonsgrense som kan avbryte et søk.
- Avviket er registrert i PRD-en 09.12 (PR #13) og i
  [SCRUM-61](https://stiodi.atlassian.net/browse/SCRUM-61). Det er ikke vedtatt
  som en omfangsendring.

| Alternativ | Hva det krever | Konsekvens |
|---|---|---|
| A. Bygge avbruddet | En grense i `evaluate` (for eksempel tid eller antall kombinasjoner), som returnerer `avbrutt` med de alternativene som er funnet. Backendtest for grensen og én visningstest. | Kravet er oppfylt. Grensen kan ikke nås med dagens små datasett, så den må testes med en kunstig lav grense. Det må dokumenteres at grensen er et demovalg. |
| B. Endre kravet | FR-11 endres slik at avbrutt søk er senere arbeid, med begrunnelse ved kravet og et innslag i `.memlog.md`. `avbrutt` kan bli stående i kontrakten som reservert verdi, eller fjernes. | Ingen kodeendring er nødvendig. PRD og kode stemmer overens. Det må begrunnes hvorfor kravet tas ut, for eksempel at søkeomfanget er begrenset til grense 0–1. |
| C. Beholde avviket | Ingen endring. Avviket står registrert i PRD og Jira. | Sensor ser et dokumentert, men åpent Må-krav. SCRUM-61 blir stående åpen. |

**Beslutning 13.12.2026:** Stian valgte alternativ A. Avbruddet er bygd som en
kombinasjonsgrense i `evaluate` (SCRUM-61), og FR-11 i PRD-en er oppdatert.

## 2. Turnusforslaget («Lag ukeplan»)

**Dokumentert omfang:**
- Briefens [E21](productbrief-endringslogg.md) (Odins valg 07.10.26) tok
  plangenerering ut av MVP.
- PRD §6 utelukker «generering av hele turnuser eller planlegging over lengre perioder».
  PRD §2.2 nevner planleggere som lager hele turnuser over lengre perioder som ikke-målbrukere.
- README sier at separat generering av en ny ukeplan er tatt ut av MVP, og at
  turnusforslaget i Fjordgløtt er «et valgfritt forsøk i demodataene».

**Tilstand:**
- `rules/roster.py` lager et utkast for de framtidige vaktene i én demouke.
  Utkastet bruker samme regelkontroll (`control_person`) som fraværsflyten.
- Funksjonen nås fra «Turnusforslag» i ukesoversikten. Den har fem
  backendtester i `test_roster.py` og én e2e-test.
- Den ble integrert 01.12 etter Odins beslutning
  ([integrasjonsspesifikasjonen](../_bmad-output/implementation-artifacts/spec-integrer-fjordglott-demoflyt.md),
  `.memlog.md`).
- PRD §6 og §7 nevner den ikke.

**Vurdering av forholdet til PRD-en (KI-vurdering):** Ett ukeutkast er ikke
«hele turnuser over lengre perioder», så funksjonen bryter ikke ordlyden i §6.
Den er likevel en funksjon utenfor PRD-ens Må- og Bør-liste, og PRD-en beskriver den ikke.

| Alternativ | Hva det krever | Konsekvens |
|---|---|---|
| A. Dokumentere som tillegg | Én rad i PRD §7.2 som beskriver turnusforslaget som et valgfritt demotillegg utenfor MVP, med Odins beslutning 01.12 som kilde, og et innslag i `.memlog.md`. | PRD, README og kode stemmer overens. Sporet fra Stians turnusgenerator-idé (september) til forsøket blir synlig. |
| B. Ta funksjonen ut av `main` | Fjerne `roster.py`, endepunktene, visningen og testene. | Dette er sletting av arbeid som allerede er integrert, så det må koordineres mellom prosjektadministratorene. Det gir mer arbeid og ny testrisiko nær fristen. |
| C. Ingen endring | Ingen endring. | Sensor kan finne en funksjon som PRD-en ikke beskriver. README forklarer den kort, men sporet fra plan til kode er svakere. |

**Beslutning 13.12.2026:** Stian valgte alternativ A. Turnusforslaget er
beskrevet som et valgfritt demotillegg i PRD §7.2.

## Kilder

- [PRD](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md) §2.2, §4.3 (FR-11), §6 og §7
- [Egenkontroll mot sensorveiledningen](sensor-egenkontroll.md#oppdatering-12122026)
- Kode: `backend/src/vaktmatch/rules/engine.py` (`evaluate`), `backend/src/vaktmatch/rules/roster.py`, `backend/src/vaktmatch/api/models.py`
