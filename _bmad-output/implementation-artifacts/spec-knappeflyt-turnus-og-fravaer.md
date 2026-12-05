---
title: 'Direkte tilgang til turnusforslag og tydeligere fraværsknapper'
type: 'bugfix'
created: '2026-12-05'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="Odins oppdrag om å gjennomgå knappene">

## Intent

Gjør turnusforslaget tilgjengelig fra ukeoversikten med ett trykk. Den synlige handlingen lager en forhåndsvisning. Brukeren skal kunne se og forkaste forslaget eller velge å bruke det i demoøkten. Grunnlag, vilkår for tilbud om ukeutkast og fokus ved feil og forkasting skal fungere gjennom gjeldende flyt.

Gi de to handlingene i fraværsskjemaet navn som viser om appen søker etter erstatter med en gang. Oppdater demoinstruksjonene og kontrollene til de synlige knappetekstene.

</frozen-after-approval>

## Implementation Notes

- Commit `5e17e9f` innførte turnusforslaget i et sammenleggbart felt med teksten «Valgfritt forsøk». Den synlige knappen i ukesoversikten fjerner ett trykk. Forhåndsvisningen viser tildelinger og udekkede plasser før brukeren velger å bruke eller forkaste utkastet.
- «Simuler fravær og søk» søker straks med grense 0. «Simuler uten søk» åpner vurderingen slik at brukeren kan velge søkegrense og kriterier først. Demoinstruksjonene bruker de nye navnene.
- Ved databyttet ser brukeren hva som endres før innlasting. I kontaktflyten simulerer knappene ulike handlinger. «Vurder gjeldende målskift på nytt» fungerer som snarvei etter innlasting av nye vaktdata.

## Gjennomgang og kontroll

- Den nye nettlesertesten avdekket at en utsatt fokusendring kunne kjøres før overskriften var montert. Fokus flyttes nå etter at visningen er oppdatert. Testene sjekker også fokus ved forkasting og ved versjonsfeil under generering og bruk.
- Gjennomgangen fant gamle knappetekster i kontrollskriptene fra november. Kontrollrapporten viser nå til Git-versjonen for historisk reproduksjon og til README for gjeldende tester. Teksten i forhåndsvisningen presiserer at generatoren beholder låste tildelinger.
- Lint, produksjonsbygget, 26 frontendtester og 15 Chromium-tester besto. Det ferdige bygget ble også prøvd med tastatur ved 320, 390 og 1280 px i Chromium og 390 px i Firefox.
