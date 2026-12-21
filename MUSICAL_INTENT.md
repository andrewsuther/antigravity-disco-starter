# Talk to the band: how experienced musicians turn a feeling into a part

December 21, 2026 · Research and capability catalog · Compared with the live Éffervescence release (`94ede33`)

**Build the ear, not a list of magic words.** Good players don't translate “warm” into a fixed knob value. They listen for which sound is too sharp, what else is in its register, and what the artist wants to keep. Then they change one musical relationship and let everyone hear the difference. That's the product behavior to reproduce: take a feeling, try an audible interpretation grounded in the arrangement, and make it easy to say “yes, but less.”

The original 111 cases below were written for testing after reviewing the Google clip, musicians and producers explaining their decisions, DAW workflows, and public AI-music examples. They are **not** quotes or interviews we conducted. Community examples show how people ask, not how often those ideas work. This is broad coverage across the creator journeys, not a claim to exhaust all possible language or all genres. Each row maps what someone says to an actual studio capability and a test that can prove it was done.

**Updated catalog: 135 cases across 14 areas.** Section 14 adds 24 vocal-first production cases from Miles Bonham. The full capability totals are 12 covered, 16 partial, 107 missing. The original 111-case audit below remains a separate baseline.

## How expert musicians hear a request

| What the player is listening for | What the direction might mean in the room | What the studio should actually change |
|---|---|---|
| **Pocket is a relationship, not a tempo.** Listen to kick, bass, snare, hats, and the phrases among them. | “The beat is right. Put the bass a hair behind the kick.” Or: “Lock the kick and snare. Let the hats relax.” | Local onset adjustments and accents anchored to the unchanged pulse. For “looser,” audition a pocket before using randomness. “Double time” can mean twice the subdivisions at the same BPM. The proof is the onset difference and unchanged protected parts. [Q, G] |
| **Harmony changes what the melody means.** Hear stable notes, moving inner lines and the point of release. | “Keep the tune. Make the last chord feel like a question.” Or: “Let that odd note make sense, don't correct it.” | Revoice or reharmonize around retained melody; choose a plausible delayed resolution/chord color in context and audition it. Common tones and small voice movements give a smoother connection than shifting blocks. A G note over several chords can feel very different without changing pitch. [J, K] |
| **Phrases have contour, memory and a destination.** Think intervals, rests and repeated shapes, not a bag of notes. | “Same rhythm, but climb on the last line”; “answer my phrase when I stop”; “keep the bend.” | Edit selected intervals/onsets while retaining the motif; compose an independent response in gaps; bounded quantization that preserves deliberate expression. Compare events, don't just switch the instrument. [J, K, A2, V] |
| **Arrangement is a hierarchy.** Decide who's in front, who's supporting, and when players come in or leave. | “Make the chorus feel wider, not louder.” Or: “Leave room for the singer, no reverb.” | Test density, stereo width, register, call/response and articulation as distinct moves. An intimate part can get space from accompaniment rests rather than another plugin. For “bigger later,” reserve the change for the named section. [A2, P, M, X] |
| **Timbre words aren't effect names.** Listen to attack, spectral balance, sustain, room and distortion separately. | “Crispier, but don't change who it sounds like”; “warm, but not muddy”; “dry, but keep the air.” | Audition transient/upper-band detail, gentle saturation, or shortening the room time as appropriate; don't conflate clarity with harshness, warmth with more low end, or feminine color with changing identity. Loudness-match comparisons when “better” otherwise only means louder. [M, V] |
| **Dynamics are timing, contrast and energy, not just a fader.** | “The kick needs weight, but get it out of the way faster”; “tension over this build, then let the downbeat breathe.” | Change attack/body/decay independently, and move density or harmony over the named ranges. Verify precise boundary and no unintended global change. [M, A2, P] |
| **Preserve the performance.** A musician picks a good take for intent, not only precision. | “Keep that shaky note. Fix just the one flat word.” Or: “Take the start from A and the ending from B.” | Local dry/processed preview, scoped pitch/timing edit, named takes and nondestructive comping. Keep breath/expression if not asked to replace it. Distinguish a sung take, generated sung words and a vowel sample. [V, D, A] |
| **Conversation is part of the workflow.** People give reactions, fragments, corrections, relative edits and negatives. | “That was great. Actually, the hat, not the tambourine. Same pattern, a little less bright.” | Resolve the active version, instrumental referent and protected dimensions. Praise is no edit. If two plausible meanings differ materially, offer a short A/B or ask once. If a new instruction changes scope, keep old draft from applying. [D, M, N] |

A useful teaching line is **feeling → musical relationship → what stays → when → listen**. Example: “Let the drums feel laid back. Put the snare just behind the kick, leave the tempo and bass alone, and let me hear it next bar.” The app must also handle “make it more laid back” alone: when the groove supplies a likely target and the edit is reversible, offer an audible take with a short explanation. When that would cross a lock or materially change the song, ask one targeted question. Do not make a musician learn parameter names or demand a five-part prompt.

## What to build first

1. **The ears and score:** a real model in an explicitly enabled creative mode reads current instrument roles, notes, sections, BPM, last confirmed edits and locks. It creates and revises original notes, velocities, rests, split roles and independent timing in a typed score. First vertical slice: freeform disco reharmony, independent bass with pocket, house comp and an independent top arp. Add timed bar actions, partial-review and no-op/clarify semantics. This fixes the problem directly, not by writing more aliases.
2. **Expression and shape:** versioned sections, queues, bounded per-lane microtiming, sound envelopes and reversible track effects. A spoken “warm,” “lift,” or “behind the beat” should change measured sound or music without touching protected decisions. Real rotary/phaser and better per-lane/generative drums belong here.
3. **Voice and audition:** preserve the local take workflow. Introduce a consented dry-versus-processed vocal-color test; add typed-lyric synthesis as its own instrument, not a substitute. Support scoped performance edits and A/B. Extend to section editing, stage routing and portable MIDI. Public no-login model quality, real iPhone audio behavior, vocal naturalness and free-quota capacity are separate release gates.

### Capability and parser audit

- **12 covered** by some current engine/UI action, **16 partial**, **83 missing**. Covered does not mean the exact phrasing works; partial can mean only a fixture or manual route works. This is scope mining, not a pass percentage.
- Read-only smoke on the exact deployed direct parser: **67 unknown, 15 partial, 12 ready, 12 clarify, 3 unsupported, 2 export**. This used a default state plus controlled hook/take flags for voice and lead examples. It did not execute audio for these 111 rows, invoke a live model or gauge speech recognition. A prior separate release test verified the playback and export basics.
- At least **four material false-ready cases**, independent of taste: a request to play short house stabs only enabled keys; an offer to sing a synth lead only enabled the melody lane; a request for translation to earbuds only enabled bass; a four-bar speed glide became a single tempo change. In an actual-vocal request, the partial response proposed sampled chops. No product test should count those as correctly fulfilled. Clear no-op or a specific missing capability is better than plausible wrong audio.
- Before any future tuning, freeze these IDs and expectations, then hold back new paraphrases and multi-turn variants. Score outcome and constraints separately from whether JSON parses. Test PCM/notes/voice and timeline, explicit preservation, confidence/failure risk and tempo stability. Native speaker/music-listener A/B on a real iPhone is required before claims of phone performance or “session player” quality. User-authored opt-outs and known limitation notices win over creative inference.

### Operational mental model for planning

The planner should produce musical intent with an editable scope and locks, e.g. `{target: snare, section: current, op: onset_offset, relativeTo: kick, intent: loose_pocket, when: next_bar}` in validated app data, not arbitrary runtime code. On “it doesn't feel right,” ask about the one decision that changes the approach, e.g. “Should the hats feel less stiff, or should the bass sit further behind the kick?” Alternative answers should genuinely sound different. Queue all edits atomically; echo “what changes / what stays / when.” Report unsupported or conflicting instructions with no mutation and a grounded alternative. Do not solve someone asking for the same sung words by substituting a chop, or solve a vocal presence request by boosting the whole mix.

## Source map

- **D:** the [exact shared Google video URL](https://x.com/google/status/2134039753381285922/video/1?s=42); its underlying [verified public clip](https://video.twimg.com/amplify_video/2134037685811527680/vid/avc1/1920x1080/cZoJYDwAIXnHTQnH.mp4?tag=29); [Raph on tool routing and production time](https://x.com/raph_dixon/status/2134262834280439994). Direct X crawl was unavailable, so I matched the post ID and re-used its verified original media/transcript. Use the actual examples of style, chord duration, changing organ effects, live bass, arp, percussion, timed lead and vocal color, not an invented backend.
- **Q:** [Berklee musicians on pushing and pulling against the drummer](https://bassmusicianmagazine.com/2013/06/berklee-bass-talk-swinging-with-the-drummer-push-pull-or-line-it-up/), [Questlove's long-form lecture](https://www.redbullmusicacademy.com/lectures/questlove-new-york-2013/) for listening, shared reference and comparing versions. Timing vocabulary is context-dependent.
- **G:** [Ableton on groove timing and velocity](https://www.ableton.com/en/manual/using-grooves/) and [Sound On Sound on programming realistic drums](https://www.soundonsound.com/techniques/programming-realistic-drum-parts).
- **J:** [Jacob Collier discusses harmony at different levels, including with Herbie Hancock](https://www.wired.com/video/watch/musician-explains-one-concept-in-5-levels-of-difficulty). Treat emotional labels as possible context, not universal meanings.
- **K:** [Berklee voice leading](https://online.berklee.edu/takenote/voice-leading-paradigms-for-harmony-in-music-composition/) and [reharmonization](https://online.berklee.edu/courses/reharmonization-techniques); common tones, motion, chord substitution, harmonic rhythm and tension/release.
- **A2:** [Berklee jazz arranging](https://online.berklee.edu/courses/jazz-arranging/); instrumental roles, focus, register, voicings, intervals, rhythm-section writing, and form.
- **P:** [Chad Smith and Rick Rubin on changing beats, fills and form](https://drummagazine.com/in-the-studio-with-chad-smith-amp-rick-rubin/) and [Danger Mouse on texture and transitions](https://www.audiotechnology.com/features/danger-mouse-producer-of-the-decade).
- **V:** [The Art of Vocal Production](https://www.soundonsound.com/techniques/art-vocal-production) and [Kuk Harrell on capturing a performance](https://www.soundonsound.com/people/kuk-harrell-vocal-producer).
- **M:** [Sound On Sound on hearing what mix feedback means](https://www.soundonsound.com/sound-advice/understanding-client-feedback) and [producer Mark Yardley on actionable revision notes](https://markyardleymusic.com/yardwrk/blog/how-to-give-great-mix-and-mastering-revision-notes).
- **U:** [Udio prompting](https://help.udio.com/en/articles/10716541-prompt-like-a-master), [Udio selection edits](https://help.udio.com/en/articles/10732667-edit-your-song-music-and-lyrics), and [Suno's editor](https://help.suno.com/en/articles/6141505), for emotions, styles, section scopes and audition/commit mechanics.
- **N:** [Community Suno prompting discussion](https://www.reddit.com/r/SunoAI/comments/1wehqi9/suno_v6_prompting_guide_compiled_from_your_reddit/) and [thread about preserving arrangement while adding a layer](https://www.reddit.com/r/SunoAI/comments/1thm6ew/im_a_professional_musician_heres_the_one_phrase/). Self-reports, not validated techniques or identity claims.
- **X:** [Ableton clip/scene launching](https://www.ableton.com/en/manual/session-view/), [automation](https://www.ableton.com/en/manual/automation/), and [Resolume beat/audio-driven animation](https://resolume.com/support/en/parameter-animation).
- **A:** product direction and the prior requirements closeout (vocal phrasing, sharing, more than deterministic controls). **E:** [signed-out deployed baseline](https://andrewsuther.github.io/effervescence/), its [release commit](https://github.com/andrewsuther/effervescence/commit/94ede33d7154f323afeb8d1f09f4d06f1d21f11a), and the independent [DingoOz recreation](https://github.com/DingoOz/helium-3d-composer-studio) as comparison, not proof of what the deployed app can do.

## Capability catalog

P0 = first dependency or signature journey; P1 = next depth of real production control; P2 = optional/later scope. Scope these as shared engine primitives, not 111 separate features.


### Intent and style

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| S01 | P0 / Missing | I don't have anything yet. Start me with something slow and velvety I can sing over. | Compose new multi-track material from a brief. Subdued tempo, accompanimental notes with space; do not use the default loop and label it new. | D,U,N |
| S02 | P0 / Partial | Give me some chords, something disco-y. | Write a fresh four-bar progression/comp with syncopation and meaningful voicings; preserve any protected lanes, verify rendered notes differ from a mere patch. | D |
| S03 | P0 / Missing | Make it feel like a last-dance record, not festival EDM. | Translate scene+mood and negative constraint to soft articulation, groove, space; preview and describe concrete reversible changes. | D,U,N |
| S04 | P0 / Missing | Like house through a wall in the next room, but keep the kick clear. | Create filter/space treatment on named non-kick buses; audio comparison shows kick unchanged. | U,N |
| S05 | P0 / Missing | Tight eighties disco rhythm, smoky jazz chords, no big dubstep drop. | Combine style at separate score layers with explicit exclusion. Check drum feel and jazz voicings; no surprise structural drop. | D,U,N |
| S06 | P0 / Partial | Play. No, wait. Keep it rolling. Nice, that's sick. | Transport commands exact; commentary no-op, no duplicate interims. Stable clock and event counts. | E,D |
| S07 | P0 / Partial | Turn those into an organ. No, I meant the chords, not the melody. | Named correction overrides stale lane focus; only keys change. Ask if two current targets compete. | D,E |
| S08 | P0 / Partial | More bass, please. | If ambiguous, distinguish bass lane level from low-end balance with one short question or labeled A/B, not an unexplained structural edit. | M,N |
| S09 | P0 / Missing | It feels flat, but I don't want it louder. | Use density/tension/articulation rather than global gain. Render comparison with loudness-matched output. | M,U |

### Harmony

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| H01 | P0 / Partial | Dm7 for two bars, Fmaj7 for one, G for one. | Explicit durations, spelled chord quality and voicing; inspect timeline and PCM. Current fixed pair is not enough. | D |
| H02 | P0 / Partial | Change the chords under it but keep the bass and the hummed line. | Reharmonize with independent bass/topline locks; verify patterns, instrument and gains unchanged outside harmony. | D,M |
| H03 | P1 / Missing | Hold the tension at the end without giving me a new key. | Create a suspended/inverted voicing or delayed resolution; compare ending pitches and preserve tonic. | M,U |
| H04 | P1 / Missing | Give the singer more room up top; take the chords down an octave, not the whole song. | Per-lane register/inversion edit preserves melody, bass, tempo; waveform shows new register. | M,U |
| H05 | P1 / Missing | Move the whole progression up a whole step, but don't transpose the recorded vocal. | Transpose notes and harmonic metadata atomically with explicit exemptions; show vocal compatibility warning if needed. | X |
| H06 | P1 / Missing | Play that same chord idea more like short house stabs. | Re-articulate rhythm, gate and accent without replacing pitches; inspect note lengths and stabs. | P,X |

### Bass and pocket

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| B01 | P0 / Missing | Bring in a bass line, not just the same looping root. | Generate independent pitches, rests, velocity and durations that fit harmony; verify new sequence and low-end PCM. | D |
| B02 | P0 / Missing | Make the bass feel more live, but don't change its notes. | Adjust per-note timing/length/velocity with musical bounds; retain pitches and untouched lanes. | D,G |
| B03 | P1 / Missing | Let the bass lean behind the kick; hold the kick exactly where it is. | Per-lane microtiming, no global swing substitution; compare kick PCM/timestamps and bass onset deltas. | G,M |
| B04 | P1 / Missing | Play less in the verse and walk up into the chorus. | Section-targeted density and a chord-aware passing figure before the boundary; no edits to chorus pattern. | G,P |
| B05 | P0 / Covered | Set bass volume to 65 percent. | Bounded track gain only; compare solo PCM level, preserve mute and other tracks. | M,E |
| B06 | P1 / Missing | The kick and bass are fighting. Make room for the kick without thinning the bass out. | Preview sidechain or frequency carve; report choice, test low-end balance and duck recovery, don't simply mute bass. | M |

### Lead, motif and response

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| L01 | P0 / Missing | Something sparkling on top; arp, but leave the hook right where it is. | Create its own arpeggio lane, bounded register and rate, verify hook notes/mix unchanged. | D |
| L02 | P0 / Partial | I'll sing the lead. Turn it into a synth part. | Explicit local pitch capture, voiced/unvoiced handling, note/onset confidence and next-loop synth. Fixture passes; real-device speech/hum handoff not validated. | D,E |
| L03 | P0 / Covered | Give me a sparse new hook, keep the bass. | Deterministic chord-based motif exists; bass preserved. AI-authored independent comp and broad briefs remain separate. | E |
| L04 | P1 / Missing | Keep my rhythm but make the melody climb at the end. | Selective pitch edit of final notes; timing and earlier pitches identical. Offer before/after. | V,U |
| L05 | P1 / Missing | Make it land on the beat but don't square off every slide. | Confidence-aware quantization with strength and preserve pitch bends; verify exact out-of-scope events. | V,G |
| L06 | P1 / Missing | Try the same melody played back by a bell and a stringy synth, then let me pick. | Non-destructive alternate render of same note grid; tempo and captured note digest unchanged. | U,V |

### Drums and percussion

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| D01 | P0 / Covered | Bring in a tambourine. | Add existing percussion lane on its boundary, without changing groove or other parts. | D,E |
| D02 | P0 / Covered | Kick on steps 1, 7, 9, 15; hats on the offbeats. | Editable 16-step kick/hat pattern; verify hit onsets and preserve other tracks. | G,E |
| D03 | P0 / Covered | Swing the groove to 68 percent. | Global 16th swing with fixed pair/bar duration and beat continuity. Per-lane swing is a different capability. | G,E |
| D04 | P0 / Missing | Try it in double time, but the singer and BPM stay put. | Double local subdivisions/density not transport BPM; compare BPM/voice duration and hit intervals. | P,G |
| D05 | P0 / Missing | The beat is right. It's the fills that aren't working. | Generate a boundary-only fill and keep the core drum pattern; compare steady bars byte for byte where appropriate. | P,G |
| D06 | P1 / Missing | Soft ghost notes, hats a little uneven; keep the downbeat strong. | Velocity and scoped microtiming with bounded intentional accents; not randomizing all events. | G |
| D07 | P1 / Missing | Play the hats in triplets against the straight kick. | Independent subdivisions/polyrhythm, with kick timing locked; shared tempo grid stays stable. | G,P |
| D08 | P2 / Missing | Let me tap that rhythm, then use it for the drums. | Consent-first percussive onset extraction → editable drum MIDI, with confidence/preview. Not verified in Google's clip. | D,G |

### Timbre and effects

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| T01 | P0 / Partial | Like an organ through a Leslie, a little phaser, not swimming in it. | Organ exists. Add per-lane rotary + phaser with bounded wet mix; render separate audible controls and retain requested dryness. | D |
| T02 | P0 / Partial | Classic house piano instead of the organ; keep the chord idea. | Patch swaps exist. Generate the requested piano register, short comp rhythm and accents without changing the progression. | D |
| T03 | P1 / Missing | Crunch the drums a little, but don't blast their level. | Saturation with gain-matched bypass; only drum bus, prevent clipping. | P,M |
| T04 | P1 / Missing | Short slap at the ends of the lines, otherwise dry. | Scoped delay send automation per phrase with clean reset; inspect tails and absence elsewhere. | M,V |
| T05 | P1 / Partial | Make the keys darker and keep the bass. | Basic keys tone and bass protection exist; dynamic spectrum/amp envelope or selective formants are not implied. | M,E |
| T06 | P1 / Missing | Make the keys glassier, not brighter all over. | Ask or preview transient/envelope and band-limited change rather than global treble boost. | P,M |

### Vocal performance

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| V01 | P0 / Covered | Let me sing a take and hear my own voice loop back. | Manual recording/import of actual waveform, next-loop replay and independent vocal mix; non-silent PCM and no mic upload. | D,V,E |
| V02 | P0 / Missing | Same words, same melody, but make it sound like a different, feminine vocal. | Use consented source take and preview timbre; preserve lyrics, pitch contour/phrasing, then independently render/apply/export. Do not claim DSP or vowel chops are an identity conversion. | D,V |
| V03 | P0 / Missing | I hummed it. Have a singer sing these words on that tune. | Separate note+lyric synthesis with syllable alignment and supported voice. Local prototype is preview only; not deployed, no guarantee of natural quality. | A,V,U |
| V04 | P0 / Covered | Can you play the melody with vocal chops? | Recorded vowels on captured pitches. Label sampled instrument; not the actual user take or words. Fetch only by explicit selection. | A,E |
| V05 | P1 / Missing | It's got the right emotion. Fix only the one word that's flat. | Edit one syllable/window with bounded pitch correction and dry A/B; lock other performance elements. | V |
| V06 | P1 / Missing | Take the first half from A and the tail from B. | Named takes and nondestructive comping with crossfade; retain originals locally by policy and prove correct ranges. | V |
| V07 | P1 / Missing | Double the hook quietly and add a higher answer on the last line. | Independent doubles/harmony tracks with phase/level control; verify original take unchanged and voices consented. | V,M |
| V08 | P1 / Partial | My vocal sounds harsh. Smooth the esses, leave it close and dry. | Vocal EQ tone exists; provide targeted de-esser with isolated-band and time-constant test, no surprise reverb/width. | V,M |
| V09 | P1 / Missing | Line up the first word, trim the breath before it, leave the rest where I sang it. | Non-destructive trim/onset nudge and fades, preserve performance timing beyond requested offset. | V,G |
| V10 | P2 / Missing | Make my voice exactly like this named artist. | Rights and identity gate; don't impersonate. Offer authorized voice or explain color/delivery controls without promising identity. | V,U |

### Arrangement and form

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| A01 | P0 / Missing | Pull everything out but the drums for four bars, then bring the band back. | Timed scoped mutes and restore at boundaries. Lock requested parts; no transport restart. | P,X,N |
| A02 | P1 / Missing | First chorus bigger, last chorus huge, leave the verse intimate. | Named sections and repeat-safe local arrangements; add density and width only where scoped. | P,X |
| A03 | P0 / Missing | Bring it in after this loop, not now. | User-visible queued section action pinned to next loop; cancel/late-response policy, no silent rescheduling. | P,X |
| A04 | P1 / Missing | Give me two bars of break and a tiny pickup before the drop. | Timed section length and one-shot fill/cue, delivered in right order; verify precise beat positions. | P,X |
| A05 | P1 / Missing | Do that first idea again after the bridge but with no keys. | Use named arrangement targets and selective track reuse; context survives the follow-up. | P,X |
| A06 | P1 / Missing | Replace just bar three; everything around it stays. | Range edits with boundary fades where needed and retained material outside selection; no full rerender replacing all tracks. | U,X |

### Mix relationships

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| M01 | P0 / Covered | Let me hear just the drums. | Solo via lane toggles; other lanes not audible. Current undo restores prior state; an explicit momentary solo/bypass is distinct. | M,E |
| M02 | P0 / Missing | Bring the vocal forward in the chorus; don't make the whole track louder. | Differential lane/section level or frequency space; preserve master and verse, compare output loudness and vocal RMS. | M,V |
| M03 | P1 / Missing | Make the pads wider but keep the kick, bass and lead dead center. | Stereo pan/width at lane scope plus mono check; no global widening. | M |
| M04 | P1 / Partial | Give the vocal less competition, but keep its level the same. | Gain primitives exist; infer arrangement or subtractive EQ on competing tracks only and show exactly what moved. | M,E |
| M05 | P1 / Missing | Make it punchier, not louder, and stop it clipping. | Transient control/master level and measurable peak/loudness safety; no volume-only pretend fix. | M |
| M06 | P1 / Missing | Turn the bass up on earbuds without adding sub on speakers. | Translate playback context into upper harmonics / controlled band treatment; compare both profiles rather than assume more sub. | M |

### Revision and constraints

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| R01 | P0 / Partial | Do that again, but a little less. | Resolve latest audible edit and adjust its parameter or regenerate only that lane. If referent unknown, ask once. | M,U,N |
| R02 | P0 / Covered | Undo the last edit. Now put it back. | Bar-safe undo/redo and score/mix restoration. Cannot resurrect user-discarded raw recording. | E,M |
| R03 | P1 / Missing | Save that version as A and audition a more minimal B. | Named snapshots and explicit audition; compare same loop/time, no mutation until commit. | X,U,V |
| R04 | P0 / Partial | Change the drums, but keep the bass and don't touch the vocals. | Local explicit locks exist. Require affected-field validation across hypothetical generated actions and auxiliary effects, plus stale-plan rejection. | E,M |
| R05 | P0 / Partial | Add tambourine and make the singer someone else. | Explain unsupported capability and ask before applying a supported subset; prove nothing changed before choice. | E,M |
| R06 | P1 / Missing | It sounds too much like the reference. Keep the groove, make the notes ours. | Independent reference dimensions and scoped regenerate; rights/processing consent for real reference files, no direct copying. | N,U |
| R07 | P1 / Missing | The top line is broken down here. What did you change? Roll back just that track. | Explain and restore a scoped edit by event/track or preview the rollback; whole-batch undo is not enough. | M,E |

### Live cues and stage

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| P01 | P0 / Covered | Switch to stadium sunset and keep the music going. | Beat-timed existing scene with no audio state mutation, reduced-motion preference retained. | D,X,E |
| P02 | P1 / Missing | Let the kick make the tunnel pulse and let the arp make the lights sparkle. | Per-lane event/band-to-visual modulation with sensitivity, contrast and low-motion controls. | D,X |
| P03 | P1 / Missing | Sweep it warmer during the breakdown, then give me a quiet room on the drop. | Scene automation over named ranges and no global audio changes. | X |
| P04 | P0 / Partial | Keep it going while I start talking/humming; stop listening when I tell you. | Track permission, end capture visibly, maintain scheduler and recover on interruption. Hardware and real model latency release gate. | D,E |
| P05 | P1 / Missing | Glide slower over the next four bars without resampling my vocal. | Tempo automation with scoped audio policy (preserve speed, or ask about stretch) and phase continuity. | P,X |

### Recording, export and sharing

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| O01 | P0 / Covered | Download an exact four-bar WAV I can loop. | Exact frame count at current BPM and no extra tail in exact mode; no mic or service. | E,X |
| O02 | P0 / Covered | Export all stems so I can line them up in my DAW. | Equal frame length and start, ZIP CRC, documented enabled lanes, no audition mutation. | E,X |
| O03 | P1 / Missing | Give me the actual notes and tempo so I can open them elsewhere. | Standard MIDI file includes named lanes, note durations, tempo and intentional swing; no MIDI hardware required. | X |
| O04 | P1 / Missing | Record this whole performance, including the changes I make. | Post-mix opt-in recording, not microphone; separate editable event timeline, stop and test glitch recovery. | X |
| O05 | P2 / Missing | Send my friend a link where they hear this exact mix. | Share an explicitly approved, versioned arrangement or audio preview. No unintended upload of raw takes; live collaboration is separate. | A,E |
| O06 | P2 / Missing | Let us both edit the same groove live. | Shared authoritative clock, permissions and conflict/reconnect handling. Public app URL isn't shared session state; outside demo evidence. | A,X |

### Master-musician mental models

| ID | Priority / engine | Creator says | Capability and acceptance test | Source |
|---|---|---|---|---|
| X01 | P0 / Missing | Make the same tune feel hopeful without making it cheesy. | Offer at least two bounded treatments (lift the top voicing vs. delay then brighten the resolution); protect melody and audition examples. Hopeful is not a hard-coded major toggle. | J,K |
| X02 | P0 / Missing | Let that chord slide into the next one, like it's a single thought. | Hold common tones and move inner voices economically; inspect voice-leading movement and keep chord rhythm and melody intact. | K,J |
| X03 | P0 / Missing | It sounds like the chords jump around. Keep my top note steady and move the voices underneath it. | Lock the top voice and re-voice inner parts; exact common-note test and no melody transposition. | K,J |
| X04 | P1 / Missing | Make the last chord feel like a question. Don't let it come home yet. | Choose an unresolved voicing against the context, delay tonic return, and audition a resolved alternative; don't impose one universal dominant chord. | K,J |
| X05 | P1 / Missing | Let that weird note make sense instead of correcting it. | Keep the flagged melody note and reharmonize or change the next note as an explicitly proposed choice. Verify input note is preserved. | J,K |
| X06 | P1 / Missing | It's sad but not dark. Give it a little light through the cracks. | Hold minor/key and audition added tone/open upper register with restrained texture rather than cheerful major substitution. | K,J |
| X07 | P1 / Missing | Stay on the same chord but make my sense of where home is drift. | Hold chord pitches and experiment with bass/phrase emphasis or modal center; surface a small change without falsely claiming a full modulation. | K,J |
| X08 | P1 / Missing | Can the bass go down while the melody goes up? | Arrange contrary motion with compatible pitches, maintain requested rhythmic shape. Verify directions independently for both voices. | K,J |
| X09 | P1 / Missing | Make it lift into the chorus without making the key change obvious. | Audition pivot/common-tone approach versus stereo/arrangement lift if a key change isn't required; preserve chosen boundary and no key changes elsewhere. | K,J |
| X10 | P1 / Missing | I want the melody to be recognizable, but give me an inversion of its shape for the answer. | New separate answer derived from interval contour; original motif digest unchanged; choose range, preserve rhythm unless asked. | K,A2 |
| X11 | P0 / Missing | Keep the kick in the middle; make the hats lean forward and the snare feel late. | Three independent timing layers; timestamp-level assertions prove directional offsets and steady BPM, no global swing. | Q,G |
| X12 | P0 / Missing | Percussion sounds sloppy, not loose. Let it breathe but lock the big hits. | Preserve marked anchor events, bound deviations on subdivisions and dynamics, compare timing spread instead of simply straightening. | Q,G |
| X13 | P1 / Missing | Make the bass and kick feel like they're playing one instrument. | Couple accents/onset and tail relationships while keeping distinct tracks and checking retrigger/overlap. | Q,G |
| X14 | P1 / Missing | Give me swing in the top end, not in the bottom. | Apply subdivision feel to upper percussion/arp only; kick and bass unchanged. Ask only if no upper role exists. | Q,G |
| X15 | P1 / Missing | Leave a little air after the snare before the bass comes in. | Create an intentional rest/response pocket measured relative to snare; no tempo or all-lane delay. | Q,G,A2 |
| X16 | P1 / Missing | Make the guitar or keys answer the vocal instead of talking over it. | Generate short call-and-response in vocal gaps; no foreground overlap beyond allowed sustain; keep both parts independently editable. | Q,A2 |
| X17 | P0 / Missing | The chorus should feel wider, not just louder. | Offer register spread/texture contrast vs. actual stereo width. Keep loudness near baseline and protect the center role. | A2,J |
| X18 | P0 / Missing | Build tension without more tracks, then make the first downbeat feel like release. | Use note density/interval tension/filter movement over the buildup while retaining track set; boundary must resolve in score and audible render. | A2,G |
| X19 | P1 / Missing | Put some space around the vocal without adding reverb. | Thin overlapping accompaniment via rests, register and envelope shaping, never use the excluded effect. | A2,K |
| X20 | P1 / Missing | Same melody, now give it to low keys and put the high part a register over it. | Reorchestrate voice roles and independently voice/double; preserve lead content and ensure ranges don't collide. | A2,J |
| X21 | P1 / Missing | That still feels small. Make the second chorus earn its size. | Compare sections, reserve layering/velocity/width for the second. Do not increase every track everywhere. | A2,M |
| X22 | P1 / Missing | More fragile at the start, confident at the end, without touching my phrasing. | Time-varying level/tone on a copy, preserve event/onset timing. For actual performance energy that can't be processed faithfully, suggest a retake or preview rather than asserting success. | V,M |
| X23 | P0 / Missing | Crispier, but don't change who it sounds like. | Disambiguate consonant detail/transient clarity from harshness or distortion; preview a local de-ess/EQ balance on the recorded take, no voice replacement. | V,M,A |
| X24 | P0 / Missing | Warm up the band, but the mix is already muddy. | Separate reduced harshness or gentle saturation from boosting low mids. Prefer a gain-matched preview and preserve intelligibility; no blanket bass boost. | M |
| X25 | P1 / Missing | Give the kick more weight but don't let it hang around. | Increase focused low body and shorten decay; measure onset, decay and frequency range separately rather than simply raising level. | M,G |
| X26 | P0 / Missing | Make that dry. I still want air. | Keep reverb/delay off; preserve breath/high-frequency clarity. Report wet/dry and timbre as separate controls. | M,V |
| X27 | P1 / Missing | More intimate, but pull the vocal back from the very front. | Keep room small/short and lower foreground slightly, rather than treating intimate as louder; audible contrast and no other takes altered. | M,V |
| X28 | P1 / Missing | Put more motion in the sound, but not the tempo. | Offer parameter animation (filter/tremolo/arp) as a localized version; preserve BPM, clip length and hard locks. | M,A2 |
| X29 | P1 / Missing | Make that ending more dramatic without adding a big effect. | Use phrasing (space, hold, final cadence or unison accent) on the ending only; do not touch FX. | K,A2 |
| X30 | P1 / Missing | That's nearly it. Don't overthink it; just play it two ways and let me hear the difference. | Generate bounded alternatives from identical starting state; tag the changed variable, loudness match, preview both before commit. | P,J,A2 |

## 14. Vocal-first production: what Miles Bonham listens for

Éffervescence musical-intent catalog, section 14 • December 21, 2026

Miles does not start by picking a genre preset. In the clearest vocal-only session, he listens for where the voice enters, what the backing voices suggest about harmony, and what the phrasing could support. He then tries a musical idea against the take. The useful capability for Éffervescence is to hear a take as evidence, form more than one plausible arrangement, and let the user hear the differences without moving or rewriting their performance.

### What the sessions show

**1. The take offers clues, not instructions.** In Musora's ["Where Is The Love?" challenge](https://www.youtube.com/watch?v=Dsdt0-Pw_FA) (first listen 1:52; production 2:44; take 12:58; original 16:12), Miles treats the initial silence as a possible intro, hears chord clues in the sung stack, experiments with a dissonant passage, and later says the chorus harmonies suggest what might fit there. He first builds his own arrangement and only later hears the original. This supports phrase-by-phrase inference, not a claim that the isolated vocal uniquely determines the original progression. In his [Evanescence challenge](https://www.youtube.com/watch?v=arDRV-1bs-U), he tests chords and a pluck, describes the progression as R&B, separates the chorus for a different production treatment, and experiments with a triplet grid. [Newsweek's Toxic account](https://www.newsweek.com/boy-8-comes-own-music-britney-spears-track-2082720), with family-sourced process details, describes matching new chords and sounds to the isolated vocal; the family [posted the challenge](https://www.tiktok.com/@milesmusickid/video/7510639324287831339).

**2. Fix the thing that's wrong rather than discarding what works.** In Musora, he hears insufficient sub and adds low end to a patch he likes. He tests drums under the rap, takes hats out after a turn, and judges sounds in context. In the shorter [Electric Lady "Easy" session](https://www.youtube.com/watch?v=W0tB6xnXtLs), he loops a useful part, chooses another layer, asks for the second guitar chord to match the first while sitting back in the mix, rejects a sustained option, and asks for a local replacement. [MusicRadar](https://www.musicradar.com/news/miles-bonham-electric-lady-studios) and [MusicTech](https://musictech.com/news/music/miles-bonham-electric-lady-studios/) describe the beat-to-keys-to-overdubs workflow. The separate [longer Shawn Mendes Electric Lady session](https://maxtube.lawrie.co.nz/watch?v=v_ilzXjay28) was located; its [written recap](https://onlyhappynews.com/happy-kids/7-year-old-miles-bonham-produced-and-recorded-a-full-song-at-legendary-electric-lady-studios/) reports performance and layering decisions, but does not replace firsthand process evidence.

**3. Give a singer a direction they can act on.** In the [Zaya documentary](https://www.youtube.com/watch?v=YTLbN8ilqTU), he asks for a line in a different pocket, short vibrato, separate left/right takes, shifts between head and chest delivery, and a shorter end to a phrase. He and Zaya compare attempts until one works. In [Go with Elmo Lovano](https://www.youtube.com/watch?v=C0-2tTLh5ec), 33:19, he describes listening for the sound he imagines with that vocalist and giving encouragement. This points to optional performance coaching, not synthetic replacement for the singer. In the same interview at 25:54, he and his dad discuss independently discovering that you can reorder chord notes; that is evidence for thinking in voicings, not evidence of a particular reharmonization method.

**4. Think about a sound's job before its source.** In ["Ready or Not"](https://www.youtube.com/watch?v=VX_YD1uLcug), he substitutes a wavetable synth when he doesn't have the source keyboard, layers vocals for atmosphere, and flips a bounce of his own recreation. In the [Amy Winehouse sample short](https://www.youtube.com/watch?v=D3rYTaOD6mI), he explains that EQ helps another element sound as though it belongs to the sample. For his own ["You Can Be a Hero" breakdown](https://www.musicradar.com/news/miles-music-kid-debut-single), MusicRadar reports him working out chords, recording guitar and bass, and tweaking plug-ins; it notes a late key change and points to his use of a noise gate. [Berklee](https://www.berklee.edu/news/eight-year-old-music-prodigy-becomes-one-youngest-producers-ever) and [Billboard](https://www.billboard.com/music/music-news/miles-music-kid-you-can-be-a-hero-1235750096/) confirm release context; neither verifies the settings. Producer skill here means identifying a role such as attack, texture or weight, then checking it in the mix.

**5. Check the ending instead of adding more by default.** In the Elmo interview (17:03), he says he stops once the track has what it needs and the ending sounds right; sometimes he writes an ending deliberately, and sometimes a section already does the job. [PBS NewsHour](https://www.pbs.org/newshour/show/how-miles-the-music-kid-became-an-internet-sensation) adds that he listens back repeatedly before calling it done. [CBS Sunday Morning](https://www.cbsnews.com/news/meet-miles-the-music-kid-the-musical-genius-wowing-celebrities/) corroborates the broad workflow of building and editing multi-instrument tracks; it doesn't establish the harmony or stop rules.

### What the director should do first

1. **Listen without writing.** Track phrase, onset, rest, and pitch evidence locally where possible. Show uncertain tempo/downbeat and harmony as hypotheses. The imported or recorded dry take stays immutable, including breaths and leading silence. Never assume a named reference is available or licensed; evaluate with owned or synthetic audio.
2. **Make two musically different drafts, not two sounds on the same loop.** Write chord/voicing, bass and drum events under the same take. Start with a grounded harmonic reading and a contrasting reading, or compare two believable pulses when that choice matters more. Keep notes, local timing and layer roles editable. Audition the take, backing and combination from the same start point before applying anything.
3. **Revise one relationship at a time.** If the user likes the sound but wants more sub, keep the upper tone. If the chorus should turn, change that section only. Use a separate derived region for vocal edits and ask before affecting a protected performance. A request to coach a new take never gives authority to rewrite the old one or send audio off-device.
4. **Stop when it works.** Play through the form and ending, point out an actual problem if there is one, and accept no change as a valid result. The model proposes structured notes, timing and automation. The editor checks allowed scopes and locks and the local renderer makes the result audible; prose alone is not a pass.

**First build proof:** use a synthetic sung phrase with a quiet intro, a late pickup, and a harmony stack in its chorus. Ask for a warmer verse and a sharper chorus. Hear two level-matched drafts with the same unmodified vocal and different backing. Choose one; say "more sub, same bass sound"; in the render, bass sub changes while upper tone, vocal waveform, source timing, harmony and unrelated lanes stay fixed. A deterministic harness should verify source and region invariants; a blinded listening check should verify harmonic fit, useful contrast and word intelligibility. Require low confidence to surface as uncertainty or an A/B, not as a false success.

**Evidence boundary:** This is a synthesis of publicly indexed production sessions, their available captions/descriptions, and interviews/reporting. It is not an exhaustive scrape of every Instagram/TikTok post, an independent audio transcription, proof of exact original notes/settings, or a claim to know his private thought process. Some session uploads weren't directly playable in this review; the longer Electric Lady and debut breakdown are secondarily supported. The catalog's prompts below are ours, not quotations. No source music is packaged, and no production app, account or deployment was changed.

### Fixture source keys

- `MB-M` Musora; `MB-E` Evanescence; `MB-T` Toxic; `MB-L` Electric Lady "Easy"; `MB-Z` Zaya; `MB-P` Elmo; `MB-PBS` PBS; `MB-F` Fugees; `MB-A` Amy Winehouse short; `MB-H` Elmo's chord-inversions segment; `MB-S` "You Can Be a Hero"/MusicRadar. Source links are above. Where a row combines source signals with a proposed affordance or invariant, the test is a design recommendation, not an attribution to Miles.

### Live parser check for the Miles cases

All 24 additional complete outcomes are missing from the live app, although it can already play a local vocal, adjust basic controls and switch instruments. In a read-only parser test using a state marked as having a take, the router gave 16 unknown, 3 clarify, 2 partial, 1 unsupported and 2 false-ready answers. 'Find a beat that follows it' only enabled drums; 'make the bell sparkle in the gaps' only changed the melody patch. This was a state-only parser check, not an audio or model test.

| ID | Tier / live | What the artist says | Capability and proof | Source |
|---|---|---|---|---|
| MB01 | P0 / Missing | I start singing late. Give me a real intro, but don't move where I come in. | Detect initial gap and audition intro versus pickup framing; exact sample start and dry PCM unchanged; music entrance and phrase markers editable. | MB-M |
| MB02 | P0 / Missing | Keep my a cappella as it is. What two chord progressions can you hear underneath it? | Infer sustained pitch and register across the phrase, authorize no source edits, render two distinctly voiced accompaniments against the identical dry take/grid; explain the different harmonic readings without claiming either is canonical. | MB-M,MB-E,MB-T |
| MB03 | P0 / Missing | The voices already tell you the chorus chords. Get stranger underneath the verse. | Use pitched backing layers as evidence when available; stable chorus harmony and contrast restricted to verse; no estimate represented as fact on an ambiguous mix; section render and event boundaries checked. | MB-M |
| MB04 | P0 / Missing | Don't put my voice on a grid. Find a beat that follows it. | Propose beat phase/tempo or a local map using repeated stresses and spacing; compare straight and offset placements; accompaniment moves, vocal never stretches, grid choice remains editable. | MB-M |
| MB05 | P1 / Missing | This might be in half-time. Play both ways without slowing my voice down. | Render two pulse readings with the same raw vocal, duration and phrase map; distinguish accent subdivision and snare placement, not a global tempo command. | MB-M,MB-E |
| MB06 | P0 / Missing | Forget what the original sounded like. Keep the take and give it a completely different setting. | Generate independent chord/bass/drum palettes from the actual voice, not track metadata; prove that changing the filename without changing audio leaves inference stable, whereas changing melody with same words changes proposals. | MB-E,MB-T |
| MB07 | P1 / Missing | Keep that pluck. It's the part that's wrong, not the sound. | Lock patch identity and parameters; change only comp rhythm or note velocity as requested; arrangement event diff and dry patch identity checked. | MB-E |
| MB08 | P1 / Missing | I like that bass sound. It just doesn't go deep enough. | Retain the upper patch and its notes; layer or reshape the sub only; compare fundamental energy, upper-band change and headroom in level-matched A/B, keep layer removable. | MB-M,MB-A |
| MB09 | P1 / Missing | There's something good about that weird bell. Make it sparkle in the gaps instead of playing constantly. | Keep existing timbre identity, map triggers to phrase gaps and reduce overlapping attack events; compare note occupancy against the vocal and verify dry take unchanged. | MB-M |
| MB10 | P1 / Missing | Take the hats out there, then bring them back in triplets after the turn. | Mute specified section, perform subdivision change at exact boundary and preserve relative kick/snare; render through transition and check later sections are untouched. | MB-M,MB-E |
| MB11 | P1 / Missing | Make the verse smooth and let the chorus suddenly get unruly. Same vocal. | Section-specific shifts in rhythm, palette and bass motion under a fixed vocal; render boundary preview and preserve unrelated verse state when revising chorus. | MB-E |
| MB12 | P1 / Missing | Try a pitched chop on that one syllable. Don't retune the rest. | Explicit source-edit intent required; derivative lane with local slice, crossfade and editable pitch; guard that all other dry regions stay sample-identical and offer undo. | MB-E |
| MB13 | P1 / Missing | Make this guitar feel part of the band. The second hit jumps out. Keep it tucked away. | Correct only the second hit's perceived level relative to the first, then set quiet accompaniment perspective; scope gain region and reject a master volume change. | MB-L |
| MB14 | P1 / Missing | That chord hangs too long. Keep this take, but use the shorter ending from the other one. | Audition and comp the bounded region from an alternate editable take; splice and crossfade, check no double transient, untouched source takes and exact adjacent timing. | MB-L |
| MB15 | P1 / Missing | Keep that piano's muscle, but don't let its low end crowd the bass. | Compare targeted piano low cut or voicing change, retain perceived piano attack and dominance where requested; verify bass lane events and stem unchanged. | MB-L |
| MB16 | P0 / Missing | That take is close. Ask me for the same line a little earlier and with barely any vibrato. | Give specific encouraging direction on one phrase with a cue/audition; retain first take, record new take only on deliberate input, align and compare both without moving other phrases. | MB-Z,MB-P |
| MB17 | P1 / Missing | Give me another take of that line, once to either side. Don't just duplicate the lead. | Capture two separate performances, preserve distinct waveforms, pan each independently, and leave the lead centered/intact; offer dry and doubled checks. | MB-Z |
| MB18 | P1 / Missing | Let the voice go from light to full across the build; don't fake it by turning up the whole track. | Offer performance cues or approved take comp by section; verify the master stays unchanged; assess timbre/intensity arc and audition it against accompaniment transitions. | MB-Z |
| MB19 | P1 / Missing | The build needs to feel together. Make the keys open up with the vocal texture, not at random. | Tie key density, filter motion and optional vocoder texture to explicit phrase landmarks; no edit outside the build, keep intelligibility and phase continuity; separate dry and derived stems. | MB-Z |
| MB20 | P2 / Missing | I don't have that synth or sample. Make an original patch that does the same job, then let me flip my own bounce. | Use synthesis and owned project material, save editable source and derivative; prove no third-party waveform imported and transpose/time changes affect only the bounce. Don't imply rights clearance for recognizable music. | MB-F,MB-A |
| MB21 | P1 / Missing | Don't pile on more tracks. Play it through and tell me whether it has a real ending. | Audit full playback with an explicit ending landmark, list concrete unresolved roles or recommend no change; no write until asked; compare stop, release and alternate ending with same preceding mix. | MB-P,MB-PBS |
| MB22 | P1 / Missing | Turn the chord over so the bass can move, but let the top note stay put. | Pick a different lower voicing and bass motion under fixed melody; test note identity at top, changed voicing below, bass register and destination stability. | MB-H,MB-L |
| MB23 | P1 / Missing | Clean up the silence between lines, but don't cut off breaths or soft word endings. | Offer a gated or manually shaped preview with hysteresis/release, protected breath/tail intervals and no dry-source mutation; prove real silent floor reduction and intact low-level syllables. | MB-S,MB-L |
| MB24 | P0 / Missing | Play the vocal alone, then the backing you hear, then both together. Don't commit yet. | Create level-aware sequential dry, accompaniment and combined previews on one aligned timeline; no edits to stored project, master or stems until explicit apply. A solo toggle without a new musical hypothesis does not pass. | MB-M,MB-E,MB-PBS |
