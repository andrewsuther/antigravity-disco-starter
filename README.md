# Éffervescence

**[Launch Live Demo](https://andrewsuther.github.io/effervescence/)**

Play in your browser. No account, install, or Terminal commands needed.

## Inspiration: Google's original video

**[▶ Watch Google's live disco demo on X](https://x.com/Google/status/2134039753381285922)**

Listen for the spoken arrangement changes and the sung notes that become a synth line; watch the visuals change while the beat keeps going. The demo starts in D minor at 122 BPM. [Google's follow-up](https://x.com/Google/status/2134039960676413573) identifies Antigravity and Gemini Helium. Google's original studio and microphone wiring weren't available to verify; this repo is an independent working baseline and contribution guide.

[Try the studio](#try-the-studio) · [Local Development](#local-development) · [See what's missing](#build-the-missing-parts) · [Copy the contributor interview prompt](#contributor-interview-pick-a-missing-piece-and-ship-it)

## Try the studio

1. Click **Play groove**. It starts at 122 BPM on a D minor tonic, with a starter Dm7/F progression (not a transcription of Google's complete arrangement).
2. Try **Darker chords, keep the bass**, then **Make them an organ**, or switch to **Stadium sunset**. Direct edits take effect at the next bar without restarting the groove.
3. In a supported browser, click **Listen: talk or hum**, allow the mic and leave a short pause after each thought or phrase. You can also use **Hands-free hum** without speech recognition, or type an edit. **Download 4-bar WAV** exports the current arrangement. **Export a loop or stem** offers separately aligned files or a ZIP stem pack.
4. For a real sung performance, use **Record or import a real vocal take**. This private, in-tab take is separate from the pitch-only Hum and sampled Vocal chop modes. Program kick, snare, hats and swing under **Program drums and swing**, or use a studio prompt.

[Prompting framework](PROMPTING.md) · [Creator use-case and coverage map](CREATOR_COVERAGE.md) · [Performance controls and optional free-tier Gemini Helium setup](PERFORMANCE.md), including manual instructions and a coding-agent prompt. The public app needs no shared key. Eligible desktop Chrome users can also opt into an on-device composer. Neither a Chrome model nor a physical microphone is guaranteed on every device.

## Project history and design notes

[Timestamped history](PROJECT_HISTORY.md) · [Demo requirements](DEMO_REQUIREMENTS.md) · [Technical reconstruction](DEMO_RECONSTRUCTION.md) · [Musical intent catalog](MUSICAL_INTENT.md) · [Director architecture](DIRECTOR_ARCHITECTURE.md) · [Listening vocabulary](VOCABULARY_CATALOG.md)

## Local Development

With Node.js 20 or newer, open **Terminal** and run:

```sh
git clone https://github.com/andrewsuther/effervescence.git
cd effervescence
npm test
npm start
```

Then open [http://localhost:4173](http://localhost:4173) in a browser. No package install, API key, or login is needed. The development server only listens on localhost. If the port is busy, run `PORT=4174 npm start` and use the URL printed in Terminal. If you're working from a ZIP, unzip it, open Terminal in the unzipped folder, and run `npm test` and `npm start` there. Don't open `index.html` as a local file; browser modules need to be served over HTTP or HTTPS.

GitHub Actions runs `npm test` and stages the static app on pull requests. When a change lands on `main`, a successful test run publishes the same files to GitHub Pages. No server or build dependencies are needed.

## Build the missing parts

[Release evidence and update rules: 21 loops across three personas](RELEASE_GATE.md).

| Area | Working now | Still to build |
|---|---|---|
| Music and timing | Web Audio, next-bar edits, original model-generated scores via the action contract, timed hummed hooks, WAV export | More instruments, arrangement forms, and production controls |
| Speech and singing | Opt-in on-device English speech where supported; local sustained-pitch detection and independent hands-free hum | Validate real microphones, language packs, and speech/hum separation on more devices |
| Visuals | Beat-synced 3D tunnel, stadium and orbit with custom lighting and motion | More scene geometry and individually editable visual objects |
| Agent | Optional Chrome on-device composer and a localhost Helium adapter | Verify live provider quality/latency on an eligible account and device; no claim of Google demo parity |

1. Install [Antigravity Desktop](https://antigravity.google/download/) and open this folder as a **local** project. Sign in and choose [Gemini Helium](https://antigravity.google/docs/models.md) in a local conversation. Google lists it on the free personal plan. If available for the account, try [Start Voice mode](https://antigravity.google/docs/voice-mode/) in that local conversation. That streams mic audio to Google and speaks to the coding agent; it is not a verified API into this app and is not assumed to be the demo's mic wiring.
2. Open [the build plan](BUILD.md). Start with **Milestone 1** and paste its prompt into your local Helium conversation. Keep the deterministic engine running; don't hand the audio clock to a model.
3. See [the action contract](ACTIONS.md) for the handoff between speech, pitch, music and visuals. `npm test` runs without any accounts or keys.

```text
index.html    Studio controls, event panel
main.mjs      Browser inputs, clock, capture lifecycle, model routing, dispatch
actions.mjs   Shared validator and independent state updates
sound.mjs     Web Audio instruments and routing
pitch.mjs     Local pitch detection and grid quantization
wav.mjs       WAV encoding
zip.mjs       Local stem pack archive
vocal-capture.mjs  Local PCM recording fallback
chords.mjs    Supported chord voicings
```

## Contributor interview: pick a missing piece and ship it

In Antigravity Desktop, open your local clone and start a conversation with Gemini Helium. Copy the entire prompt below. The interview happens before any installation, account changes, microphone sharing, or code changes.

```text
Interview me as the contributor to Antigravity Disco Starter. First read README.md, BUILD.md, ACTIONS.md and the current tests. Ask one question at a time. Use my answers to pick one small contribution and leave unrelated milestones alone. Do not guess what my laptop, accounts or credentials can do.

1. Check what I can run: OS and browser, Node version, local `npm test` and `npm start`, then desktop Chrome playback and microphone permission. Ask me to run or confirm only checks you can't do locally. Ask whether Antigravity Desktop offers Gemini Helium and Start Voice mode in my local project. Treat IDE Voice mode and an app runtime microphone as different things. Record observed results separately from assumptions.
2. Ask which gap I want to tackle first: (A) a hands-free spoken command bridge that emits validated studio actions, (B) single-mic Talk/Hum switching and a timed synth hook, or (C) a real 3D tunnel on the existing beat clock. Ask my comfort level, time budget, and whether the baseline already works. Recommend the smallest useful first PR and get my pick.
3. Ask the technical choices for that pick only. A: offline fake adapter first or an explicitly approved service, supported model and auth, what mic audio may leave the machine, transport/latency target, and disconnect fallback. B: explicit Talk/Hum controls or a later auto-router, note timing and loop boundary, headphone setup, synthetic plus real-mic tests. C: WebGL or a reviewed library, beat/phase input from the audio clock, palette/geometry controls, and Canvas/reduced-motion fallback. Ask whether I'm OK with a new dependency or cost before proposing one. Don't ask for keys or real recordings. Don't claim Google's private implementation is known.
4. After I confirm the scope, produce a contribution pack as Markdown: a one-page decision and setup plan, paste-ready local commands in order, files/actions to change, a minimal test plan with pass/fail checks, privacy and cost notes, what can be rolled back, and a ready-to-paste pull request title/body. Mark what is tested, untested or blocked. Adapt checks from BUILD.md; at minimum run `npm test`, keep the beat running during an accepted edit, and show how the feature fails without breaking local playback.
5. Ask before implementing. If I approve, work on my feature branch, keep the no-key baseline working, run the agreed tests, and show the diff. Keep recordings, secrets, account details and private interview answers out of commits and the PR. Give me the exact fork/branch/PR steps to return the change. Do not push, open a PR, merge, enable cloud capture, or incur charges without my explicit approval for that action.
```

### Send the contribution back

1. On GitHub, fork [this repository](https://github.com/andrewsuther/effervescence). On your fork, use **Code** to copy the clone URL. In Terminal run `git clone YOUR_FORK_URL effervescence`, then `cd effervescence` and `git switch -c feat/disco-contribution`. Replace `YOUR_FORK_URL` with the actual copied URL.
2. Run the interview in that clone. Implement the chosen change, keep the contribution pack free of private interview notes, and run `npm test` plus the agreed manual check. Review `git diff` before staging. Commit your changed files, then run `git push -u origin HEAD` to publish the branch on **your fork**, not the original repo.
3. On GitHub, open a pull request from your fork's feature branch into `andrewsuther/effervescence:main`. Paste the prepared PR body with setup steps, what changed, exact validation, limitations, and what is still open. The maintainer reviews and merges; no collaborator access is needed to propose a change from a fork.

## Verification

Automated Node tests cover valid and malformed edits, isolated state changes, hook timing state and synthetic pitch detection. Desktop Chrome smoke test covered continuous transport, live layer/patch/tempo/harmony/palette changes, four synthesized notes via the browser's fake microphone, activation at the loop boundary, and a non-silent stereo WAV. The local test made no off-device requests; it did not activate browser speech. No real-device iPhone behavior, Google mic streaming, or real-time model rewriting was tested.

## Share and contribute

The portable ZIP is also a local Git repo, with its initial commit on `main` and no remote. If you received the ZIP, you can run it immediately. To contribute, follow the fork, branch, and pull request steps above. No open-source license is granted by this starter; the owner can choose one separately.
