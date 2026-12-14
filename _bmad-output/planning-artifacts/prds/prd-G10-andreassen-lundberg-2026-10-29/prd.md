---
title: VaktMatch – PRD
status: final
created: 2026-10-29
updated: 2026-12-13
---

# PRD: VaktMatch

*(Skrevet: Claude Code · 29.10.26, etter Stians valg av kjerne og prioriteringer.
Gjennomgått mot BMAD-rubrikken i [review-rubric.md](review-rubric.md).
Oppdatert av Codex 30.10.26 etter Odins valg av en komplett, avgrenset demoflyt
og presisering av merverdien. Kilde og endringer står i §7.2. Dette er ingen
ny felles detaljgodkjenning eller full godkjenning av alle PRD-krav.
Kilde- og Jira-avstemming er utført av Codex 31.10.26 i SCRUM-46; se
[kontrollgrunnlaget](../../../../docs/scrum-46-prd-avstemming.md).
Redaksjonelt omarbeidet av Claude Code 30.11.26 på Stians oppdrag etter
faglærers tilbakemelding (punkt 4.4 og 4.5): beslutningsopphav er samlet i
§7.2, brukerreisene er delt og status er satt til `draft` til spørsmål 3–5 i
§9 er lukket. Omfang og prioriteter er uendret; se
[oppfølgingen](tilbakemelding-prd-oppfolging.md).
Satt til `final` 13.12.26 av Claude Code på Stians oppdrag etter at spørsmål 3–5
i §9 og kuttlinjen i Må (punkt 4.1) ble lukket; se §9.)*

## 0. Formål og grunnlag

PRD-en gjør [produktbriefen](../../../../productbrief.md) om til nummererte,
testbare krav som Jira-saker, commits og tester kan vise til. Den er skrevet for
gruppen, for videre BMAD-arbeid (UX, arkitektur, stories) og for sensor, som
vurderer appen mot det briefen lovet.

PRD-en gjentar ikke detaljene som allerede er besluttet. Den viser til:

- [Demoscenarioet](../../../../docs/demoscenario-fravaer.md) for R1–R5, P1/P2,
  kontrolltilfeller og forventede svar (S1–S5, H1–H5, F1–F7, D1–D8).
- [Forslag ved frafall](../../../../docs/forslag-ved-frafall.md) for søkemetode,
  låser, vurderingstidspunkt og resultatstatuser.
- [Teknologi og arbeidsdeling](../../../../docs/teknologivalg.md) og
  arkitekturen fra SCRUM-18 for tekniske valg.
- [Researchrapporten fra 26.10.26](../../research/user-voice-vaktmatch-brukerbehov-og-prd-grunnlag-2026-10-26/research.md)
  for brukerbehov, lignende løsninger og KI-forklaringer.
- [Leveringskravene](../../../../docs/ibe160-leveringskrav.md) og
  sensorveiledningen for del 1.

Kravene er delt i **Må** (kjerneflyten som skal fungere fra start til slutt) og
**Bør** (utvidelser som bygger på kjernen). Avvik fra briefen står i §7.2.

## 1. Visjon

Målet er å gjøre det raskt og enkelt å finne bemanningsløsninger når flere
ansatte melder fravær om morgenen, med synlig grunnlag for fair fordeling,
tryggere tildelingsbeslutninger og økonomiske avveininger. Førsteversjonen
håndterer fravær ett etter ett; samlet løsning for flere samtidige fravær
vurderes senere. Dette er ønsket merverdi, presisert av Odin 30.10.26, og er
ennå ikke dokumentert som bruker- eller kostnadseffekt.

VaktMatch hjelper en skiftleder som får beskjed om fravær kort før vaktstart.
Lederen ser hvem som kan ta vakten, hva det betyr for resten av planen og hva
som er usikkert. Faste regler i kode kontrollerer kompetanse, tilgjengelighet,
kollisjoner, hviletid og timetall. Forklaringen gjør resultatet forståelig.
Lederen bestemmer selv, og VaktMatch endrer aldri vaktene.

Det viktigste løftet er at appen **aldri viser et regelbrudd som gyldig**. En
kandidat er bare «oppfyller scenarioreglene» når alle kontroller er bekreftet.
Kjente brudd vises som regelavvik, og manglende data vises som uavklart.

Prosjektet er en studieprototype med syntetiske data for én fiktiv
arbeidsplass. Det skal demonstrere en avgrenset, etterprøvbar arbeidsflyt, ikke
et ferdig bemanningssystem. Det er ikke dokumentert at kombinasjonen er unik i
markedet (se researchrapporten).

**Kjernesetning:** VaktMatch er vellykket hvis en leder på under fem minutter
kan se hvem som kan ta vakten, hva det betyr for resten av planen og hva som er
usikkert, uten at appen noen gang viser et regelbrudd som gyldig.

## 2. Målbruker

Målbrukeren er en skiftleder i en drift- eller vaktsentral med døgn- eller
dagturnus, vakttelefon og tekniske vakter, slik Fjordgløtt driftssenter er
modellert ([demoarbeidsplassen](../../../../docs/fjordglott-driftssenter.md)).
Scenarioene skal være troverdige for denne typen leder (§9, spørsmål 5).

### 2.1 Oppgaver brukeren skal få løst

- Finne en erstatter som faktisk oppfyller reglene, raskt og under tidspress.
- Se konsekvensene for andre ansatte og vakter før valget tas.
- Forstå hvorfor en kandidat står øverst, og velge en annen med åpne øyne.
- Se hva som mangler av opplysninger, og hvilken vurdering det hindrer.
- Kunne forklare valget i ettertid.

Problemets hyppighet og mulig tidsbesparelse er ikke validert med målgruppen
(se briefen og researchrapporten).

### 2.2 Ikke målbrukere i førsteversjonen

Ansatte og vikarer som skal motta eller svare på tilbud, HR og lønn, og planleggere
som lager hele turnuser over lengre perioder.

### 2.3 Brukerreiser

Kari, Jonas og Amira er konstruerte eksempelpersoner, ikke intervjuede brukere.
Alle tre er skiftledere på den samme fiktive arbeidsplassen.

- **UJ-1. Kari finner en erstatter før vakten starter.**
  Onsdag kl. 07.00 melder A01 seg syk fra vakten 08.00–16.00. Kari åpner
  VaktMatch på mobilen, velger «Meny → Åpne fullversjon» og laster inn
  «To direkte alternativer». Hun velger A01 og vakten og trykker «Simuler uten søk».
  Vakten vises som udekket. Hun trykker «Finn alternativer». Sammenligningen
  viser at A02 og A03 oppfyller scenarioreglene, mens A04–A08 har regelavvik og
  V01 er uavklart. Med P1 står A02 først (32 timer mot 40). Kari bytter til P2
  og ser at A03 kommer først. Hun undersøker A03, leser forklaringen og ser at
  ingen andre vakter flyttes. Hun markerer A03 som valgt. Vaktlisten er
  uendret. Reisen slutter her; det som skjer etter valget, står i UJ-5.
  **Kanttilfelle:** Kari undersøker A05 og ser at hvilen før vakten bare er
  8 timer (R4). A05 kan ikke velges som bestått alternativ.

- **UJ-2. Jonas finner ingen direkte erstatter, men én flytting løser det.**
  Jonas har det samme utgangspunktet som Kari i UJ-1, men ingen ledig person
  oppfyller reglene. Med søkegrense 0 viser VaktMatch «Ingen direkte erstatter
  innenfor scenarioreglene». Jonas setter søkegrensen tilbake til 1 og søker
  på nytt. Nå vises et forslag der B flyttes fra en annen vakt og C dekker
  vakten B forlater. Begge vakter er dekket og alle berørte består R1–R5.
  Konsekvensene for B og C vises separat.
  **Kanttilfelle:** Ingen kan dekke vakten B forlater. Forslaget vises som
  delvis dekning med den nye udekkede vakten synlig, og rangeres ikke som en
  komplett løsning.

- **UJ-3. Amira ser at en mulig kandidat mangler opplysninger.**
  A02 og A03 er utilgjengelige. V01 har riktig kompetanse, men tilgjengeligheten
  er ikke registrert. VaktMatch viser V01 som uavklart med teksten
  «Tilgjengelighet for V01 må avklares», og sier ikke at ingen kan ta vakten.
  Amira laster et forhåndslaget, komplettert datasett. Endringen og ny kontroll
  vises før V01 presenteres som ferdig vurdert.

- **UJ-4. Sensor kjører appen.**
  Sensor kloner repoet, følger README og starter backend og frontend uten konto
  eller nøkkel. Sensor kjører UJ-1 og UJ-2 med demodataene, prøver feil input
  (for eksempel ingen valgt vakt) og kjører testene slik README beskriver.

- **UJ-5. Kari følger opp valget, kostnaden og neste fravær.**
  Fortsettelse av UJ-1 etter at Kari har valgt A03. Kostnadsanslaget for
  alternativene viser syntetiske satser, tillegg og forskjellen fra gjeldende
  grunnlag. Kari simulerer et tilbud til A03 og velger svaret med en
  demohandling. En aksept vises separat fra regelstatus og gjennomfører ingen
  vaktendring; Kari ringer A03 selv. Deretter laster hun et forhåndslaget,
  oppdatert datasett. Endringsoversikten og en ny vurdering vises, og det
  tidligere valget og svaret står som historikk på gammel dataversjon uten å
  gi automatisk aksept. Ved et nytt fravær bruker hun samme flyt på gjeldende
  data; en tidligere løsning regnes først som innført når en separat
  demooppdatering viser den nye bemanningen.
  (UJ-5 ble skilt ut fra UJ-1 30.11.26 og har fått nummeret etter UJ-4.)

## 3. Begreper

Begrepene brukes slik i hele PRD-en.

- **Arbeidsuke** – uke 5 i demoen (12.–18.10.2026), ferdig planlagt.
- **Historikk** – uke 1–4. Vises som kontekst og endres aldri av søket.
- **Nabovakt** – vakt i uke 4 eller uke 6 som påvirker hvile- eller timekontrollen.
- **Fravær** – en ansatt som ikke kan ta en tildelt vakt. I demoen simuleres
  fraværet, og datasettfilen endres ikke.
- **Målskift** – vakten som mangler bemanning etter et fravær. I brukerreisene
  kalles den også «vakten».
- **Udekket behov** – en bemanningsplass på en vakt som ingen aktiv tildeling dekker.
- **Økt** – det aktive besøket i én nettleserfane. Avsluttes når fanen lukkes.
  En *arbeidsøkt* i NFR-8 er gruppens arbeidsøkt i repoet, ikke en nettleserøkt.
- **Vikar** – forhåndsgodkjent ekstern person som kan kontrolleres som kandidat
  (V01 i demoen).
- **Kandidat** – intern ansatt eller forhåndsgodkjent ekstern vikar som undersøkes.
- **R1–R5** – scenarioreglene: R1 kompetanse, R2 tilgjengelighet, R3 kollisjon,
  R4 minst 11 timer hvile og R5 høyst 40 timer på sju dager (se §4.2).
- **Tilbud** – simulert forespørsel til kandidaten om å ta vakten, med statusene
  sendt, venter, akseptert og avslått (FR-20). Ingen ekte utsending.
- **Alternativ** – en hypotetisk sluttplan som dekker målskiftet: direkte
  erstatning eller omfordeling med én flytting.
- **Flytting** – en eksisterende, framtidig, ulåst tildeling flyttes til
  målskiftet, og en annen person dekker vakten som blir ledig.
- **Søkegrense** – 0 (bare direkte erstattere) eller 1 (også én flytting). Standard er 1.
- **Kontrollstatus** – *oppfyller scenarioreglene*, *regelavvik* eller *uavklart*.
- **Dekning** – full eller delvis/udekket.
- **Søkestatus** – fullført, avbrutt/feilet eller ikke kjørt – utenfor omfang.
- **Vurderingstidspunkt** – demoens faste «nå». Styrer hva som regnes som påbegynt.
- **Lås** – lederens markering av at en tildeling ikke skal foreslås flyttet.
- **Sorteringskriterium** – P1 (færrest planlagte timer etter tildeling) eller
  P2 (lavest andel av avtalt timetall).
- **Standardforklaring** – regelbasert tekst generert fra kontrollresultatet.
- **KI-forklaring** – tekst fra en språkmodell som bygger på samme grunnlag.
- **Dataversjon** – identifikator for datasettet en vurdering bygger på.

## 4. Funksjoner og krav

Hvert krav har prioritet og Jira-sak. Kontrolltilfellene (S, H, F, D) står i
demoscenarioet og er fasiten for testene.

### 4.1 Datagrunnlag

**Beskrivelse:** Lederen ser arbeidsuken, historikken, ansatte, kompetanser og
bemanningsbehov fra et syntetisk datasett. Datasettet er en versjonert fil.
Realiserer UJ-1 og UJ-4.

#### FR-1: Laste demodatasett (Må · SCRUM-19, SCRUM-20)
Systemet laster et syntetisk datasett med ansatte, vikarer, kompetanser,
tilgjengelighet, vakter for uke 1–6 der det trengs, avtalte timer og dataversjon.
- Datasett som ikke følger datamodellen avvises med en forståelig feilmelding;
  appen krasjer ikke.
- Dataversjonen vises i grensesnittet.
- Datasettet dekker alle kontrolltilfellene som testene bruker.
- Datasettet har 8–10 interne ansatte og minst én forhåndsgodkjent ekstern
  vikar, som i briefens omfang.

#### FR-2: Vise datagrunnlaget (Må · SCRUM-21)
Lederen ser ansatte, vakter og bemanningsbehov for arbeidsuken.
- Udekket behov er synlig uten å åpne detaljer.
- Fungerer på mobil og PC (NFR-2).

#### FR-3: Simulere fravær (Må · SCRUM-22)
Lederen velger en ansatt og en vakt i arbeidsuken og simulerer fravær.
Realiserer UJ-1; gjentatt fravær realiserer UJ-5.
- Den fraværende teller ikke som bemanning, og målskiftet vises som udekket (D1).
- Handlingen endrer ikke datasettfilen.
- Flyten kan gjentas for et nytt fravær, med ett målskift om gangen. Tidligere
  fravær beholdes. Valg eller simulert aksept reserverer ingen ansatte.
  En tidligere løsning inngår først som endret bemanning når et oppdatert
  datasett viser den; se M1–M2 i demoscenarioet.
- Ugyldige valg (ingen ansatt, vakt utenfor uke 5, påbegynt vakt) gir en
  forklarende melding.

### 4.2 Regelkontroll R1–R5

**Beskrivelse:** Regelmotoren kontrollerer hver kandidat mot R1 kompetanse,
R2 tilgjengelighet, R3 kollisjon, R4 minst 11 timer hvile og R5 høyst 40 timer
på sju dager, slik demoscenarioet definerer dem. Dette er produktets viktigste
løfte. Realiserer UJ-1, UJ-2 og UJ-3.

#### FR-4: Kontrollere en kandidat (Må · SCRUM-24, SCRUM-25, SCRUM-26)
Systemet kontrollerer en kandidat mot R1–R5 i den hypotetiske sluttplanen.
- Resultatet for A02–A08 og V01 i hovedeksemplet stemmer med demoscenarioets tabell.
  Nøkkeltilfelle: A02 og A03 oppfyller scenarioreglene, A04–A08 har regelavvik
  (blant annet A05 med 8 timer hvile, R4) og V01 er uavklart (R2).
- Grenseverdier stemmer: nøyaktig 11 timer hvile og nøyaktig 40 timer består;
  slutt lik start er ikke overlapp.
- Ved kjent kollisjon vises R3-bruddet, og hvile kan markeres som ikke vurdert.

#### FR-5: Sette kontrollstatus (Må · SCRUM-24)
Systemet gir hver kandidat én kontrollstatus.
- *Oppfyller scenarioreglene* bare når alle fem regler er bekreftet oppfylt.
- *Regelavvik* når minst ett brudd er kjent, også om andre data mangler.
- *Uavklart* når ingen brudd er kjent, men nødvendige data mangler. Det vises
  hvilken kontroll som hindres.

#### FR-6: Ta med nabovakter (Må · SCRUM-56)
Hvile- og timekontrollen bruker nabovakter i uke 4 og uke 6.
- H4 og H5 gir forventet resultat.
- Manglende nabovaktgrunnlag gir uavklart, ikke bestått.

#### FR-7: Vise regelgrunnlaget (Må · SCRUM-24)
Lederen kan se hva hver regel kontrollerer, kilde og begrensning.
- R4 og R5 merkes som forenklede scenarioregler, ikke en garanti for lovlighet.

#### FR-8: Konsekvenser for andre vakter (Må · SCRUM-27)
Systemet beregner timer og hvile etter tildeling for alle berørte ansatte.
- For hver berørt person vises timer før og etter og hvile før og etter.
- Ved flytting (F2) vises konsekvensene for både personen som flyttes og
  personen som dekker vakten som blir ledig.
- A02s timer forblir 24 når A03 undersøkes (demoscenarioet, «Lederen velger»).

### 4.3 Finn alternativer

**Beskrivelse:** «Finn alternativer» søker etter direkte erstattere og, ved
søkegrense 1, omfordeling med én flytting. Søket følger
[forslag ved frafall](../../../../docs/forslag-ved-frafall.md). Realiserer UJ-1 og UJ-2.

#### FR-9: Søke med søkegrense (Må · SCRUM-32, SCRUM-37)
Lederen velger søkegrense 0 eller 1 (standard 1) og starter søket.
- F1–F4 gir forventet resultat. Nøkkeltilfelle (F2): der B flyttes fra Y til X
  og C dekker Y, utelates forslaget ved søkegrense 0 og vises som komplett ved
  søkegrense 1 bare når begge vakter er dekket og alle berørte består R1–R5.
- Bare komplette alternativer med full dekning og bestått kontroll for alle
  berørte rangeres som løsninger.

#### FR-10: Respektere låser og vurderingstidspunkt (Må · SCRUM-37)
Historikk, påbegynte vakter og låste tildelinger foreslås ikke flyttet.
- Vurderingstidspunktet kommer fra datasettet, ikke maskinens klokke.
- Målskift som har startet, gir søkestatus «Ikke kjørt – utenfor omfang».
- I Må-versjonen kommer låser fra datasettet. At lederen kan låse og låse opp i
  grensesnittet, er Bør (FR-22).

#### FR-11: Vise dekning og søkestatus hver for seg (Må · SCRUM-31, SCRUM-38)
Systemet viser dekning, kontrollstatus og søkestatus separat.
- Fullført søk uten beståtte alternativer gir «Ingen kontrollerte alternativer
  funnet innenfor valgt søkeomfang», uten påstand om at ingen løsning finnes.
- Delvis dekning viser hvilken vakt som blir udekket (F3).
- Avbrutt søk merkes som ufullstendig.
- Søket stopper etter høyst 2000 undersøkte kombinasjoner og gir da status
  `avbrutt` med det som er funnet. Grensen er et demovalg: det største
  medfølgende datasettet bruker 113 kombinasjoner, så den nås bare med en
  kunstig lav grense i testene.
- **Leveransestatus 13.12.2026:** Implementert i SCRUM-61 etter Stians valg av
  alternativ A i [beslutningsnotatet](../../../../docs/beslutningsnotat-omfang-2026-12-12.md).
  Avviket som ble registrert 09.12.2026, er dermed lukket.

### 4.4 Sammenligning og prioritering

**Beskrivelse:** Alternativene vises i et fast format. Lederen styrer
sorteringen, undersøker hvem hen vil og velger selv. Realiserer UJ-1.

#### FR-12: Fast svarformat (Må · SCRUM-29, SCRUM-30, SCRUM-34)
Hvert alternativ viser kandidat, kontrollstatus per regel, timer før og etter,
hvile før og etter, konsekvenser for andre og manglende opplysninger.
- Kandidater med regelavvik og uavklart status vises atskilt fra rangerte løsninger.

#### FR-13: Prioritere sorteringskriterier (Må · SCRUM-35)
Lederen aktiverer og ordner P1 og P2. Standard er bare P1.
- S1: P1 gir A02 (24 → 32 t) før A03 (32 → 40 t); P2 gir A03 før A02.
- Endret sortering endrer ikke kontrollstatus eller planen.
- Valgte kriterier vises sammen med rangeringen.

#### FR-14: Lik rangering og manglende sorteringsdata (Må · SCRUM-36)
- S4: like kandidater vises som likeverdige.
- S5: kandidat uten avtalte timer vises utenfor den komplette rangeringen,
  beholder bestått status, og systemet bytter ikke stille til P1.

#### FR-15: Undersøke og velge et alternativ (Må · SCRUM-33, SCRUM-53)
Lederen kan undersøke enhver kandidat, også lavt rangerte og de med avvik, og
markere et alternativ som valgt i den aktive økten.
- Å undersøke eller velge endrer ingen vakter.
- Et alternativ med regelavvik eller uavklart status kan ikke markeres som et
  bestått valg.
- Valget lever bare i økten og forsvinner når fanen lukkes. Lagring er Bør
  (FR-23).
- Ved datasettbytte beholdes tidligere valg som historikk på gammel
  dataversjon. De vises ikke som gjeldende før ny kontroll (D8).

#### FR-16: Historikk som kontekst (Må · SCRUM-55)
For hver kandidat vises relevant historikk fra uke 1–4 med kilde og periode.
- Historisk kontekst gir ikke en egen poengsum og endrer ikke P1/P2 (H1).
  Korrigert historikk som inngår i kontrollgrunnlaget, for eksempel nabovakter
  fra uke 4, kan endre kontrollstatus etter ny kontroll.
- Ufullstendig historikk vises som mangel (H2).

### 4.5 Forklaring

**Beskrivelse:** Forklaringen gjør kontrollresultatet og prioriteringen
forståelig. Standardforklaringen finnes alltid. KI-forklaringen er én avgrenset
handling som bygger på det samme grunnlaget. Realiserer UJ-1.

#### FR-17: Standardforklaring (Må · SCRUM-40)
Systemet genererer en regelbasert forklaring av rangering, avvik og manglende
data, uten KI-nøkkel.
- Tall, statuser og prioriteringer i teksten er identiske med kontrollresultatet.
- Teksten sier at vaktene ikke er endret.

#### FR-18: KI-forklaring av valgt alternativ (Må · SCRUM-39, SCRUM-59)
Lederen ber om en KI-forklaring av alternativet hen undersøker, sammenlignet
med det øverst rangerte.
- Modellen får bare kontrollresultatet, prioriteringen og relevante data som input.
- Svaret har faste felt: kort svar, avveining, konsekvenser og usikkerhet.
- Testene kjører med en testmodus uten modellkall og uten nøkkel.
- Handlingen er «Forklar forskjellen» fra demoscenarioet. Flere faste
  handlinger kan vurderes senere gjennom samme grensesnitt; de er ikke påkrevd
  nå. Prosjektets valg om lokal modellkjøring og valgfri tilkobling er
  dokumentert i §9, spørsmål 3 (SCRUM-59).
- Avgrensning ved levering: Kontrollene er testet med en simulert modellklient.
  Ekte modellsvar for «Forklar forskjellen» er ikke stikkprøvd (SCRUM-41).
- Hvis det undersøkte alternativet allerede er øverst, skal teksten si dette
  uten å konstruere en forskjell. Kostnadsopplysninger kommer bare fra FR-24,
  og uavklart kostnad omtales som uavklart.

#### FR-19: KI endrer aldri grunnlaget (Må · SCRUM-41)
- KI-forklaringen kan ikke endre status, rangering eller valg.
- Uten nøkkel, ved tidsavbrudd eller ved modellfeil vises standardforklaringen,
  og brukeren får vite det.
- En test sjekker at tall og statuser i KI-svaret samsvarer med kontrollresultatet.
- Grenser: tidsavbrudd 10 sekunder per modellkall og høyst 20 modellkall per
  økt. Når grensen er nådd, vises standardforklaringen.
- Kontroll mens appen kjører: et KI-svar med tall eller statuser som avviker
  fra kontrollresultatet, forkastes. Standardforklaringen vises sammen med
  meldingen «KI-svaret ble ikke brukt».
- Tallene er fra faglærers tilbakemelding 12.11.26 og ble implementert
  30.11.2026 av Claude Code på Stians oppdrag, se SCRUM-39/41. Odin har
  bekreftet dem sammen med modellvalget (§9, spørsmål 3).

### 4.6 Tilbud og oppdatering (Må)

Bygges etter sammenligningskjernen, men inngår i førsteversjonens ferdige
demoflyt; opphav står i §7.2. Realiserer UJ-5 og, for komplettert datasett, UJ-3.

#### FR-20: Simulere tilbud og svar (Må · SCRUM-52)
Tilbud sendt, venter, akseptert og avslått for valgt alternativ, som i F5–F7.
- Svar velges med demohandlinger; ingen ekte utsending eller ansattportal.
- Full simulert aksept krever at alle berørte aksepterer ved omfordeling (F6).
- Ingen status endrer vakter. Svar gjelder forslaget og dataversjonen;
  endret grunnlag gir ikke automatisk videreført aksept.

#### FR-21: Laste oppdaterte data med endringsoversikt (Må · SCRUM-23, SCRUM-57)
Bytte til et forhåndslaget datasett, vise endringer og vurdere på nytt, som i D2–D4.
- Et begrenset, fast sett datasett dekker endret, uendret/annerledes og
  komplettert grunnlag. Generell filimport og leverandørintegrasjon inngår ikke.
- Gammelt øktvalg og svar beholdes på gammel dataversjon, uten å fremstå som
  gjeldende vurdering eller aksept (D8). Kostnaden beregnes på nytt.

### 4.7 Økonomisk sammenligning (Må)

FR-24 ble lagt til 30.10.26 etter FR-22 og FR-23 og har beholdt nummeret av
hensyn til Jira-saker, commits og tester som viser til det. Realiserer UJ-5.

#### FR-24: Anslått kostnad per alternativ (Må · SCRUM-60)
Anslått kostnad med syntetiske satser og tillegg; opphav står i §7.2.
- Vis kostnad for alle berørte vakttildelinger i alternativet, kostnad for
  tilsvarende tildelinger i gjeldende grunnlag og differansen i NOK.
- Timer, syntetiske satser og tillegg, dataversjon og modellens begrensninger
  skal være synlige. Ved omfordeling inngår begge vakter og alle berørte.
- Manglende kostnadsgrunnlag gir uavklart anslag, ikke null. Kostnad endrer
  ikke regelstatus eller sortering etter P1/P2. Fair fordeling er et eget hensyn;
  P1/P2 og historikk gir ikke en full rettferdighetsmodell.
- Kontrolleres mot O1–O5 i [kostnadsanslaget](../../../../docs/kostnadsanslag.md).
  Nøkkeltilfelle (O2): B flyttes fra Y (8 t, sats 200) til X med tillegg 25, og
  C dekker Y til sats 180. Referansen er 1 600 NOK, nytt anslag 3 240 NOK og
  differansen +1 640 NOK.
- Formelen er ikke en modell for reell lønn, overtid, tariff eller full
  arbeidsgiverkostnad.

### 4.8 Senere utvidelser (Bør)

#### FR-22: Låse tildelinger i grensesnittet (Bør · SCRUM-37)
Lederen låser og låser opp framtidige tildelinger; tidligere søk blir utdatert.
- Når en tildeling låses, foreslås den ikke flyttet i neste søk, og et søk
  kjørt før låsingen merkes utdatert.

#### FR-23: Varig beslutningslogg (Bør · SCRUM-54)
Valgfri, avslått som standard, frivillig begrunnelse, som i D5–D7.
- Uten aktivering lagres ingenting utover økten. Når loggen er aktivert, finnes
  et registrert valg fortsatt etter at fanen er lukket og åpnet på nytt.
Utsettes til den komplette demoflyten er testet. D5s bevaring i økten er
fortsatt Må gjennom FR-15/20; varig lagring og overgangene i D6–D7 er Bør.

## 5. Tverrgående ikke-funksjonelle krav

- **NFR-1 Lokal kjøring (Må · SCRUM-48):** En person uten kjennskap til
  prosjektet starter appen etter README på en ren maskin på under 20 minutter,
  uten konto eller nøkkel. README har forutsetninger med versjoner, kopierbare
  kommandoer, `.env.example`, testkommandoer, skjermbilde og lenker til planene.
- **NFR-2 Tilgjengelighet og skjermstørrelser (Må · SCRUM-42, SCRUM-47):**
  Tekstkontrast minst 4,5:1 (WCAG 2.1 AA). Alle handlinger kan utføres med
  tastatur, med synlig fokus. Alle skjemafelt har etikett. Hver visning har en
  tomtilstand og feilmelding som sier hva brukeren kan gjøre. Fungerer fra 360 px
  bredde (mobil) til PC uten vannrett rulling. Status vises med tekst, ikke bare
  farge. En UX-spesifikasjon med skisser ligger i repoet før grensesnittet bygges.
- **NFR-3 Robusthet (Må · SCRUM-22, SCRUM-43):** API-et validerer all input og svarer på ugyldige
  forespørsler med en feilkode og en norsk melding, aldri med en uhåndtert feil.
  Grensesnittet viser meldingen og en vei videre. Når backend ikke svarer, sier
  grensesnittet det. Ende-til-ende-testen prøver minst én ugyldig handling og
  én gjentatt handling.
- **NFR-4 Testbarhet (Må · SCRUM-28, SCRUM-43, SCRUM-60):** Automatiske tester
  på relevante nivåer dekker kontrolltilfellene som gjelder Må-krav i demoscenarioet,
  metodebeskrivelsen og kostnadsanslaget O1–O5. D6–D7 og andre tilfeller for
  Bør-funksjoner testes når disse bygges.
  Minst én ende-til-ende-test går gjennom UJ-1. CI kjører alle tester på pull
  requests.
- **NFR-5 Determinisme (Må · SCRUM-28, SCRUM-37):** Samme datasett, fravær,
  søkegrense og prioritering gir samme beregnede alternativer, kontrollstatuser,
  rangering og kostnadsanslag, uavhengig av maskinens klokke. KI-ordlyden kan
  variere, men må følge de samme beregnede faktaene (FR-19).
- **NFR-6 Hemmeligheter (Må · SCRUM-18, SCRUM-59, SCRUM-48):** Nøkler leses fra miljøvariabler og ligger aldri i
  repoet eller historikken.
- **NFR-7 Ytelse (SCRUM-58):** Ingen responstid loves. Søketid med grense 0 og 1
  måles og dokumenteres før større søkeomfang vurderes.
- **NFR-8 Sporbarhet (Må · SCRUM-44):** Hvert FR har Jira-sak; commits viser til
  saken; avvik fra PRD-en føres i PRD-ens memlog og ved behov i endringsloggen.
  KI-bruk og funn i kodegjennomgang dokumenteres med kobling til konkrete endringer.
  Hver arbeidsøkt som endrer tilstand dokumenteres med oppgave, plan, resultat
  og åpne punkter i `.logs/<bruker>/`, etter
  [prosjektregelen om sesjonslogg](../../../../AGENTS.md#sesjonslogg).
  Loggfilene committes separat lokalt; push krever gjennomgang og uttrykkelig
  godkjenning av innholdet. Dette følger Odins prosessvalg 29.10.26.
- **NFR-9 Språk (Må · SCRUM-42, SCRUM-39, SCRUM-40):** Grensesnitt og forklaringer er på norsk bokmål.

## 6. Ikke-mål

- VaktMatch gjennomfører ikke vaktendringer og sender ikke ekte tilbud.
- Ingen chat eller friteksttolkning.
- Ingen generering av hele turnuser eller planlegging over lengre perioder.
- Ingen reelle persondata, innlogging, roller eller integrasjoner med HR- og turnussystemer.
- Ingen garanti for at en plan er lovlig. R4 og R5 er forenklede scenarioregler.
- Ingen solver og ingen påstander om «optimal» eller «bevist uløselig».
- Ingen produksjonsdrift eller hosting i førsteversjonen.

## 7. Omfang

### 7.1 Førsteversjon

**Må:** FR-1 til FR-21, FR-24 og NFR-1 til NFR-6, NFR-8 og NFR-9. Det gir én
sammenhengende flyt: datagrunnlag → simulert fravær → finn alternativer
(grense 0–1) → sammenligning med R1–R5, konsekvenser og manglende data →
prioritering og undersøkelse med kostnadsanslag → standard- og KI-forklaring
→ enkel tilbudssimulering → oppdaterte data og ny vurdering. Flyten kan
gjentas for neste fravær på gjeldende grunnlag.

**Kuttlinje (faglærers punkt 4.1):** Kjernen er FR-1 til FR-17, FR-19 med
standardforklaring, FR-20, FR-21 og FR-24. FR-18 var det betingede trinnet over
kuttlinjen. Alle Må-krav er bygd og testet ved levering 13.12.26, så ingenting
er kuttet. FR-18 er levert med avgrensningen som står i kravet.

**Bør:** FR-22 og FR-23 når den komplette demoflyten fungerer og er testet.
Ingen av dem er bygd ved levering.
Én samlet løsning for flere samtidige fravær er senere arbeid.

**Utenfor:** Se §6.

### 7.2 Endringer fra product brief

| Hva | I briefen | I PRD-en | Begrunnelse | Opphav |
|---|---|---|---|---|
| Simulert tilbud og aksept | Del av førsteversjonen og suksesskriteriene. | Må i avgrenset demoformat (FR-20). | En enkel simulering i sluttresultatet, bygget etter kjernen, viser hele avklaringsflyten. | Stian prioriterte Bør 29.10.26. Odin valgte Må 30.10.26. |
| Datasettbytte med endringsoversikt | Del av førsteversjonen og suksesskriteriene. | Må med et begrenset sett forhåndslagde datasett (FR-21). | Komplett demoflyt med ny vurdering av oppdatert grunnlag, fremfor å la denne delen falle ut som Bør. Ingen generell import eller integrasjon. | Odin valgte 30.10.26. |
| Varig beslutningslogg | Tidligere valgfri funksjon i MVP; briefen er nå samordnet. | Bør (FR-23); økttilstand er Må. | Den komplette demoflyten prioriteres før varig lagring. Erstatter tidligere omfang i briefens E30. | Stian prioriterte Bør 29.10.26. Odin valgte samme avgrensning 30.10.26. |
| Valg bare i økten | Valg og simulerte svar beholdes i den aktive demoøkten. | Valget lever bare i fanen (FR-15). | Begrunnelsen er ikke dokumentert i kildene utover avgrensningen av varig logg (FR-23). | Besluttet av Stian 29.10.26, videreført av Odin 30.10.26. |
| Lederlåser i grensesnittet | Lederen kan låse tildelinger. | Låser fra datasettet er Må; låsing i grensesnittet er Bør (FR-10, FR-22). | Holder kjernen liten. | Foreslått av Claude Code, besluttet av Stian 29.10.26. |
| KI-forklaring | KI forklarer avveininger, konsekvenser og usikkerhet. | Én avgrenset KI-handling, «Forklar forskjellen» (FR-18), i tillegg til standardforklaringen; flere kan vurderes senere. | Merverdien av KI-tekst mot standardtekst er uavklart for VaktMatch; researchen avgjør ikke antallet handlinger. | Stians valg 29.10.26, videreført av Odin 30.10.26. |
| Grenser for KI-kontrollen | Ikke omtalt. | 10 s tidsavbrudd, høyst 20 kall per økt, avvikende svar forkastes (FR-19). | Faglærers tilbakemelding 12.11.26 (punkt 4.3) ba om konkrete tall. | Foreslått av Claude Code 28.11.26 ut fra tilbakemeldingen og implementert 30.11.26 på Stians oppdrag. Bekreftet av Odin, registrert 13.12.26 etter Stians opplysning. |
| Turnusforslag for én demouke | Plangenerering tatt ut av MVP (briefens E21). | Valgfritt demotillegg utenfor Må og Bør: «Lag ukeplan» i Fjordgløtt lager et utkast for de framtidige, ulåste vaktene i én uke med samme regelkontroll som fraværsflyten. Utkastet tas bare i bruk i demoøkten. Ikke hele turnuser eller lengre perioder (§6). | Viser at regelkontrollen kan gjenbrukes til planlegging, i tråd med det tidligere turnusgeneratorforslaget, uten å endre MVP-ens utgangspunkt i en ferdig planlagt uke. | Integrert etter Odins beslutning 01.12.26 ([integrasjonsspesifikasjonen](../../../implementation-artifacts/spec-integrer-fjordglott-demoflyt.md)). Dokumentert her etter Stians valg 13.12.26 ([beslutningsnotatet](../../../../docs/beslutningsnotat-omfang-2026-12-12.md)). |
| Morgenfravær og økonomi | Ett fravær i demoen; økonomisk sammenligning var ikke konkretisert. | Fravær ett etter ett (FR-3), anslått kostnad med syntetiske satser og tillegg (FR-24). | Presisert merverdi: rask morgenhåndtering og økonomiske avveininger. Samlet løsning for flere fravær utsettes. | Odin presiserte merverdien og valgte 30.10.26. Formel og O1–O5 er Codex sin konkretisering (§10). |

Kilde: Odins tilslutning til den anbefalte mellomvarianten og svar på de to
omfangsspørsmålene i prosjektsamtalen 30.10.26. Dette er Odins valg innenfor
den dokumenterte delegeringen, ikke en ny felles detaljbeslutning. Briefen og
[endringsloggen E35](../../../../docs/productbrief-endringslogg.md#301026--komplett-demoflyt-og-presisert-merverdi)
er samordnet. Tidligere valg bevares i memlog og Git-historikk.

## 8. Suksessmål

[Testsporbarheten](../../../../docs/testsporbarhet.md) kobler suksessmålene til kontrollbevis.

**Primære**
- **SM-1 Ingen falske «oppfyller scenarioreglene»:** 0 av alle kontrolltilfellene
  gir bestått status til en kandidat som bryter en regel eller mangler data.
  Validerer FR-4, FR-5, FR-6.
- **SM-2 Kjerneflyten fungerer fra start til slutt:** UJ-1, UJ-2, UJ-3 og UJ-5
  kan gjennomføres med demodataene og dekkes av automatiske tester. UJ-5
  omfatter F5–F7, D2–D5, D8 og M1–M2. Validerer FR-1 til FR-17 og FR-20/21.
- **SM-3 Sensor får appen til å kjøre:** En person utenfor gruppen følger README
  på en ren maskin og kjører UJ-1 på under 20 minutter. Validerer NFR-1.
- **SM-6 Etterprøvbart kostnadsanslag:** O1–O5 gir forventede beløp og
  uavklart-status uten å endre P1/P2 eller regelstatus. Validerer FR-24.
  (SM-6 ble lagt til etter SM-4 og SM-5 og har beholdt nummeret.)

**Sekundære**
- **SM-4 Forklaringer følger dataene:** Alle tall og statuser i standard- og
  KI-forklaringen stemmer med kontrollresultatet i testsettet. Validerer FR-17 til FR-19.
- **SM-5 (valgfri) Forståelse og tid:** En testbruker kan forklare en avveining,
  en konsekvens og manglende informasjon i S1, og gjennomfører UJ-1 på under fem
  minutter (SCRUM-45). Sammenlign gjerne standardtekst og KI-tekst.

**Mål vi ikke skal optimalisere for**
- **SM-C1 Antall funksjoner:** Flere halvferdige funksjoner teller mindre enn en
  testet kjerne. Motvekt til omfang i briefen.
- **SM-C2 Hvor flytende eller overbevisende KI-teksten er:** Researchen viser at
  forklaringer kan øke tillit også når rådet er feil. Motvekt til SM-5.
- **SM-C3 Flest mulig alternativer:** Reglene skal ikke mykes opp for å vise flere
  løsninger. Motvekt til SM-2.

## 9. Åpne spørsmål

| Nr. | Spørsmål | Ansvarlig | Tas opp igjen |
|---|---|---|---|
| 1 | Hva er skriftlig bekreftet sluttfrist og leveringskanal for refleksjonsrapporten? **Lukket 13.12.26:** Fristen for både applikasjonen og refleksjonsrapporten er 15. desember 2026 kl. 15:00, bekreftet skriftlig. Refleksjonsrapporten leveres i Wiseflow, ikke i repoet (opplyst av Odin 13.12.26). Se [kravoversikten](../../../../docs/ibe160-leveringskrav.md#kort-status). | Odin (SCRUM-49) | Lukket. |
| 3 | **Modellkjøring avklart 13.12.2026 av Odin.** Prosjektet bruker lokal modellkjøring. Gemma 3 12B er prøvd med Ollama for «Si mer». Claude Haiku 5.5 er et valgfritt oppsett for «Forklar forskjellen» for den som har egen Anthropic-tilkobling. Sensor kan kjøre demoen uten modell eller nøkkel. Prosjektet planlegger ingen betalte modellkall og trenger derfor ingen egen ramme for skybruk. Se [modelloppsettet](../../../../docs/modelltilkobling.md). | Odin (SCRUM-59) | Den særskilte bekreftelsen av de implementerte tids- og kallgrensene i FR-19 gjenstår. |
| 4 | Hvordan modelleres en ekstern vikars øvrige arbeid? **Lukket 13.12.26:** Som forhåndsgodkjent kandidat uten egne vakter hos andre arbeidsgivere (A-6), slik V01 er modellert. Arbeid for andre arbeidsgivere er utenfor førsteversjonen. Bekreftet av Stian. | Stian (SCRUM-19) | Lukket. |
| 5 | Hvilken type skiftleder skal scenarioet være troverdig for? **Lukket 13.12.26:** Skiftleder i en drift- eller vaktsentral, slik Fjordgløtt er modellert (§2). Stians valg. | Begge | Lukket. |

Samordningsspørsmål 2 er lukket 31.10.26: kravdekning, sakskriterier og
leveranseforutsetninger er kontrollert og nødvendige Jira-tekster oppdatert.
Se [kontrollgrunnlaget for SCRUM-46](../../../../docs/scrum-46-prd-avstemming.md).
Etter merge og grønn main-CI er SCRUM-13, SCRUM-46 og SCRUM-18 satt til Done
31.10.26. Avhengighetslenkene er beholdt som sporbarhet. Dette avslutter
planleggings- og skjelettoppgavene, ikke de øvrige implementeringssakene.

## 10. Antakelser

Kravene bygger på antakelsene under. De er ikke validert. Hvis en antakelse
viser seg feil, må kravene den er knyttet til vurderes på nytt. Beslutninger og
hvem som tok dem, står i §7.2.

| Nr. | Antakelse | Berører | Grunnlag og status |
|---|---|---|---|
| A-1 | En skiftleder får fraværsbeskjed kort før vaktstart og må finne en erstatter selv, ofte fra mobilen. | UJ-1, FR-3, NFR-2 | Briefen og researchrapporten. Hyppighet og tidsbruk er ikke validert med målgruppen (§2.1). |
| A-2 | Lederen tar kontakt med erstatteren selv; VaktMatch trenger ikke sende tilbud eller endre vakter for å gi verdi. | UJ-5, FR-15, FR-20 | Produktprinsippet i briefen. Ikke prøvd med brukere. |
| A-3 | Forenklede regler for hvile (R4) og timetall (R5) er gode nok til å demonstrere arbeidsflyten. | FR-4–FR-7 | Scenarioreglene i demoscenarioet. Ingen garanti for lovlighet (§6). |
| A-4 | Ett syntetisk datasett for én fiktiv arbeidsplass med 8–10 ansatte og én vikar er representativt nok for demonstrasjonen. | FR-1, FR-21 | Briefens omfang. Ikke sammenlignet med reelle bemanningsdata. |
| A-5 | Søk med høyst én flytting dekker de viktigste tilfellene i demoen. | FR-9, NFR-7 | [Forslag ved frafall](../../../../docs/forslag-ved-frafall.md). Responstid måles (NFR-7). |
| A-6 | En ekstern vikar kan modelleres som forhåndsgodkjent kandidat uten egne vakter hos andre arbeidsgivere. | FR-1, FR-4 | Slik V01 er modellert i datasettene. Bekreftet av Stian 13.12.26 (§9, spørsmål 4). |
| A-7 | En KI-forklaring av forskjellen mellom to alternativer kan gjøre avveiningen lettere å forstå enn standardteksten. | FR-18, SM-5 | Ikke validert for VaktMatch (researchrapporten). SM-C2 er motvekten. |
| A-8 | Kostnadsformelen og O1–O5 er en rimelig forenkling for å vise økonomiske avveininger. | FR-24, SM-6 | Codex sin konkretisering av Odins valg 30.10.26, ikke særskilt detaljgodkjent. Se [kostnadsanslaget](../../../../docs/kostnadsanslag.md). |
| A-9 | Overgangene for sekvensielle fravær i M1–M2 gjenspeiler hvordan lederen håndterer flere fravær etter hverandre. | FR-3, UJ-5 | Codex sin konkretisering, ikke særskilt detaljgodkjent. Se [avstemmingen 30.10.26](reconcile-2026-10-30.md). |
