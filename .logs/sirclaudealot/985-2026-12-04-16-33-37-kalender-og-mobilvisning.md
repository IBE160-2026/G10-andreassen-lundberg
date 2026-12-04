# Aktuell demouke og mobilvisning

## 2026-12-04 kl. 16:33 — SirClaudealot

### Oppgave
Gjør dagens dato tydelig i Fjordgløtt-demoen og legg inn bytte til mobilvisning fra PC.

### Plan
- Knytt Fjordgløtt-planen til inneværende Oslo-uke og vis demoens vurderingstid separat.
- Bruk samme responsive layout og økttilstand ved bytte av visning. Se [spesifikasjonen](../../_bmad-output/implementation-artifacts/spec-kalender-og-mobilvisning.md).

### Resultat
Codex implementerte endringen i `8b8a34b0ed198b4001dfe0e9a4c60d3011934c61`.
Kontrollpakken besto med 102 backendtester, 27 frontendtester og 15
nettlesertester, inkludert visningsbytte og ukeskift. Brukssteg og
datoversjonering er oppdatert i [Fjordgløtt-veiledningen](../../docs/fjordglott-driftssenter.md).

### Åpne punkter
Ingen.
