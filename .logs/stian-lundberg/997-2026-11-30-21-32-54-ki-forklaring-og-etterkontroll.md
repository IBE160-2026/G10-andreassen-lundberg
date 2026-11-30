# KI-forklaring og etterkontroll

## 2026-11-30 kl. 21:32 — Stian Lundberg

### Oppgave
Stian ba om at et team på fire KI-underagenter, som bruker prosjektets skills, gjør
så mye som mulig for å fullføre prosjektet før leveringen rundt 15.12.

### Plan
- Agent 1: KI-forklaring FR-18/19 (SCRUM-59/39/41) i egen worktree, med `claude-api`.
- Agent 2: KI-kodegjennomgang av `main`, bare lesing, etter `bmad-code-review`.
- Agent 3: redaksjonelle PRD-punkter 4.4/4.5 og grenser i FR-19, etter `bmad-prd`.
- Agent 4: Playwright-e2e og små tilgjengelighetsrettinger i egen worktree.
- Hovedøkten: rette funn fra gjennomgangen, flette grenene og kjøre alle kontroller.
- Skillene `bmad-prd`, `bmad-code-review` og `sesjonslogg` kunne ikke startes med
  Skill-verktøyet; SKILL.md ble fulgt for hånd.

### Resultat
- Gren `scrum-39-ki-forklaring-og-etterkontroll` fra `main` (`f82deb6`), ikke pushet.
- `4dd9516`: KI-forklaring med valgfri Anthropic-nøkkel, 10 s tidsavbrudd, høyst
  20 kall per økt og forkasting av avvikende svar («KI-svaret ble ikke brukt»).
  `/api/explain` går via `Explainer` (G2/G3). Ikke prøvd mot ekte API.
- `8349561`: G1 rettet. Fraværende ansatt foreslås ikke for eget fravær;
  regresjonstest kontrollert ved mutasjon. Rapport:
  `_bmad-output/implementation-artifacts/review-main-2026-11-30.md`.
- `2a19452`: PRD 4.4/4.5, FR-19-grenser og status `draft`.
- `106b3cc`, `dd48719`: fokusrettinger og 10 Playwright-tester (`npm run e2e`).
- `adbbc6e`: `.claude/worktrees/` ignoreres.
- Kontroller på flettet gren: 87 backend-, 25 frontend- og 10 e2e-tester bestått;
  ruff, oxlint og bygg grønne.
- `f5e8af0`: `App.tsx` delt fra 430 til 279 linjer i `views/`, `components/` og `format.ts`
  (U4 steg 1). 25 enhetstester og 10 e2e-tester består uendret; lint og bygg grønne.
- `36dbf73`: Stian valgte `claude-haiku-5-5` som standardmodell (erstatter `claude-opus-5-5`).
- Grenen er pushet som PR #7 og merget til `main` som `df754f6` etter Stians godkjenning;
  CI grønn på PR og på `main`. PR-en er merget uten menneskelig gjennomgang i GitHub.
- Jira er ikke endret; kommentarer med commit-ID gjenstår.

### Åpne punkter
- Egen kostnadsgrense for KI-forklaringen utover 20 kall per økt er ikke vedtatt.
- KI-forklaringen er ikke prøvd mot ekte API med nøkkel.
- `useSession`-hook (U4 steg 2) er ikke gjort.
- Jira SCRUM-39/41/59/43/48 må kommenteres med commit-ID (`df754f6`).
- PR #7 har ingen menneskelig gjennomgang; Odins gjennomgang i ettertid vil styrke sporet.
- KI-forklaringen er ikke prøvd mot ekte API.
