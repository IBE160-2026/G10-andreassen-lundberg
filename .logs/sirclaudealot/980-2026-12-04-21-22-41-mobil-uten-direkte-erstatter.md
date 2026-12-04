# Gråmarkering uten direkte erstatter på mobil

## 2026-12-04 kl. 21:22 — SirClaudealot

### Oppgave

Markere i dagens bemanning hvilke vakter som vil stå uten en bekreftet
direkte erstatter ved fravær.

### Plan

Bruke ordinært direkte søk på dagens tildelinger og vise resultatet i
bemanningslista. [Spesifikasjon](../../_bmad-output/implementation-artifacts/spec-mobil-uten-direkte-erstatter.md)

### Resultat

Mobilen gråmarkerer de aktuelle vaktene og lar fraværet registreres fra
samme liste. Statusen beregnes på nytt etter fravær og er dokumentert i
[API-kontrakten](../../docs/api-demoflyt.md).

Prosjektsjekken bestod med 106 backendtester, 27 frontendtester og 21
nettlesertester. Onsdagens tekniske vakt ga gråmarkering, og fredagens
faktiske morgenplan ga ingen. Kodeendringen ligger i 84e14efefff0772af510721c6ae31a43c718e745.

### Åpne punkter

Ingen.
