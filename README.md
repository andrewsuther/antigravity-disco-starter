# Antigravity Disco Starter

A working live disco sketch and a clean starting point for building the voice-driven studio shown in [Google's original demo video](https://x.com/Google/status/2134039753381285922). [Google's follow-up](https://x.com/Google/status/2134039960676413573) identifies Antigravity and Gemini Helium. The clip shows D minor at 122 BPM, spoken arrangement changes, sung or hummed notes transferred to a synth line, and changing 3D visuals. The original project and its audio wiring were not available to verify. This is independent starter code, not Google's studio.

## Run the baseline

On a Mac, unzip the project into `~/Downloads` or clone it from GitHub. If you used the ZIP, run these in **Terminal**:

```sh
cd "$HOME/Downloads/antigravity-disco-starter"
node --version  # requires Node 20 or newer
npm test
npm start
```

Then open **http://localhost:4173** in desktop Chrome. No package install, API key, Google login, or external service is needed for the local baseline. The dev server only listens on localhost. If the port is busy, use `PORT=4174 npm start` and open the URL printed in Terminal. Don't double-click `index.html`; the browser needs the local server to load its modules.

1. Click **Play groove**. It starts at 122 BPM on a D minor tonic, with a starter Dm7/F progression (not a transcription of Google's complete arrangement).
2. With the beat running, try **Add tambourine**, **Keys organ**, or **Tunnel ice**. Try typing `Am7 to C` or `set tempo to 126`. The transport keeps running and the **Studio events** panel shows what changed.
3. Put on headphones. Click **Hum a hook**, allow Chrome's microphone, hum a few separate clear notes, then click **Finish hum**. The app estimates one pitch at a time and places it on its sixteenth-note grid. It applies the pattern at the next four-bar loop. **Download WAV** exports the current four-bar arrangement plus a short tail, not the whole performance.

**Microphone:** the hum path analyzes audio locally, does not store the recording, and stops the mic when the attempt finishes. The separate optional **Speak a command** button uses browser speech recognition if available. That service may send audio off-device and only forwards text to the preset command parser. It's not Gemini. Browser speech service and physical Mac microphones weren't verified for this starter; use typed commands if needed. No first-party cloud mic path is wired in.

## Build the missing parts

| Area | Working now | Still to build |
|---|---|---|
| Music and timing | Four-bar Web Audio engine, live instrument and harmony changes, local loop-level hook insertion, WAV export | Richer live edits and instrumentation without losing the beat |
| Speech and singing | Typed actions; optional browser transcript path; local single-note hum-to-synth | Verify how Antigravity Voice mode behaves and build a supported app-specific, hands-free speech/hum bridge if needed |
| Visuals | Beat-clock-driven 2D tunnel with live palette changes | Real 3D scene with live, bounded visual controls |
| Agent | Shared action validator and queue, with no cloud dependency | Antigravity + Helium editing workflow and, separately, an authorized runtime voice adapter |

1. Install [Antigravity Desktop](https://antigravity.google/download/) and open this folder as a **local** project. Sign in and choose [Gemini Helium](https://antigravity.google/models.md) in a local conversation. Google lists it on the free personal plan. If available for the account, try [Start Voice mode](https://antigravity.google/voice-mode/) in that local conversation. That streams mic audio to Google and speaks to the coding agent; it is not a verified API into this app and is not assumed to be the demo's mic wiring.
2. Open [the build plan](BUILD.md). Start with **Milestone 1** and paste its prompt into your local Helium conversation. Keep the deterministic engine running; don't hand the audio clock to a model.
3. See [the action contract](ACTIONS.md) for the handoff between speech, pitch, music and visuals. `npm test` runs without any accounts or keys.

```text
index.html    Studio controls, event panel
main.mjs      Browser inputs, clock, capture lifecycle, 2D visual rendering, dispatch
actions.mjs   Shared validator and independent state updates
sound.mjs     Web Audio instruments and routing
pitch.mjs     Local pitch detection and grid quantization
wav.mjs       WAV encoding
chords.mjs    Supported chord voicings
```

## Verification

Automated Node tests cover valid and malformed edits, isolated state changes, hook timing state and synthetic pitch detection. Desktop Chrome smoke test covered continuous transport, live layer/patch/tempo/harmony/palette changes, four synthesized notes via the browser's fake microphone, activation at the loop boundary, and a non-silent stereo WAV. The local test made no off-device requests; it did not activate browser speech. No real-device iPhone behavior, Google mic streaming, or real-time model rewriting was tested.

## Share and contribute

The portable ZIP is also a local Git repo, with its initial commit on `main` and no remote. If you received the ZIP, you can run it immediately. For collaboration, clone the GitHub repo once the owner publishes it and work on a branch. No public app deployment or GitHub Pages site is needed. No open-source license is granted by this starter; the owner can choose one separately.
