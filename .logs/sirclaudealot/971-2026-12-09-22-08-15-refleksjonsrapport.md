# Refleksjonsrapport

## 2026-12-09 kl. 22:08 — SirClaudealot

### Oppgave

Fortsette arbeidet med refleksjonsrapporten for IBE160 med utgangspunkt i rapportmalen og det eksisterende utkastet.

### Plan

- Sammenholde rapportens eksempler med dokumentasjonen og den publiserte hovedgrenen.
- Legge inn kildestikkord og disposisjon i det eksisterende arbeidsutkastet.

### Resultat

Arbeidsutkastet fikk kildestikkord om første demoflyt, G1-regresjonen, Fjordgløtt-integrasjonen og språkmodellens rolle. Kildene ble kontrollert mot Git, blant annet hovedgrenen ved 3e3ac6a. Rapportutkastet ligger i arbeidsnotatene.

Arbeidsutkastet ble deretter oppdatert med den kildeførte omfangskorrigeringen og sammenhengen mellom demoepisodene og rapportens vurdering av KI. De opprinnelige kildetekstene ble kontrollert etter redigeringen.

### Åpne punkter

- Fullfør gruppens vurderinger og de individuelle bidragene, og sammenstill promptgrunnlaget for rapporten.

## 2026-12-14 kl. 16:57 — SirClaudealot

### Oppgave

Fullføre refleksjonsrapporten for IBE160 og gjøre den klar til levering som `.md` i Wiseflow. Odin skulle bidra gjennom intervju, Stians svar skulle slås inn, og de felles delene skulle samles. Odin ba også om å fjerne den lokale arbeidsmappen for kalendervisningen.

### Plan

- Intervjue Odin om delene han skulle skrive (2.1, 2.4, 4.1, 4.2, 5.3, 5.4) og om de felles delene. Svarene føres ordrett i arbeidsutkastet utenfor repoet.
- Slå Stians svar inn i den delte filen og slå sammen de felles delene der begge hadde svart.
- Forkorte 7.4 til under 5 000 ord totalt og lage en ren leveringsversjon.

### Resultat

Rapporten er skrevet ferdig og ligger som leveringsversjon (ca. 4 900 ord) utenfor repoet, i samsvar med beslutningen om levering i Wiseflow. Rapportteksten er ikke lagt i repoet. GitHub-lenkene i rapporten er kontrollert mot Git: alle filene og commitene finnes, og PR #7 og #9 er merget.

Den lokale arbeidsmappen `G10-kalendervisning` er fjernet og ryddet bort fra Git (`git worktree prune`). Først ble en demo-server stoppet som kjørte fra mappen på port 8001. Grenen `demo-kalender-og-mobilvisning` er beholdt lokalt og på GitHub og har ingen commits som mangler i `main`.

Punktet om refleksjonsrapporten fra 2026-12-09 er lukket i `issues.md`.

### Åpne punkter

- Felles gjennomlesing og godkjenning av leveringsversjonen, særlig de sammenslåtte felles delene og den forkortede 7.4.
- Rapporten leveres som `.md` i Wiseflow innen 15.12.2026 kl. 15:00.
