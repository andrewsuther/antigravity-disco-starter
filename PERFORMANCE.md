# Perform in Éffervescence

## Start without an account

Play the groove. Try **Darker chords, keep the bass**, then **Make them an organ**. Switch to **Stadium sunset** or **Orbit ice** while the groove plays. Direct music edits use a defined vocabulary and take effect at the next bar; standalone scene edits can land on the next beat. Scene detail lets you choose Light, Standard or Dense geometry. These controls are not Gemini Helium.

Select **Listen: talk or hum** in a supported desktop browser. The browser may first download its on-device English speech pack. Allow the microphone, wear headphones, and leave a brief pause after a thought or tune. Recognized speech sends an edit; a steady sung or hummed line becomes quantized MIDI notes at the next four-bar loop. In Listen and Hum modes the waveform is not kept or uploaded; microphone input is opt-in and stops on button press, tab switch or a ten-minute timeout. If speech is unavailable, type your edit and use **Hands-free hum** or **Hum manually**. Background sound, vocal glides and overlapping speakers can confuse the pitch heuristic. If the browser interrupts playback during or after capture, tap **Resume audio** if it appears. This keeps your arrangement and queued hook.

Where Chrome makes its on-device Gemini Nano Prompt API available, **Enable on-device composer** allows less literal requests and original harmony, MIDI patterns and scene colors. It is not Helium. It needs a compatible desktop device, storage and an initial model download. It is not available on every browser or phone. [Current Chrome requirements](https://developer.chrome.com/docs/ai/prompt-api).


**Use your real sung audio.** In **Record or import a real vocal take**, record with headphones or import a short, locally supported audio file. One take is held in this tab and is never uploaded. It plays from the next four-bar boundary at its original speed. Record is capped to about one loop; imports can be up to 12 MB and 30 seconds, but playback/export uses at most four bars. Start the phrase when you want it to begin or trim it in another app first. Discard removes the in-tab take and cannot be undone. For a captured melody with another instrument, use Vocal chop instead. Neither route does singer replacement or generates sung lyrics.

**Build and export a beat.** Tap kick/snare/hat steps and set swing in **Program drums and swing**, or type a prompt. Music edits and most undo/redo actions wait for a bar; revising a hook waits for a four-bar boundary. Export either the mix with a tail, an exact four-bar loop, one exact-length stem, or a ZIP of the exact-length stems from all enabled, nonzero tracks. These are renders of the current studio, not a recording of the entire live performance.

## Optional: compose with your own free-tier Gemini Helium key

Google confirms Gemini Helium via the Gemini API and in Antigravity. The public Pages build does not ship a key or a shared cloud service. This optional mode works from your local copy of the studio, not the Pages link, and needs Node and a Google AI Studio project.

1. Open [Google AI Studio API keys](https://aistudio.google.com/app/apikey). Use an eligible **free-tier project with no billing enabled**. Check its [current model access and per-project limits](https://aistudio.google.com/docs/rate-limits) and [Helium model details](https://aistudio.google.com/docs/models/gemini-helium). If it asks for billing or your project has no free access, stop. The app does not retry rate-limited requests or switch to a paid model.
2. From the repository in a private Bash terminal, run `npm test`, then start the studio without writing the key to a file or shell history:

   ```bash
   read -rsp 'Gemini API key: ' EFFERVESCENCE_HELIUM_KEY; printf '\n'
   export EFFERVESCENCE_HELIUM_KEY
   npm start
   ```

3. Open the localhost address shown in the terminal (normally `http://localhost:4173`). Click **Play groove**, then **Enable local Helium bridge**. Try: “Write a six-note syncopated hook, light an amber stadium, and leave the bass alone.” To stop sharing requests with Google, choose **Use direct controls**. Shut the server down with Ctrl+C and run `unset EFFERVESCENCE_HELIUM_KEY` when finished.

**Privacy:** Helium mode sends the submitted text or recognized transcript, current studio state, and the previous applied edit summary to Google, not microphone audio. Google says unpaid-tier prompts and responses can be used to improve services and may be reviewed by people. Do not send confidential information. [Google's terms](https://aistudio.google.com/docs/terms). A planned vocal chop uses local recorded samples, not voice conversion. No keys in chat, issues, screenshots, the repository, browser storage or static assets. The key lives in the local server process only. This is a structured, turn-by-turn API, not the Gemini Live API; it cannot generate audio itself. The browser schedules and synthesizes the plan asynchronously without waiting on the model to advance the audio clock. The local studio intentionally limits edits to its supported music and visual primitives, rather than executing generated JavaScript.

**Prompt for your coding agent**

> Set up the optional Gemini Helium composer in my local Éffervescence checkout. Read PERFORMANCE.md and verify the official model and free-tier limits. Do not enable billing or create a paid resource. Open https://aistudio.google.com/app/apikey and have me create/select an eligible no-billing key and set EFFERVESCENCE_HELIUM_KEY privately in my terminal. Never ask me to paste it into chat, inspect it, or write it to the repository. Run npm test, then npm start. Open the localhost address, enable the Helium bridge, play the groove, and submit one novel prompt that asks for a new melody and scene while keeping the bass. Confirm the edit lands while playback stays active. If the provider rejects the key or quota, keep the free direct controls available and report the response status without printing the key. Do not publish, push, or merge anything.

## Engineering boundaries

[See the 21 recorded loops and release gates](RELEASE_GATE.md). Web Audio schedules on its own clock, performance phrases and typed controls share one validated action boundary, on-device pitch tracking extracts notes, and Canvas projects and depth-sorts actual scene geometry. The Helium network operation is asynchronous and never accepts or runs code. The optional browser model uses Chrome's runtime, with no separate app model payload, account or API key. Helium is named in [Google's demo follow-up](https://x.com/Google/status/2134039960676413573); Google also names Antigravity. The published material reviewed does not substantiate ElevenLabs, Lyria or a specific graphics engine for that demo.
