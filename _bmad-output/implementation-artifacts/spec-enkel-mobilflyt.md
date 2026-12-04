---
title: 'Enklere mobilflyt'
type: 'feature'
created: '2026-12-04'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Brukerens bestilling">

## Intent

Mobiloversikten og hurtigflyten for fravær skal vise neste relevante handling
med omtrent to til fire synlige valg. Legg øvrig navigasjon i Meny og la
brukeren åpne avansert søk og sammenligning ved behov. Bruk samme flyt på
telefon og i mobilvisning fra PC.

</frozen-after-approval>

## Implementation Notes

- Bruk velgere for dag og vakt i mobilkalenderen. Vis én vakt om gangen.
- Behold fravær, direkte forslag og simulert svar i hovedflyten. Åpne
  resultatlisten når brukeren utvider søket til én flytting.
- Alle ti steg i kontrollpakken besto, inkludert 15 nettlesertester.
  Den ferdigbygde mobilappen ble også prøvd med direkte svar og utvidet søk.

## Review Triage Log

- Middels, rettet. Mobilmenyen holder seg innenfor forhåndsvisningen på PC.
- Middels, rettet. Når en vakt både kan vurderes og åpnes for fravær, er begge
  handlingene tilgjengelige under «Handlinger for vakta».
- Middels, rettet. Hurtigsøk uten ringekandidat flytter tastaturfokus til en
  synlig melding.
- Middels, rettet. Simulert tilbud på mobil flytter fokus videre til svar.
- Lav, rettet. Valghistorikk og retur samles under «Flere valg» når begge er
  tilgjengelige på svarskjermen.
- Middels, rettet. Mobilen viser ett rangert forslag om gangen, med egne
  utdypinger for søkeinnstillinger, kontroll, historikk og forklaring.
