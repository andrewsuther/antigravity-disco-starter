# Studio action contract

`actions.mjs` applies one candidate JSON object to studio state. The browser calls it via `dispatch()` in `main.mjs`. For a live adapter, inject a function callback rather than making studio state global, or giving the model an execution channel. Don't treat arbitrary transcripts as code. Forbidden/unknown fields and out-of-range values fail before mutation. The current event panel shows only the last six accepted summaries (not raw mic data or transcripts).

| Intent | Example action | Notes |
|---|---|---|
| Tempo | `{"type":"tempo.set","bpm":122}` | Integer 65–170; new scheduling uses the new interval |
| Harmony | `{"type":"harmony.set","chords":["Dm7","F"]}` | Exactly two chord names from `chords.mjs`; two bars each |
| Layer | `{"type":"layer.set","layer":"perc","enabled":true}` | `drums`, `bass`, `keys`, `perc`, `melody` |
| Patch | `{"type":"patch.set","layer":"keys","patch":"organ"}` | Keys: `electric piano`, `organ`, `pad`; bass: `octave`, `warm`, `acid`; melody: `pluck`, `bell`, `saw`; enables the selected layer |
| Visuals | `{"type":"visual.palette","palette":"ice"}` | `neon`, `ice`, `sunset`; visible on the next canvas frame |
| Hum | `{"type":"hook.replace","notes":[{"at":0,"n":62,"len":2},{"at":4,"n":65,"len":3}]}` | 1–64 notes; 0-based sixteenth-note positions in strictly increasing order, MIDI 40–88, integer grid durations that end by step 64. While playing, activates on the next scheduled four-bar boundary; while stopped, activates immediately |

No runtime action stops the transport, invokes a tool, calls an arbitrary endpoint, modifies a file, or applies code. Play and pause are local UI controls. Edits do not retime audio already scheduled in the roughly 100 ms lookahead window. Each studio session is local to the browser tab and resets on reload. The four-bar WAV includes the current mix or queued hook as shown in the UI, plus up to a short tail.

For the first model adapter, map allowed tool calls to these JSON objects and let the same validator reject anything else. Keep session IDs, tool call IDs and deduplication in the adapter; don't add unvalidated provider data to the core action. For the first 3D adapter, consume the same clock/step data as the existing visual and add new whitelisted actions only after defining their bounds and tests.
