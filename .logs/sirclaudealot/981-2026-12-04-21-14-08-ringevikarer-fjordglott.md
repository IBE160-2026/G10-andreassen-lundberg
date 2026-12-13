# Ringevikarer i Fjordgløtt

## 2026-12-04 kl. 21:14 — SirClaudealot

### Oppgave

Legge inn ringevikarer som kan dekke de fleste vaktene i Fjordgløtt-demoen
ved enkeltfravær.

### Plan

- Bruke utfyllende dag- og kveldsvinduer i de eksisterende demodataene.
- Kontrollere direkte forslag og svaret i mobilflyten. [Spesifikasjon](../../_bmad-output/implementation-artifacts/spec-ringevikarer-fjordglott.md)

### Resultat

To fiktive ringevikarer kan velges gjennom ordinær regelkontroll for 19 av
22 vakter, vurdert enkeltvis. Mobilen merker dem som «Ringevikar» når de
foreslås. [Fjordgløtt-scenarioet](../../docs/fjordglott-driftssenter.md)

Prosjektsjekken bestod med 105 backendtester, 27 frontendtester og 20
nettlesertester. En kontroll av den lokale demoen ved 390 px bekreftet
begge fredagsforslagene og simulert svar. Kodeendringen ligger i dca2aed06da95b51bec561d8f86ce73c07d34bb3.

### Åpne punkter

Ingen.
