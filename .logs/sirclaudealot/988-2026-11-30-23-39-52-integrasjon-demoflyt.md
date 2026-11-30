# Integrasjon av demoflyten

## 2026-11-30 kl. 23:39 — SirClaudealot

### Oppgave

Før læringspunktet om parallelt arbeid til evalueringen og start samordningen av grenene.

### Plan

- Integrer demokommandoene på en gren fra origin/main og gjenbruk Playwright-oppsettet der.
- Kontroller det bygde demomiljøet og API-et. Se [spesifikasjonen](../../_bmad-output/implementation-artifacts/spec-integrer-demokommandoer.md).

### Resultat

- Commit c177c322563fc989f817e96490afdf29b248c347 innfører demokommandoene og en HTTP-kontroll i CI.
- Samlet kontroll besto alle ti steg. Den ferdigbygde appen lastet data i Chromium ved 390 px.
- Læringspunktet er ført i [egenkontrollen](../../docs/sensor-egenkontroll.md#læringspunkt-til-evalueringen-30112026).

### Åpne punkter

- Fjordgløtt, mobilkalenderen og hurtigfraværet gjenstår i integrasjonen. Turnusgeneratorens plass i leveransen er fortsatt en egen avklaring.
