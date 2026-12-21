# Éffervescence prompt-to-action contract

[Creator jobs, measured coverage and remaining gaps](CREATOR_COVERAGE.md). The contract accepts normal wording and tells you what it can safely do. It does not promise to create every requested sound. The public default requires no account or inference service. It can translate the studio actions below, clarify a missing detail, or tell you why a request cannot be completed. The optional composer can interpret less literal musical ideas, but both routes use the same validator and scheduler.

## The clue in the original video

[Google's Gemini Helium disco demo](https://x.com/Google/status/2134039753381285922) labels the overlay a JSON stream. Around **0:04**, it shows the setup in D minor at 122 BPM. A `voice.prompt` event with a chord request is interpreted as `compose.generate_harmony` for a poly synth. Around **0:52**, `transcribe.vocal_melody` identifies a `lead_synth` and shows notes for the `topline` with duration, beat and frequency (one displayed example has 1.24 seconds and 880 Hz). [Google's follow-up](https://x.com/Google/status/2134039960676413573) identifies Antigravity and Gemini Helium. These are observations from the video, not Google's source code, proof of its runtime interface, or evidence that it converted the singer into another voice.

We use the same separation, not the same implementation: **request and state → bounded intent → validated studio events → next beat, next bar or next loop**. Pitch tracking produces note events separately. Neither typed words nor model output can run generated code, pause the audio engine, call arbitrary endpoints or upload microphone audio.

## How to ask

Use your own words. State the result, identify the part if it is unclear, and name what must stay. For example: “Make the keys darker, keep the bass, and put us in a warm stadium.” A clear follow-up can refer to the last edited part, for example “make them an organ.” If you want to change a captured melody, hum or sing a short line, finish the capture, and refer to the hook.

| What you want | Tool and expected result |
|---|---|
| Put some chords under the groove | A local four-bar voicing variation based on the current progression. `harmony.voicings` edits keys, preserves the bass root pattern, and enables keys if needed. It is a deterministic local idea, not open-ended model composition. |
| Add tambourine, warm the bass, make keys an organ, slow it down | Validated layer, patch, tone and tempo actions; music or mixed batches land on the next bar. |
| Switch to orbit or stadium; use a palette | Validated scene, style or density. A standalone visual batch can land on the next beat. |
| Play a hummed hook with bright vocals | `patch.set` on the hook, using the optional recorded vowel sample bank. A new captured melody joins at the next four-bar loop. If there are no notes yet, the app asks you to capture a melody. |
| Record my actual vocal; make my recorded take brighter | Use the dedicated Record vocal take or Import vocal audio control. The resulting take loops locally; vocal tone changes its EQ, and you can mute it or export its stem. Hum mode still saves notes only. |
| Replace the singer, sing lyrics, add automatic pitch correction, or add arbitrary audio effects | The app explains what is unsupported and applies no disguised substitute. Vocal chop still means licensed vowel samples on the captured note grid. |
| Program the kick or hats; give it 65% swing | A bounded single-bar, 16-step kick/snare/hat sequencer and global swing edit. The independent audio clock updates on the bar; a request to preserve another instrument's timing conflicts with global swing. |
| Give me a sparse new hook, keep the bass | Generate a four-bar timed motif from the present chords on-device; the new hook joins at the next four-bar boundary. |
| Undo the last edit; download the bass stem | A local revision or four-bar render, not a model action. Use each separately from new edits. “Download all stems” creates an aligned ZIP of enabled, nonzero tracks. |
| Make it better; change opposing things; mix material the app can and cannot do | The app asks for the missing target, blocks contradictory edits, or offers the valid subset for separate confirmation. It never silently applies only part of a request. |

## Contract for an optional composer

System guidance: interpret the requested musical outcome using the current studio state and the exact allowlist; do not invent a tool. Copy the user's constraints into the plan. Preserve unmentioned parts and all explicit locks. If more than one materially different target fits, ask one short question. Keep timing independent of inference. Never imply unsupported capabilities or describe a successful change before validation.

Return a structured response with one of four outcomes:

- `ready`: every requested edit is supported; schedule the entire validated batch.
- `partial`: list supported edits, explain the missing part, and wait for the visitor to approve only those edits.
- `clarify`: ask for the missing information; send no action.
- `unsupported`: name the limit, offer a relevant available capability if one exists, and send no action.

Example for a whole, playable intent:

```json
{"outcome":"ready","summary":"Warm stage lighting over the stadium.","edits":[{"op":"visual","value":"stadium","a":[255,133,59],"n":0.6}]}
```

`prompting.mjs` plans supported wording locally and identifies state, preservation and capability gaps before any provider call. `composer.mjs` validates the optional model's response and maps it to [the action contract](ACTIONS.md); no unvalidated action reaches the engine. `main.mjs` freezes edit revisions on async requests, gates partial edits behind a separate button, and schedules accepted events without restarting the clock. Direct-mode language coverage is finite. The Chrome model is conditional on device support; the [optional localhost Helium setup](PERFORMANCE.md) needs an eligible user-supplied key and sends text and studio state to Google. It does not turn audio into a different voice.

## Vocal sample source and limits

Vocal chop replays trimmed, mono, lightly filtered and normalized samples of [A](https://freesound.org/people/owstu/sounds/508326/) and [C](https://freesound.org/people/owstu/sounds/508357/) from owstu's [Female Vocal Single Notes pack](https://freesound.org/people/owstu/packs/28504/). The creator describes the notes as sung and recorded by them and marks these two samples [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). This is one recorded vowel, with short chops and pitch-shifting, so widely transposed notes can sound stylized. Hum mode does not retain the microphone recording. The separately opted-in vocal take can hold the waveform in memory in this tab, without sending it off-device. The two clips are loaded from the app's origin only when selected.

ElevenLabs documents [singing voice conversion](https://elevenlabs.io/docs/overview/capabilities/voice-changer), but its API needs the source audio and a provider account/key, and it has [plan quotas](https://elevenlabs.io/pricing). Google's [Lyria 4 API](https://aistudio.google.com/docs/models/lyria-4) does not accept vocal uploads. An offline [OpenUtau/DiffSinger workflow](https://openutau.com/DiffSinger-support/) can synthesize songs from notes and phonemes with a vocoder and a licensed voicebank; it is separate from converting the original waveform and is not wired into this no-install site. None are presented as the freely hosted runtime.
