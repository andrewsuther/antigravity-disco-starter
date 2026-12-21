# Éffervescence: 21 review loops

December 21, 2026. Seven loops per persona, against the performance candidate based on live baseline `d68342f` and draft performance head `b213571`. Each loop had a specific question, an observation and a release decision. Baseline comparisons and retests are part of their corresponding loop, not extra persona loops. These were desk tests and simulated journeys, not recruited users. Phones were Chromium viewport emulations, not physical iPhones. Source for the first-value and friction approach: [Greg Isenberg's post](https://x.com/gregisenberg/status/2134831458250326025).

## Curious phone visitor (7)

| Loop | Question | Observed | Decision |
|---|---|---|---|
| C1 | Can a new visitor see Play and confirmation? | Play was visible before and after; confirmation moved from offscreen to visible. | Keep the sticky status. |
| C2 | Does an unsupported request explain an alternative without stopping the groove? | The advice was offscreen before. Afterward the status was visible, named three working commands and playback remained active. | Show bounded-control limits and usable examples near the controls. |
| C3 | Does the narrowest tested layout work with a keyboard? | At 320×568, Play was visible without scrolling, Tab reached it first and Enter started it. No horizontal overflow. | Preserve control and focus order. |
| C4 | Can someone discover and use an example before typing? | Shortcuts sat above the input. Add tambourine enabled the layer, with visible feedback. | Keep discoverable shortcuts above text entry. |
| C5 | Does reduced motion remove ongoing movement without removing scene control? | With playback active, canvas pixels stayed still across 700 ms; a deliberate scene change changed them. | Keep opt-in reduced motion and working scene changes. |
| C6 | Does scene detail make a visible change without starting audio? | Light and Dense produced different pixels on a 390px display; the transport stayed paused. Stadium geometry varied from 117 to 309 edges in the separate projection check. | Ship bounded detail and projected depth; avoid another renderer without measured need. |
| C7 | Does a clean project-subpath session require a signup, key or outside requests to play? | The local HTTPS Pages-shaped run loaded 12 same-subpath requests, zero external requests, and played with no enabled cloud bridge. | Keep the default path static and account-free. |

## Desktop beatmaker (7)

| Loop | Question | Observed | Decision |
|---|---|---|---|
| B1 | Can users tell how much audio exports and read the log? | The prior label was “Download WAV.” The new label and description explicitly disclose four bars before click. The dark log text was inspected against white. | Keep the label, description and readable log. |
| B2 | Did tempo/harmony or the clearer label change WAV output? | Am7/C at 110 BPM exported a non-silent 9.127 s, 44.1 kHz, stereo WAV. | Keep current four-bar export; don't imply jam recording. |
| B3 | Are edits responsive without fighting the clock? | Ten direct text edits: 950 ms median, 1,629 ms worst in this sample. A standalone scene update took 484 ms; zero scheduler recoveries. | Keep next-bar music and next-beat standalone visuals. This is not a speech/provider timing claim. |
| B4 | Do scenes stay responsive during continuous playback? | In 112 seconds, eight scene changes took 118–459 ms, 60 mean fps, 17 ms p95 frame interval, zero clock resets or scheduler recoveries. Longest sampled near-silence was 50 ms across 4,479 readings. | Keep dependency-free rendering. Record this as a 112-second soak, not a two-minute or physical-device certification. |
| B5 | Does “keep the bass” survive a harmony edit and return to a preset? | Bass stayed enabled with its original patch/root pattern during custom harmony; Dm7/F cleared custom voicings cleanly. | Keep independent bass protection and clear preset reset. |
| B6 | Can a delayed composer override an intervening hand edit? | A 650 ms injected response did not overwrite the tambourine edit because the studio revision changed. A fresh valid request applied while playback ran, at 1,250 ms from submit to apply in that test. | Keep manual precedence and asynchronous edits. A stub doesn't establish provider quality or speed. |
| B7 | Does expressive mode activate free and keyless on any machine? | Local bridge reported unavailable without a key, foreign Host got 404, and anonymous Google model lookup returned 403. This Chrome's foundation model was unavailable. Local Qwen 0.5B and 1.5B both failed the three creative acceptance prompts; the 1.5B download was 1.12 GB and warm answers were 5.5–6.4 s here. | Reject a small local model as a default substitute. Keep Helium optional; hold the live provider and universal full-expression claims. |

## Voice-first creator (7)

| Loop | Question | Observed | Decision |
|---|---|---|---|
| V1 | If mic permission fails, can a user see the error and recover? | Simulated denial on phone initially hid the error and confirmation. After the fix, both were visible; typed Tunnel ice worked. | Keep error and typed recovery visible with no mic required. |
| V2 | Are higher synthetic notes detected at standard rates? | MIDI 86 and 88 previously came back an octave low. Now all six pitches (43, 55, 64, 76, 86, 88) matched at 44.1 and 48 kHz. | Keep the corrected pitch search range. |
| V3 | Will one sustained take retrigger multiple hooks? | Before: three emissions at a shortened test limit. After: one until an actual gap; a distinct phrase after the gap is accepted. | Guard long takes until silence instead of looping them repeatedly. |
| V4 | Does brief mis-tracking split notes, and do real gaps still count? | A single octave glitch had split one note into two. After smoothing, one six-step note remained; two deliberately separated identical notes kept distinct onsets. | Smooth only an isolated octave jump with matching neighbors. |
| V5 | Will a tempo change distort the rhythm entered by humming? | The same timing mapped to onsets 0/3 at 90 BPM and 0/5 at 150 BPM. Capture now uses the phrase-start tempo, not a later change. | Freeze the grid tempo at onset, leaving playback free to change tempo afterward. |
| V6 | Do interim or duplicate transcripts double-apply an edit? | With injected events: zero streams pre-gesture, one active stream, no interim edit, one duplicate-final result applied, one-word play/stop accepted and track released on stop. Native pack remained downloading at 66 seconds. | Keep deduplication, consent and track cleanup; hold native-speech success claims. |
| V7 | Can hum-only and combined operation finish a musical loop? | Synthetic audio provided four timed notes in hum-only mode with no speech invocation. The combined path switched scene on an injected transcript, then inserted two synthetic notes on the same stream; page exit closed it. | Keep a speech-independent hum mode; require real speaker/singer testing before making combined-input claims. |

## When to update

- **Update the review branch** when a reproducible issue blocks a first-value action, risks privacy, or appears in more than one persona. Prefer the smallest fix that clears the affected journey and doesn't trade away working playback. Here, hidden feedback blocked phone and voice recovery; it came before new features.
- **Consider release only if** every in-scope core journey passes on the exact reviewed build, `npm test` and Pages packaging pass, the signed-out project subpath plays with no unexpected external requests, and permission denials recover. For this build, keep the 1.5 s median target for short direct edits and one-beat availability for standalone scenes at 122 BPM. Track worst case as well as median. Confirm zero clock resets/recoveries in a two-minute real session and visually check desktop and mobile. Do not describe viewport emulation as physical-device support.
- **Hold a mode or claim** if its evidence is only a stub, or if it needs new credentials, use of user data, failed compatibility, payment, opaque rendering or guesswork. To release creative speech as such, run at least ten real speech-to-edit trials on a supported device; log end-of-utterance, validated edit, and first visible/audible reaction. Test at least one actual singer with headphones, plus permission and shutdown. For Helium, do this only after the user opts into the documented free-tier project setup. Report its actual limits and timing, not CPU-model or mock measurements. Recheck [Helium capabilities](https://aistudio.google.com/docs/models/gemini-helium), [project quotas](https://aistudio.google.com/docs/rate-limits), and [Chrome eligibility](https://developer.chrome.com/docs/ai/prompt-api) as they can change.
- **Disable the optional mode or roll back** if a released change opens a mic or sends a transcript without consent, blocks the first beat or can't recover from denial, repeatedly resets playback, or produces a broken Pages package. Preserve the findings and use the last verified deployment as a fallback. If merged later, revert the affected feature/config on main and let normal CI deploy the revert; recheck the signed-out URL, audio, mic behavior, and exact commit. No merge, revert or deployment is part of this review.

## What remains gated

Supported-device native speech and physical singing, real Nano/Helium output quality and latency, and the final two-minute/device performance gate. The optional Antigravity coding/Voice workflow still isn't a verified runtime mic feed; it requires a user's local installation/account, is not necessary for this public app, and was not enrolled here. WebGL and source hot-reload are not implemented; 3D data edits work on the existing clock and the measured Canvas run did not justify either extra path. A licensed/user-approved real performance recording wasn't made. The public baseline remains separate from this draft.


## Hum playback correction

After a live report of the groove cutting out at Hum, the ordinary capture flow was tested again on the deployed baseline and feature candidate in Chromium. Both passed with synthetic audio until a browser audio-context interruption was injected at Finish hum. Then both froze the audio clock while still showing Pause groove. The correction keeps one sequencer and audio clock, declares playback/capture routing where the Audio Session API is available, resumes interrupted output, and offers a visible **Resume audio** gesture if the browser refuses automatic recovery. With the correction, normal capture and injected interruptions at capture start and release recovered without dropping the queued notes. The user's physical device, speaker routing, and exact cause were not established. See [the Audio Session API reference](https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API) and [Web Audio context state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state).
