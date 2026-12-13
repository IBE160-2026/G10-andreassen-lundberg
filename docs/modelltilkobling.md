# Modelltilkobling for forklaringer

`npm run demo` viser de regelbaserte forklaringene når modellinnstillingene
er utelatt. VaktMatch beregner dekning, kontrollresultater og rangering.
«Si mer» utdyper ukeplanen og utfallet av det raske fraværssøket. En språkmodell
kan velge blant beregnede fakta som backend validerer og viser i panelet.
Panelet viser samme scenarioregelsett som detaljvisningen. Historikk gir
kontekst ved vurdering av fravær. Hvis søket ble avbrutt, viser forklaringen
at rangeringen gjelder forslagene som ble undersøkt.

Odin valgte 13.12.2026 lokal modellkjøring for prosjektet. Prosjektet planlegger
ingen skykall med betalt API-tilgang. Sensor og andre kan starte nøkkelfritt og
velge en egen modelltilkobling hvis de vil prøve KI-forklaringene.

## Lokal Ollama for «Si mer»

Med Ollama kjørende og `gemma3:12b` installert, legg dette i `backend/.env`.

```dotenv
VAKTMATCH_EXPLANATION_ADAPTER=chat-completions
VAKTMATCH_EXPLANATION_BASE_URL=http://127.0.0.1:11434/v1
VAKTMATCH_EXPLANATION_MODEL=gemma3:12b
VAKTMATCH_EXPLANATION_TIMEOUT_SECONDS=12
```

Start backend på nytt og åpne «Si mer». Panelet viser «KI · kontrollerte fakta»
ved godkjent modellsvar. Tidsavbrudd og ugyldige faktareferanser gir beregnet
standardtekst. En kald modell kan bruke lengre tid ved første oppstart.

En kompatibel tjeneste kan brukes ved å endre baseadresse og modellnavn.
Sett `VAKTMATCH_EXPLANATION_API_KEY` i backend hvis tjenesten krever Bearer-autentisering.
Tjenesten må støtte `/chat/completions` med tekst i `choices[0].message.content`.
Modellen må kunne returnere JSON med referanser til de tillatte faktaene.
Backend godtar også ett JSON-objekt omsluttet av en kodeblokk og sjekker
faktareferansene på samme måte.
Andre API-protokoller krever en tilpasset adapter. Se
[Ollamas API-kompatibilitet](https://docs.ollama.com/api/openai-compatibility).

## Valgfri Claude Haiku 5.5 for «Forklar forskjellen»

Velg `VAKTMATCH_LLM_PROVIDER=anthropic` og sett `VAKTMATCH_LLM_API_KEY` eller
`ANTHROPIC_API_KEY` i backend med din egen Anthropic-tilkobling. Standardmodellen
for denne adapteren er `claude-haiku-5-5`. `VAKTMATCH_LLM_MODEL` kan bytte modell.
Hold en eventuell nøkkel i lokal `.env` eller miljøet. Se
[alle miljøinnstillinger](../README.md#nøkler-og-miljøvariabler).
