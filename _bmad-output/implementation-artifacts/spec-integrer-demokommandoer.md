---
title: 'Integrer demokommandoene på main'
type: 'chore'
created: '2026-11-30'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
baseline_commit: 'b6c25236f7d6282c371449685d910d7d3efa3476'
---

<frozen-after-approval reason="Avgrensning fra arbeidsoppdraget">

## Intensjon

Gjør første del av samordningen ved å flytte `npm run demo` og
`npm run sjekk` fra den lokale demogrenen til en gren basert på
`origin/main`. Demoen skal levere appen og API-et på samme port. Samlet
kontroll skal bruke Playwright-oppsettet på `main`. Noter erfaringen med
parallelt arbeid som grunnlag for evalueringen.

</frozen-after-approval>

## Gjennomføringsnotater

- Demokommandoene og testene for statisk servering kommer fra commit
  `53da24996f72c84d5e48a1f93ebe4fcb228ec48e` på Odins lokale demogren.
  Arbeidet støtter førstegangsinstallasjonen i SCRUM-48. SCRUM-60 gjelder
  kostnadsanslag i repoets Jira-avstemming.
- Oppstart fra `backend/` bruker samme `.env` som utviklingsoppsettet.
  Kontrollen gjenbruker Chromium og portene som er definert på `main`.
- Backend serverer appen på `/`, ikonet på `/favicon.svg` og Vite-bygget
  fra `/assets/`. Den ferdigbygde appen lastet demodata fra samme port og
  viste fraværsinngangen i Chromium ved 390 px. HTTP-kontrollen bekreftet
  API, HTML, JavaScript og ikon.
- `npm run sjekk` besto alle ti steg på Windows med Node 24, inkludert
  95 backendtester, 25 frontendtester og 10 Playwright-tester. YAML og
  Bash-syntaks for CI-jobben er kontrollert lokalt.

## Gjennomgang

- Middels, rettet. Start fra `backend/` for å lese prosjektets `.env`.
- Middels, rettet. Avgrens statisk servering til de bygde appstiene.
  Regresjonstester kontrollerer omdirigering, HTTP-metoder og ukjent API-sti.
- Middels, rettet. Feil og opptatte testporter gir resultat i den samlede
  oversikten. Kontrollert med ugyldig, identisk og opptatt port.
- Lav, rettet. Nettleserinstallasjonen bruker prosjektets låste Playwright.
  Standardtesten for byggmappen rydder en eventuell lokal overstyring.
- Lav, kontrollert lokalt. CI sjekker HTTP-responsene fra det faktiske
  demobygget. Nettleserprøven mot det samme bygget ble kjørt lokalt.
- Lav, presisert. Egenkontrollen navngir Codex som opphav og viser
  sammenligningsmetode, konfliktfordeling og begge revisjonene.
