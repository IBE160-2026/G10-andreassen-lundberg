# Fjordgløtt driftssenter

Fjordgløtt er et fiktivt driftssenter som håndterer daglig drift, henvendelser på vakttelefonen og tekniske hendelser. VaktMatch viser mandag til søndag i inneværende uke i Oslo. Dagens dato er merket «I dag», og den simulerte vurderingen bruker onsdag kl. 06.30. Alle navn, arbeidsforhold, tider og satser er konstruert for demoen.

## Arbeidsplassen

| Arbeidsområde | Bemanning |
|---|---|
| Driftsvakt dag kl. 07–15 | To på hverdager og én på lørdag |
| Vakttelefon kl. 07–15 | Én mandag til lørdag |
| Teknisk beredskap kl. 07–15 | Én på hverdager |
| Driftsvakt kveld kl. 14–22 | Én på hverdager |

Senteret er stengt søndag. Mandag i den neste uken er med for å gi regelkontrollen nabovakter. De fire foregående ukene har samme åpningstider og enkelte bytter i hvem som faktisk jobbet.

| Person | Kompetanse | Avtalte uketimer |
|---|---|---:|
| Maja Solvik | Driftsvakt | 32 |
| Jonas Eikrem | Driftsvakt, vakttelefon | 40 |
| Nora Vågset | Driftsvakt, vakttelefon | 40 |
| Sander Årnes | Driftsvakt, teknisk beredskap | 32 |
| Selma Breivik | Driftsvakt, teknisk beredskap | 32 |
| Emil Hovland | Driftsvakt | 24 |
| Amira Bakke | Driftsvakt, vakttelefon | 24 |
| Henrik Dahlmo | Driftsvakt, teknisk beredskap | 32 |
| Lea Strandli | Driftsvakt, ekstern vikar | 24 |
| Iben Sæther | Driftsvakt, vakttelefon og teknisk beredskap, ringevikar | 24 |
| Tobias Rønning | Driftsvakt og vakttelefon, ringevikar | 24 |

Tilgjengeligheten er bekreftet for de planlagte vaktene og for noen avtalte ekstravinduer. Lea har ukjent tilgjengelighet i startversjonen. Flere har færre tildelte timer enn avtalt denne uken, slik at det er rom for noen ekstravakter. Vaktene i den publiserte planen er låst, bortsett fra onsdagens vakttelefon, som kan omfordeles. Oppgitte timer og satser inngår i den eksisterende scenariokontrollen og det syntetiske kostnadsanslaget.

Iben er tilgjengelig kl. 07–15 mandag, tirsdag, torsdag, fredag og lørdag.
Tobias er tilgjengelig kl. 14–22 på hverdager og kl. 07–15 på lørdag.
Demodataene gir minst én av dem rett kompetanse og tilgjengelighet for
19 av 22 vakter vurdert enkeltvis. Regelkontrollen avgjør hvert forslag.

## Prøv samme arbeidsuke med tre grunnlag

Trinnene under gjelder fullversjonen på PC. Morgenvisningen bruker dagens
Oslo-dato kl. 06.30, viser tildelte ansatte for dagen og søker én direkte
erstatter ved fravær. **KI-hjelp** i fraværskortet forklarer hva vakta
mangler og hva lederen kan gjøre. Med et forslag viser den hvile rundt
vakta, uketimer i planen og registrerte timer forrige uke.
**Mer om vurderingen** åpner forklaring og kilde.
Hjelpen bruker regelfunnene hvis språkmodellen er utilgjengelig eller
søket mangler et direkte forslag.
De to visningene beholder hver sin lokale demoøkt.

1. **Fjordgløtt driftssenter, v1.0.1.** Finn onsdagens driftsvakt kl. 07–15 i vaktkalenderen og velg **Åpne fravær**. Velg **Marker fravær på vakta** for Maja. Bemanningen går fra 2 av 2 til 1 av 2, og søket starter med grense 0. Henrik blir igjen. Med søkegrense 0 kommer Amira først med P1 (24 → 32 t) og Nora først med bare P2 (32 → 40 t). Selma har bare 9 timer fra tirsdagens kveldsvakt. Leas tilgjengelighet er uavklart. Bruk **Ring nå** for å simulere anrop og **Registrer svar** for å simulere svar. **Forklar forskjellen** er tilgjengelig inne på alternativet.
2. **Prøv søkegrense 1 i samme plan.** Jonas kan flyttes fra vakttelefonen til driftsvakten hvis Amira eller Nora dekker vakttelefonen. Velg et slikt forslag for å simulere svar fra begge.
3. **Fjordgløtt – vikaren har meldt seg ledig, v1.1.1.** Last inn via **Datagrunnlag**. Majas simulerte fravær beholdes. Velg **Vurder gjeldende målskift på nytt** fra ukesoversikten, sett søkegrensen til **0** og velg **P1** som eneste kriterium. Trykk **Finn alternativer**. Lea er nå bekreftet ledig onsdag kl. 07–15 og kommer først med 8 planlagte timer etter forslaget.
4. **Fjordgløtt – oppdatert vaktplan, v1.2.1.** I denne demoversjonen er Majas fravær kildeført og Amira er tildelt onsdagsvakten. Denne vakten har null udekkede plasser. Tidligere tilbud og svar vises i økthistorikken hvis de ble simulert.

Prøv deretter et nytt fravær i den oppdaterte planen. Velg fredag i vaktkalenderen. På driftsvakten kl. 14–22 velger du **Åpne fravær** og simulerer fravær for Sander Årnes. Med P1 rangerer Tobias først. Maja og Henrik er også direkte alternativer. Ved fravær på fredagens tekniske vakt kan Iben dekke vakta. Onsdagens bemanning beholdes.

## Prøv et ukeutkast

Åpne **Turnusforslag** i ukesoversikten for Fjordgløtt v1.0.1 før du markerer
fravær. Velg **Lag ukeplan**. Forhåndsvisningen viser personer per vakt,
utkastets versjon og antall udekkede plasser. Velg **Bruk ukeplan i demoen**
for å åpne utkastet i samme kalender. Når Maja registreres fraværende på
onsdagens driftsvakt i utkastet, vurderes erstatterne på nytt med utkastets
tildelinger. På onsdagens tekniske vakt kan du prøve fravær uten en direkte
erstatter og deretter utvide søket til grense 1.

## Utvid grunnlaget

Vaktplan, kompetanse, satser, tilgjengelighet og kildeoppdateringer ligger i [generatoren](../backend/data/generate_fjordglott.py). Endre den og gjenskap JSON-filene fra reporoten:

```powershell
uv run --project backend python backend/data/generate_fjordglott.py
```

Ved innlasting flytter VaktMatch plan, kontrollperiode og tilhørende tidsvinduer til demouken. Ukestart inngår i versjonen. Når uka skifter i en åpen fane, bruker du **Last inn denne uka** før en ny vurdering. JSON-malene har faste referansedatoer.

Bruk en ny datasett-ID og versjon for en oppdatering som skal kunne velges i appen. Behold familie-ID og relevante vakt- og person-ID-er når det er samme arbeidssted og plan. Da kan appen vise endringer og videreføre fravær som fortsatt er gyldige. Test at grunnplanen er dekket, at en person har kompetanse og bekreftet tilgjengelighet for egne vakter, og at uke- og hvilekontrollen fortsatt har grunnlag på tvers av ukegrensene. [Data- og HTTP-kontrakten](api-demoflyt.md)
