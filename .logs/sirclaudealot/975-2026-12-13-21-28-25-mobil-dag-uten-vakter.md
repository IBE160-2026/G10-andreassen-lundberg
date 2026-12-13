# Mobil dag uten vakter

## 2026-12-13 kl. 21:28 — SirClaudealot

### Oppgave
Rette den tomme morgenvisningen på mobil. På dager uten Fjordgløtt-vakter (f.eks. søndag) viste den bare «Ingen planlagte vakter i dag», som sensor kan møte ved retting.

### Plan
- Backend: når dagen ikke har vakter, faller morgenvisningen og dagens plan tilbake til samme demodag som fullversjonen (onsdag kl. 06.30).
- Frontend: merk visningen som «Demodag» og vis en kort forklaring.
- Oppdater tester og README.

### Resultat
- Commit `ac2ed22` på grenen `mobil-dag-uten-vakter` (fra origin/main `ac56b69`), SCRUM-42.
- `demo_week.py`: ny `demo_day()`. `repository.py`: `_daily_day()` med hurtigbuffer og `_read_dataset()` (unngår rekursjon).
- `MorningApp.tsx`: «Demodag», overskriften «På jobb på demodagen» og meldingen `#morning-demo-day`.
- Ny backendtest for søndag 2026-12-06 som faller tilbake til 2026-12-02. e2e-overskriftene matcher `/^På jobb /`.
- `npm run sjekk` 10/10 (pytest 114), kjørt på en søndag, så tilbakefallet ble testet i e2e.
- Skjermbilde på 390px kontrollert: demodag onsdag 9. desember med fem vakter og forklaring.

### Åpne punkter
- Ingen nye.

## 2026-12-13 kl. 23:47 — SirClaudealot

### Oppgave
Gjør bemanningsteksten i mobilvisningen klar for publisering på main.

### Plan
- Tilpass rettelsen til mobilvisningen på main og kontroller både dagens dato og demodagen.
- Kjør prosjektets kontrollpakke på endringen.

### Resultat
Commit `f59e9dc` legger til en synlig overskrift i [mobilvisningen](../../frontend/src/MorningApp.tsx). Overskriften gir seksjonen sitt tilgjengelige navn og bruker samme datostyrte tekst som menyen. Alle ti steg i `npm run sjekk` besto, inkludert 114 backendtester, 32 frontendtester og 37 nettlesertester.

### Åpne punkter
Ingen.
