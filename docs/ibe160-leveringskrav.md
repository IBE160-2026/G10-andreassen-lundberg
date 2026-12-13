# IBE160 – leverings- og dokumentasjonskrav

Kontrollert 22. oktober 2026 mot emneforsiden og kunngjøringer i Canvas,
ressursene i modulen «Prosjektoppgaven» og Høgskolen i Moldes emneside. Dette
dokumentet gjengir prosjektkrav som er relevante for repoet. Tillegget om
PRD-forberedelser 26. oktober bygger på gjengitt kunngjøring, med eget kildegrunnlag
angitt nedenfor. Private
studienotater er brukt til å finne åpne spørsmål, men er ikke kopiert inn eller
brukt som bekreftende kilde.

## Kort status

| Tema | Gjeldende grunnlag | Status |
|---|---|---|
| Product brief / proposal | En separat `proposal.md` er utgått. Canvas beskriver godkjent `productbrief.md` som leveringsvilkår, og faglærer har sagt at gruppen kan gå videre med justeringer. | Kravet er bekreftet; gruppens eventuelle separate formelle godkjenningsstatus er ikke dokumentert. |
| Frist for product brief | Søndag 27. september 2026 kl. 23:59. Den opprinnelige fristen 20. september ble forlenget. Gruppen leverte 20. september. | Bekreftet i Canvas-kunngjøring og faglærers tilbakemelding. |
| Sluttfrist for prosjektkode og refleksjonsrapport | Ingen dato er publisert i de kontrollerte Canvas-flatene eller på emnesiden. Del 1 hentes fra gruppens repository slik det står ved fristen; leveringskanal for refleksjonsrapporten er ikke oppgitt. | **Bekreftet skriftlig:** Fristen for både prosjektet og refleksjonsrapporten er **15. desember 2026 kl. 15:00**. Stian opplyste 13.12.2026 at den er bekreftet skriftlig. Tidligere var bare «omtrent 15. desember» oppgitt muntlig i første case-sesjon (opptak, 0:39–1:51). **Leveringskanal:** Refleksjonsrapporten leveres i Wiseflow, ikke i repoet (opplyst av Odin 13.12.2026). |
| Vurderingsdeler | Prosjektkode og funksjonalitet 70 %, refleksjonsrapport 30 %. Begge er gruppebesvarelser. | Bekreftet på emnesiden; del 1 er utdypet i sensorveiledningen. |
| Individuelle bidrag | Refleksjonsmalen har en egen personlig refleksjon for hvert gruppemedlem. | Bekreftet i Canvas-malen. |
| «Delvurdering 3» | Canvas-emneforsiden sier at vurderingen består av tre deler og nevner «delvurdering 3», men beskriver bare to deler som til sammen utgjør 100 %. Den formelle emnesiden sier uttrykkelig to deler og nevner ingen tredje del. | **Motstridende tekst. Krever skriftlig avklaring fra faglærer.** |
| Visuelt uttrykk | Vurderes under design og brukeropplevelse med 10 % av del 1, tilsvarende 7 % av samlet karakter. | Bekreftet i sensorveiledningen. |
| Forberedelse til PRD 29. oktober | Relevant research og research-/brainstorming-temaer forberedes før torsdag. PRD-en trenger ikke være ferdig på forhånd. | Kunngjøring fra Istvan Hadhazi 26.10.26 kl. 20.27, gjengitt i prosjektsamtalen; ikke ny direkte Canvas-kontroll. |
| BMAD og arbeidslogg | Faglærer Bård har ifølge Odin sagt at BMAD-bruk har stor betydning for å bestå: uten BMAD-oppfølging gis ingen karakter. Han har også sagt at gruppen må ha en logg som viser hvordan det er arbeidet med prosjektet, og at den er viktig for karakteren. | Odin gjengav dette 28.10.2026 fra opptak i Panopto; transkripsjon limt inn samme dag bekrefter det (muntlig, ikke skriftlig Canvas-tekst). Se [tillegget under](#bmad-og-arbeidslogg). |
| Nøkler for å kjøre appen | Faglærer Bård har ifølge Odin sagt at gruppen må dokumentere hvilke API-nøkler og lignende som trengs for å kjøre applikasjonen, slik at sensor vet hva som eventuelt må skaffes. Selve nøklene skal ikke publiseres. Kravet samsvarer med sensorveiledningens punkt om nødvendige miljøvariabler og `.env.example`. | Odin gjengav beskjeden i prosjektøkten 09.12.2026 (muntlig, ikke skriftlig Canvas-tekst). Demoflyten kan kjøres uten nøkkel. Eventuelle nøkler til modelltjenester er dokumentert i [README – Nøkler og miljøvariabler](../README.md#nøkler-og-miljøvariabler). |

Odin besluttet 05.12.2026 at [SCRUM-49](https://stiodi.atlassian.net/browse/SCRUM-49)
utgår fra oppfølgingen før prosjektleveransen. Se [avgrensningen](#åpne-avklaringer).

## Forberedelse til PRD torsdag 29. oktober

En kurskunngjøring fra Istvan Hadhazi, publisert 26.10.2026 kl. 20.27,
ber studentene gjøre relevant research og notere aktuelle research topics og
brainstorming-temaer før torsdag. Undersøkelsen skal støtte beskrivelsen av
problem, målgruppe, krav og funksjoner i PRD-en. Uklare spørsmål, brukerbehov,
ideer og lignende løsninger er nevnt som temaer. PRD-en trenger ikke være
ferdig på forhånd.

Kilde: kunngjøringens tekst gjengitt i prosjektsamtalen 26.10.2026. Direkte
kunngjøringslenke er ikke oppgitt, og dette tillegget er ikke en ny kontroll av
Canvas. Torsdag viser til 29.10.2026. Beskjeden gir en forberedelse til
undervisningen, ikke en ny sluttfrist for prosjektkode eller refleksjonsrapport.

[PRD-forberedelsene](prd-forberedelser.md) samler eksisterende prosjektgrunnlag
og foreslåtte research-/brainstorming-temaer til gjennomgang i SCRUM-46.

## BMAD og arbeidslogg

Odin gjengir 28.10.2026 at Bård (faglærer) har sagt to ting, og en
transkripsjon av første case-sesjon, limt inn samme dag, støtter dem:

1. BMAD har mye å si for å bestå. Hvis BMAD ikke følges, gis det ikke karakter.
   Transkripsjonen (ca. 3:05–3:22) sier at BMAD med en KI-agent er et ufravikelig krav, og
   at gruppen har feilet oppgaven hvis BMAD ikke finnes i repoet. Claude Code er ikke et
   krav; Gemini, Codex CLI eller en annen KI-agent er tillatt (ca. 4:11–4:37).
2. Gruppen må ha en logg som forteller hvordan det er arbeidet med prosjektet.
   Den er viktig for karakteren. Transkripsjonen (ca. 31:15–32:02) sier at
   mangel på logg vil påvirke sensuren, fordi sensor da ikke kan se hvordan
   gruppen har arbeidet. Eksempelet som vises er `.logs/` med plan, resultat og
   åpne punkter per økt, og med loggfilen committet separat (ca. 43:25–46:09).
   Det er ett eksempel, ikke oppgitt som eneste godkjente format.

Kilde: opptak i Panopto (lenke og ordrette sitater er ikke tatt med i repoet; Odin har dem lokalt),
sesjonen «første sesjon der vi jobber med selve case». Tidspunktene over er fra
den automatiske transkripsjonen, som har skrivefeil (for eksempel feilstavet
BMAD); taleren er ikke navngitt der, og at det er Bård bygger på Odins
gjengivelse. Beskjeden er ikke funnet i de skriftlige Canvas-flatene som ble
kontrollert 22.10.2026, og det er ikke avklart om den hører sammen med
«delvurdering 3» eller den formelle vurderingsfordelingen over.

Samme sesjon nevner at innleveringen av applikasjon og refleksjonsrapport
omtrent 15. desember er satt som utgangspunkt. Fristen er senere bekreftet
skriftlig som 15. desember 2026 kl. 15:00; se tabellen over.

Konsekvens for repoet, uten at kravene er utvidet: BMAD-sporet (brief, PRD,
arkitektur, epics og stories, sprintplan, implementasjon og gjennomgang) følges
og dokumenteres i `_bmad-output/`. Prosessen spores i
[`.memlog.md`](../.memlog.md), [endringsloggen for produktbriefen](productbrief-endringslogg.md),
spec-filer per sak, Jira-saker og commit-meldinger. Sensorveiledningens krav til
spor etter KI-bruk er beskrevet i seksjonen over. Prosjektreglene i
[AGENTS.md](../AGENTS.md#sesjonslogg) hadde tidligere en regel om sesjonslogg
bare på uttrykkelig oppdrag, uten automatisk tillatelse til commit. Med
faglærers uttalelse om at manglende logg kan påvirke sensuren, valgte Odin
29.10.2026 å gå tilbake til Bårds originale sesjonslogg: logg og `issues.md`
skrives automatisk ved slutten av hver økt, loggfilene committes lokalt straks,
og skillen pusher aldri. Push krever fortsatt Odins godkjenning etter
gjennomgang. Se [AGENTS.md](../AGENTS.md#sesjonslogg). Odin foreslo først en
variant der KI spør før den skriver (28.10.2026); den ble erstattet 29.10.2026.
Stian er ikke konsultert ennå.

## Arbeidskrav: godkjent product brief

Canvas-emneforsiden beskriver innlevering av proposal/product brief som et
arbeidskrav og som en forutsetning for å levere prosjektkode og
refleksjonsrapport. En senere kunngjøring presiserer at gruppen **bare** skal
levere `productbrief.md`; `proposal.md` var fjorårets innlevering og er utgått.

Fristen ble først oppgitt som 20. september kl. 23:59 og deretter forlenget til
**27. september 2026 kl. 23:59**. Leveringen skulle ligge i gruppens tildelte
GitHub-repository, ikke lastes opp separat. Repoets `productbrief.md` bruker
20. september som faktisk innleveringsdato, ikke som gjeldende frist. Faglærers
tilbakemelding 6. oktober viser at briefen ble lest og sier at gruppen kan gå
videre med justeringer. Det er prosjektets praktiske klarsignal, men kilden bruker
ikke ordet «godkjent» og viser ikke en egen formell godkjenningsstatus.

Sensorveiledningen bruker fortsatt ordet «proposal» som vurderingsgrunnlag.
Canvas-kunngjøringen er mer spesifikk for 2026 og fastslår at `productbrief.md`
har erstattet den separate proposal-filen. Product brief må derfor leses som
gruppens proposal/vurderingsgrunnlag. Canvas-emnesiden sier at godkjenningen
gjelder hele gruppen.

Kilder:

- [Canvas-emneforsiden](https://himolde.instructure.com/courses/4498), kontrollert 22.10.2026.
- [Kunngjøring: Kun product-brief.md ikke proposal](https://himolde.instructure.com/courses/4498/discussion_topics/67631), publisert 17.09.2026.
- [Kunngjøring: Ny frist for product brief](https://himolde.instructure.com/courses/4498/discussion_topics/67714), publisert 19.09.2026.
- [Faglærers tilbakemelding på gruppens product brief](../tilbakemelding-product-brief.md), datert 06.10.2026.

## Vurdering og dokumentasjon av KI-bruk

Mappevurderingen består etter det publiserte grunnlaget av:

1. **Prosjektkode og funksjonalitet – 70 %:** gruppebesvarelse med en KI-generert
   applikasjon. Dokumentasjonen skal vise hvordan KI er brukt og hvordan koden
   er kvalitetssikret.
2. **Refleksjonsrapport – 30 %:** gruppebesvarelse om utviklingsprosess,
   utfordringer og løsninger, kritisk vurdering av KIs påvirkning samt etiske og
   teknologiske implikasjoner.

Sensorveiledningen konkretiserer hva repoet bør dokumentere:

- planleggingsdokumenter som faktisk er brukt og oppdatert underveis, ikke bare
  generert én gang;
- sporbarhet fra plan til implementasjon gjennom saker, små beskrivende commits,
  grener eller pull requests der det er relevant, med forklaring av avvik fra
  planen eller product brief;
- lagrede prompter og KI-sesjoner koblet til konkrete endringer, inkludert flere
  eksempler der gruppen har kritisert, korrigert eller forkastet KI-forslag;
- begrunnede teknologi- og arkitekturvalg;
- samarbeid og utvikling over tid;
- meningsfulle automatiserte tester og relevante manuelle kontroller;
- spor etter kodegjennomgang, blant annet feil som ble funnet i KI-generert kode
  og hvordan de ble rettet, samt validering, sikkerhetstiltak og kontroll av at
  hemmeligheter ikke ligger i repoet;
- en prosjektspesifikk og oppdatert README med kort målgruppe- og
  funksjonsbeskrivelse, gjerne skjermbilde, forutsetninger med versjoner,
  kopierbare kommandoer for installasjon og oppstart, nødvendige miljøvariabler
  og `.env.example` uten hemmeligheter, testdata eller testbrukere ved behov,
  testkommandoer, mappeoversikt og lenker til planleggings- og prosessdokumenter;
- et ryddig repository uten hemmeligheter, unødvendige byggfiler eller store
  artefakter.

Commit-antall alene skal ikke brukes til å trekke for samarbeid eller
arbeidsfordeling. Prosessporene må vurderes samlet.

Veiledende vekt i del 1: prosess og KI-styring 30 %, funksjonalitet og omfang
20 %, kvalitetssikring og testing 15 %, design og brukeropplevelse 10 %,
kodekvalitet og arkitektur 10 %, README og kjørbarhet 10 % og ryddighet i
repoet 5 %. Sensor skal bruke inntil 15–20 minutter på å få appen til å kjøre
etter README. Mangler som en vanlig bruker ikke kan løse ut fra README, regnes
som mangler ved README. Varseltegnene er blant annet nesten all kode i noen få
commits rett før fristen, planer som beskriver en annen app, README-kommandoer
som ikke virker, committede hemmeligheter eller byggartefakter, og
KI-dokumentasjon som ikke kan knyttes til konkrete endringer. En lokal kopi av
veiledningen ble kontrollert 09.11.2026 og samsvarer med gjengivelsen her.
Repoet er vurdert mot kriteriene i [egenkontrollen](sensor-egenkontroll.md).

Sensor skal klone gruppens repository i organisasjonen `IBE160-2026` og bruke
siste commit før innleveringsfristen; senere endringer skal ses bort fra.

Kilder:

- [Sensorveiledning del 1 i Canvas](https://himolde.instructure.com/courses/4498/files/786568), kontrollert 22.10.2026.
- [Offisiell emneside for IBE160 høsten 2026](https://www.himolde.no/studier/emner/log/2026/host/ibe160.html), kontrollert 22.10.2026.

## Individuelle bidrag og refleksjonsrapport

Refleksjonsrapporten er en gruppebesvarelse, men Canvas-malen krever en
**personlig refleksjon for hvert gruppemedlem**. Rapporten skal ellers dekke
arbeidsmetodikk, teknologi og verktøy, utviklingsfaser, tekniske og
samarbeidsrelaterte utfordringer, KI-spesifikke utfordringer, KIs fordeler og
begrensninger, etikk, personvern, kodekvalitet, læring og anbefalinger. Oppgitt
forventet lengde er 3 000–5 000 ord, avhengig av gruppestørrelse og kompleksitet.

Canvas-emneforsidens resttekst om en tredje del er ikke presis nok til å fastslå
om det finnes en separat, ikke-vektet vurdering av individuelle bidrag. Den
formelle emnesiden sier i stedet at vurderingen består av **to** deler, begge som
gruppebesvarelser. Siden Canvas er den prioriterte kilden for undervisning og
oppgaver, kan motstriden ikke avgjøres bare ved å velge emnesiden. Det kan heller
ikke utledes at den personlige refleksjonen alene er «delvurdering 3».

Kilde: [Refleksjonsrapportmal i Canvas](https://himolde.instructure.com/courses/4498/files/762259), kontrollert 22.10.2026.

## Detaljerte kriterier for visuelt uttrykk

Design og brukeropplevelse utgjør **10 % av del 1**, tilsvarende 7 % av samlet
karakter. Kriteriet tilpasses typen app; eksempelvis vurderes et
kommandolinjeverktøy etter tydelige meldinger og strukturert utdata.
Sensorveiledningen vurderer:

- konsistent bruk av farger, typografi, avstand og komponenter;
- tydelig navigasjon og informasjonsarkitektur;
- klare tilbakemeldinger, feilmeldinger og tomtilstander;
- grunnleggende tilgjengelighet, blant annet kontrast, tastaturnavigasjon,
  alternativ tekst og skjemafeltetiketter;
- relevante skjermstørrelser;
- spor etter designarbeid, som skisser, wireframes eller UX-spesifikasjoner.

Karakterkjennetegnene er:

- **A–B:** gjennomarbeidet, konsistent og intuitiv; bevisste designvalg tilpasset
  målgruppen og grunnleggende tilgjengelighet ivaretatt;
- **C:** ryddig og brukbar, men med enkelte inkonsistenser eller uklarheter i
  flyt og tilbakemeldinger;
- **D–E:** fungerer, men er lite gjennomtenkt, uoversiktlig, inkonsistent eller
  vanskelig å bruke uten forklaring;
- **F:** så uoversiktlig eller ufullstendig at appen i praksis ikke kan brukes
  som tiltenkt.

Kilde: [Sensorveiledning del 1 i Canvas](https://himolde.instructure.com/courses/4498/files/786568), kontrollert 22.10.2026.

## Åpne avklaringer

Canvas-modulen «Prosjektoppgaven» ble kontrollert 22.10.2026. Den publiserte
sensorveiledningen gjelder bare del 1, og modulen inneholder ingen overordnet
sensorveiledning eller egen sensorveiledning for del 2. Tre spørsmål står
fortsatt uten skriftlig avklaring i prosjektgrunnlaget:

1. Hva er innleveringsfristen for prosjektkode og refleksjonsrapport høsten
   2026, og hvor skal refleksjonsrapporten leveres? **Fristen er besvart
   13.12.2026:** 15. desember 2026 kl. 15:00, bekreftet skriftlig.
   **Leveringskanalen er besvart 13.12.2026:** Refleksjonsrapporten leveres
   i Wiseflow, ikke i repoet (opplyst av Odin).
2. Er «delvurdering 3» på Canvas foreldet resttekst, eller finnes det en ekstra,
   ikke-vektet del med krav til individuelle bidrag utover den personlige
   refleksjonen i rapportmalen?
3. Er faglærers beskjed om at gruppen kan gå videre den formelle registreringen
   av godkjent product brief, eller finnes det en separat godkjenningsstatus?

**Prosjektbeslutning 05.12.2026.** Odin ba i prosjektøkten om å gå videre med
ferdigstillingen uten å følge opp de tre spørsmålene. Avgrensningen gjelder
prosjektets oppfølging. Opplysningene over beskriver fortsatt hva de tilgjengelige
kurskildene bekrefter.
