# Studio action contract

`actions.mjs` validates individual studio edits. `performance.mjs` validates a whole edit batch before mutation, and `composer.mjs` maps bounded model data into the same action contract. Direct controls dispatch one edit, while typed/spoken phrases and composers stage validated batches in `main.mjs`. For a live adapter, inject a function callback rather than making studio state global, or giving the model an execution channel. Don't treat arbitrary transcripts as code. Forbidden/unknown fields and out-of-range values fail before mutation. The current event panel shows only the last six accepted summaries (not raw mic data or transcripts).

| Intent | Example action | Notes |
|---|---|---|
| Tempo | `{"type":"tempo.set","bpm":122}` | Integer 65–170; new scheduling uses the new interval |
| Harmony | `{"type":"harmony.set","chords":["Dm7","F"]}` | Exactly two chord names from `chords.mjs`; two bars each |
| Layer | `{"type":"layer.set","layer":"perc","enabled":true}` | `drums`, `bass`, `keys`, `perc`, `melody`, `vocal` (requires a take to enable) |
| Drum lane pattern | `{"type":"rhythm.steps","instrument":"hat","steps":[2,6,10,14]}` | `kick`, `snare`, `hat`; zero-based 0–15, unique, sorted. Empty silences that drum lane. |
| Swing | `{"type":"rhythm.swing","percent":65}` | 50–75% of each two-sixteenth pair placed before the off-step; each pair still takes the same time. Global grid; take audio is not warped. |
| Vocal take tone | `{"type":"vocal.tone","tone":"bright"}` | Only with an explicit local take. `natural`, `bright`, `warm`; a shelf EQ, not voice conversion. |
| Track level | `{"type":"layer.gain","layer":"bass","percent":65}` | 0–150 percent; preserves on/off and other levels. |
| Patch | `{"type":"patch.set","layer":"keys","patch":"organ"}` | Keys: `electric piano`, `organ`, `pad`; bass: `octave`, `warm`, `acid`; melody: `pluck`, `bell`, `saw`, `vocal chop`; enables the selected layer |
| Keys voicings | `{"type":"harmony.voicings","bars":[[50,53],[48,52],[55,58],[53,57]]}` | Four ascending MIDI voicings, 2–5 notes each, 42–76. Does not change the bass root pattern. |
| Keys tone | `{"type":"keys.tone","tone":"dark"}` | `dark`, `neutral`, `bright`. |
| Visuals | `{"type":"visual.palette","palette":"ice"}` | `neon`, `ice`, `sunset`; standalone scene edits can land on the next beat. |
| Scene | `{"type":"visual.scene","scene":"stadium"}` | `tunnel`, `stadium`, `orbit`. |
| Scene styling | `{"type":"visual.style","scene":"orbit","rgb":[255,90,130],"motion":0.8}` | Three RGB channel integers, motion 0–2. |
| Camera motion | `{"type":"visual.motion","motion":0.65}` | 0–2; does not change scene or audio. |
| Scene detail | `{"type":"visual.density","density":0.5}` | Bounded geometry density 0.5–1.5. |
| Hum | `{"type":"hook.replace","notes":[{"at":0,"n":62,"len":2},{"at":4,"n":65,"len":3}]}` | 1–64 notes; 0-based sixteenth-note positions in strictly increasing order, MIDI 40–88, integer grid durations that end by step 64. While playing, activates on the next scheduled four-bar boundary; while stopped, activates immediately |

No runtime action stops the transport, invokes a tool, calls an arbitrary endpoint, modifies a file, or applies code. Play and pause are local UI controls. Edits do not retime audio already scheduled in the roughly 100 ms lookahead window. Each studio session is local to the browser tab and resets on reload. The four-bar WAV includes the current mix or queued hook as shown in the UI, plus up to a short tail. Exact loop and individual track options have the same four-bar frame count at a given BPM. Raw vocal samples never enter the action payload, model context, or revision history.

See [the prompting framework](PROMPTING.md) for direct and optional composer outcomes. Both route to the same validator; model responses cannot execute arbitrary code. Keep session IDs, tool call IDs and deduplication in the adapter; don't add unvalidated provider data to the core action. For the first 3D adapter, consume the same clock/step data as the existing visual and add new whitelisted actions only after defining their bounds and tests.
