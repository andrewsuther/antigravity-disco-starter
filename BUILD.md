# Build plan: from this loop to the demo-style workflow

[Current verification and release gates](RELEASE_GATE.md) distinguish what is implemented on the performance branch, what was tested, and what still requires actual provider/device evidence. The milestones below retain the original experiment plans; where they propose an approach, that is not a claim that the current build uses it.

[Watch Google's original clip](https://x.com/Google/status/2134039753381285922). The target is a continuous jam: ask for a change, hear and see it, sing a hook, hear it loop, then make the next change without restarting. The video shows studio-specific controls and timed notes, but does not establish which APIs or routing Google used.

## Milestone 1: same coding tools, local proof

Open the folder in Antigravity Desktop. Pick Gemini Helium in a local conversation. Run the server and keep the baseline open in Chrome. Make a feature branch. If your account shows Voice mode, try asking the coding agent for the change below; otherwise paste it as text. Before calling the test a success, distinguish the time the agent took to edit files, whether the browser needed a reload, and whether the same audio transport survived. This is a developer workflow test, not a runtime speech bridge.

Paste into the local coding conversation:

```text
Use README.md and ACTIONS.md as the contract. Keep the dependency-free
baseline working. On a branch, add an amber tunnel palette through the existing
visual.palette action and add a matching unit test and UI command. Make no change
to the clock or mic path, add no network requests or paid SDKs, and don't deploy.
Run npm test and show the diff. Open the local studio and prove that the palette
can change to amber after the update while transport keeps playing. Tell me if the
browser needed a reload for the source-code change itself.
```

**Done when:** you have a working Helium edit and test; an already loaded palette change keeps the transport running; you recorded whether the development source edit reloaded the browser. Do not claim continuous hot reload unless you observed it.

## Milestone 2: prove the runtime voice path

- Add an injectable adapter with a short-lived session and a callback that supplies one candidate studio action at a time. Start with a fake adapter in a test, not a live credential. Send accepted actions through `dispatch()` in `main.mjs`; validation stays in `actions.mjs`. Voice never gets arbitrary code execution or local file access from the app.
- First test whether documented Antigravity Voice mode can edit a local project as in Milestone 1. Don't assume it exposes a supported event or PCM feed to the studio. If not, the distinct [Gemini Live API](https://ai.google.dev/gemini-api/live) is one candidate for the app runtime. Confirm the currently supported live model, transport, costs and data handling before enabling it. It is a separate integration and no Helium Live API entitlement is assumed. Keep long-lived credentials server-side; for direct browser connections use the provider's supported short-lived tokens. Don't ship keys or automatically activate a network mic path.
- If opt-in runtime speech gives you a structured result, use it for musical intents, not pitch tracking. Start with the exact expected actions in `ACTIONS.md`. Display mic status, indicate what leaves the machine, and make mute/disconnect immediate. Preserve text, buttons and the local hum path when cloud is unavailable.

**Done when:** while the beat plays, “change the keys to organ” and “make the tunnel ice” each cause one validated edit, with no duplicate from an interim transcript. Capture end-of-utterance to accepted-action time and time to the first audible/visible change. Initial target: under 1.5 seconds median across 10 short commands. A bad action and a disconnected adapter leave the beat playing. Verify the stream only starts after opt-in and stops at mute/disconnect.

## Milestone 3: one mic, speech and timed melody

- Start with explicit Talk / Hum mode. Avoid browser speech and `getUserMedia` competing for the mic. Keep note pitch, onset and duration deterministic and local. Try continuous single-stream speech/hum routing only once mode switching is stable; never send a hummed take remotely without making that behavior clear.
- Extract pitch capture from `main.mjs`; make the quantizer an independent adapter producing `hook.replace`. Test silence, octave jumps, live tempo changes, repeated pitches, and long holds. Consider confidence, hysteresis and quantization relative to the transport bar. The baseline aligns the first usable note to step zero and uses the current BPM at capture end.

**Done when:** a known four-note phrase yields the expected ordered pitch and onset values; it begins on the intended next loop without moving the transport, and you can immediately speak another edit. Test with a synthesized input and at least one real singer using headphones. Document the limitations of noisy or polyphonic input.

## Milestone 4: real 3D and continuous scenes

- Lift the renderer into its own module. Start with a WebGL scene or a reviewed 3D library. Drive beat and bar animation from `AudioContext.currentTime` and transport phase rather than a second clock. Keep the Canvas renderer and reduced-motion behavior as fallback.
- Extend the action contract with bounded scene settings such as camera speed and geometry density. Keep development-time shader or source edits reviewable on a branch; don't evaluate model output in the playback tab. If you need hot reload, prove it swaps scenery without re-creating the `AudioContext` or resetting the transport.

**Done when:** after two continuous minutes, spoken color and geometry edits visibly update by the next beat without resetting the bar counter or causing an audible dropout. Unavailable WebGL falls back to Canvas; an invalid visual edit has no effect. Record a short comparison clip only using audio you own or have permission to share.
