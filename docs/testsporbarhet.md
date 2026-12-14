# Testsporbarhet: suksessmål og Må-tilfeller

*Skrevet: Claude Code (Opus 5.5) · 13.12.2026, på Stians oppdrag (SCRUM-43).
Tabellen kobler suksessmålene i [PRD §8](../_bmad-output/planning-artifacts/prds/prd-G10-andreassen-lundberg-2026-10-29/prd.md)
og kontrolltilfellene i [demoscenarioet](demoscenario-fravaer.md) til
automatiske tester på `main`. Koblingen er gjort ved å lese testene, ikke ved
egne merkelapper i testnavnene.*

Alle testene kjøres med `npm run sjekk` og i CI på hver pull request. Filene er:

- **Backend:** `backend/tests/test_demoflow.py`, `test_explain.py`, `test_llm_explain.py`
  og `test_roster.py`.
- **Frontend:** `frontend/src/App.test.tsx`, `session.test.ts` og
  `components/Consequences.test.tsx`.
- **Nettleser (e2e):** `frontend/e2e/demoflyt.spec.ts`. Disse testene kjører mot
  faktisk backend uten KI-nøkkel.

## Suksessmål

| Mål | Kontrollbevis | Status |
|---|---|---|
| **SM-1** Ingen falske «oppfyller scenarioreglene» | `test_known_violation_precedes_missing_work_and_skills`, `test_missing_and_completed_data`, `test_exact_rest_boundary`, `test_adjacent_availability_and_no_overlap_at_equal_end`, `test_h4_…`, `test_h5_…`, `test_current_controls_membership_violation_and_absence_hours`, `test_g1_absent_employee_is_never_proposed_for_own_absence`. E2e: «øvrige funn viser A05s hvileavvik og V01s uavklarte tilgjengelighet» | Automatisk |
| **SM-2** Kjerneflyten UJ-1, UJ-2, UJ-3 og UJ-5 | Se tabellen under | Automatisk |
| **SM-3** En person utenfor gruppen kjører UJ-1 etter README på under 20 minutter | Gruppens egne førstegangskontroller står i [egenkontrollen](sensor-egenkontroll.md#oppdatering-03122026). En ekstern person har ikke gjort det ennå | Åpen i [SCRUM-48](https://stiodi.atlassian.net/browse/SCRUM-48) |
| **SM-4** Forklaringene følger dataene | `test_explain.py` (alle statuser, manglende P2), `test_answer_that_disagrees_with_control_is_discarded`, `test_standard_explanations_pass_the_same_check`, `test_api_marks_ki_and_never_changes_the_evaluation`. [Lokal stikkprøve av «Si mer»](#lokal-stikkprøve-av-si-mer) | Automatisk, med en lokal stikkprøve for «Si mer». «Forklar forskjellen» er kontrollert med simulert modell ([SCRUM-41](https://stiodi.atlassian.net/browse/SCRUM-41)) |
| **SM-5** (valgfri) Forståelse og tid med testbruker | Ikke gjennomført | Valgfri, [SCRUM-45](https://stiodi.atlassian.net/browse/SCRUM-45) |
| **SM-6** Etterprøvbart kostnadsanslag O1–O5 | `test_one_move_and_exact_cost_o1_o2`, `test_missing_rate_preserves_rule_status_o3`, `test_o4_new_version_recalculates_cost_from_new_rate`, `test_interval_supplement_and_assignment_rounding_o5` | Automatisk |

## Lokal stikkprøve av «Si mer»

Prøven [13.12.2026](../.logs/sirclaudealot/983-2026-12-13-19-11-11-integrer-si-mer-frontend.md)
ga validerte modellsvar i tre demoscenarier. Den 14.12.2026 ble dette kontrollert
på nytt mot backend fra `0a98b57`, med Ollama og `gemma3:12b` (`b92b218582c5`)
på en NVIDIA GeForce RTX 5070 Ti. Ollama rapporterte 100 % GPU for modellen.
Kallene gikk til appens `/api/explain/week` og `/api/explain/context`, med
tidsgrense på 12 sekunder og syntetiske data. De tre første kallene traff
tidsgrensen og returnerte beregnet standardreserve. Etter at modellen var
lastet, ble alle tre svarene godkjent og merket «KI · kontrollerte fakta».

| Scenario | Kontrollert resultat | Tid med lastet modell |
|---|---|---:|
| Ukeplan, `fjordglott` versjon `1.0.1+2026-12-14` | 27 av 27 plasser dekket på 22 vakter | 1,89 s |
| Direkte erstatter, `hovedscenario` versjon `1.0`, A01 på X med P1 | A02 øverst. 24 → 32 uketimer og ingen flytting | 3,25 s |
| Udekket vakt, `ingen-direkte` versjon `1.0`, A01 på X med P1 | Åtte regelavvik og ingen beståtte forslag | 1,51 s |

Tidene er enkeltmålinger. Stikkprøven gjelder lokal «Si mer» og reserve ved
tidsavbrudd. FR-18s «Forklar forskjellen» bruker [en egen modelltilkobling](modelltilkobling.md#valgfri-claude-haiku-55-for-forklar-forskjellen).

## Brukerreiser og kontrolltilfeller i SM-2

| Tilfelle | Kontrollbevis |
|---|---|
| **UJ-1** Direkte erstatter, P1 og P2 | `test_main_oracle_and_sorting_without_mutation`, `test_k7_main_scenario_follows_both_combined_orders`. E2e: «fravær og grense 0 gir hovedfasiten» og «morgenmenyen åpner UJ-1 med P1 og P2 og beholder øktvalget ved bytte» med emulert berøringsskjerm på 390 px |
| **UJ-2** Én flytting | `test_one_move_and_exact_cost_o1_o2`, `test_b_only_move_is_kept_when_y_stays_covered_and_c_also_qualifies`. E2e: «én flytting: grense 0 har ingen valgbare, grense 1 dekker begge vakter» |
| **UJ-3** Kandidat mangler opplysninger | `test_missing_and_completed_data` (`mangler`), `test_ties_and_missing_p2`. E2e: «øvrige funn … V01s uavklarte tilgjengelighet» |
| **F5** Tilbud, aksept og avslag | `session.test.ts` «alle berørte må akseptere; avslag og ventende er separate tilstander». App-test «A → B → A bevarer svar». E2e: «valg og tilbud endrer ikke vaktlisten» |
| **F6** Delvis svar på omfordeling | `session.test.ts` (samme test). E2e: «én flytting … med to aksepter» |
| **F7** Valg uten tilbudssteg | App-test «F7: valg uten tilbudssteg viser «aksept ikke simulert»» |
| **D2** Oppdatert plan | `test_api_dataset_updates_and_out_of_scope` (`oppdatert-plan`). App-test «datasett A → B → A krever ny aksept». E2e: «datasettbytte beholder tidligere valg som historikk uten gjeldende aksept» |
| **D3** Uendret datasett | `test_api_dataset_updates_and_out_of_scope` (`uendret` gir `unchanged`), `test_roster_version_tracks_source_even_when_the_assignments_output_is_unchanged` |
| **D4** Komplettert grunnlag | `test_missing_and_completed_data` (`mangler-komplettert` gir V01 bestått) |
| **D5** Valg uten varig logg | App-test «A → B → A bevarer svar for riktig forslag uten å endre vaktlisten». E2e: «valg og tilbud endrer ikke vaktlisten» |
| **D8** Tidligere valg etter oppdatering | App-test «datasettbytte arkiverer valg og svar og bevarer gyldig fravær». E2e: «datasettbytte beholder tidligere valg som historikk» |
| **M1–M2** Flere fravær etter hverandre | `test_m1_m2_cumulative_absences_preserve_source_staffing` |
| **FR-11** Avbrutt søk | `test_fr11_search_stops_at_combination_limit_and_is_marked_incomplete`, `test_fr11_bundled_datasets_never_reach_the_default_limit`. App-test «avbrutt søk vises som ufullstendig» |

## Feil input, gjentatte handlinger og drift uten KI-nøkkel

| Krav (NFR-3/4) | Kontrollbevis |
|---|---|
| Ugyldig handling | `test_preview_and_invalid_absence`, `test_invalid_full_models_rejected`. E2e: «ugyldig fraværsskjema gir koblede feltfeil og ingen simulering» |
| Gjentatt handling | `test_api_absence_idempotence_and_unchanged_source`, `test_duplicate_absences_keep_the_same_proposal_identity`. E2e: «gjentatte klikk på søk gir ett gyldig resultat» |
| Backend svarer ikke | App-test «viser feilmelding når backend ikke svarer». E2e: «backend utilgjengelig gir norsk feil, og «Prøv igjen» laster grunnlaget» |
| Uten KI-nøkkel | `test_no_key_uses_rule_based_without_client`, `test_api_without_key_reports_standard`. Hele e2e-settet kjører uten nøkkel |
| Tidsavbrudd og modellfeil | `test_timeout_gives_standard_explanation`, `test_model_error_and_refusal_give_standard_explanation`, `test_quota_is_per_session_and_stops_model_calls` |

## Avgrensning

- D6 og D7 hører til Bør-funksjoner og testes ikke.
- SM-3 og SM-5 krever personer utenfor gruppen og kan ikke automatiseres.
- Testene bruker syntetiske datasett. De viser at reglene og flyten oppfører
  seg som spesifisert, ikke at scenarioreglene dekker lov og avtaler.
