# QA — What Happens If You Sit For 24 Hours Straight? (sit-24-hours)

Date: 2026-12-07 (local authoring pass, BodyQuest 3D — NOT rendered or uploaded)
Voice: Kokoro `am_michael` x1.0, 13 lines, 50.6 s narration, Whisper 140/141 words.
Visual QA: contact sheet `review/sheet4.jpg`, 101 frames at 0.5 s, MAX settings
(`QS='&res=2&aa=8&shadow=4096'`, 24 fps, no SOFTWARE_GL).

## Script and facts
- [PASS] 13 lines, 50.6 s, one idea: 24 hours of sitting slows the calf pump, a clot forms and travels to the lungs.
- [PASS] 1-second stakes hook: "Twenty-four hours in this chair can put a blood clot in your leg."
- [PASS] Final line is a direct question ("how long have you been sitting right now?") to drive comments.
- [PASS] Every claim dated + source-verified in `facts/sit-24-hours.claims.csv` (7 claims, all high confidence):
  - Beasley 2003, Eur Respir J (PMID 12608454) — eThrombosis, 32-year-old at a computer.
  - Elikowski 2011, Kardiol Pol (PMID 21523675) — six-patient eThrombosis series, mostly young.
  - Nat Rev Cardiol 2026 (PMID 42802155) — VTE third most common vascular death; PE 30-day mortality 1-9%.
  - Stephens 2011, Metabolism (PMID 21067784) — one day of sitting cut insulin action 39% (18% when intake matched).
  - Ghorbanzadeh 2024, J Vasc Surg Venous Lymphat Disord (PMID 38460817) — calf muscle pump and VTE risk.
  - Kuipers 2007, PLoS Med (PMID 17896862) — 2-4x VTE risk after air travel (seated immobility model).
  - Carter 2018, J Appl Physiol (PMID 29878870) — 2-min light walking breaks every 30 min prevent the sitting-induced cerebral blood-flow decline.
- [PASS] "Don't do this" framing; no gore; made_for_kids false; not medical advice (sources in description).

## Visual QA (contact sheet `review/sheet4.jpg`, 101 frames, one per 0.5 s, MAX)
- [PASS] Hook (0.0-4.5 s): full medium shot — hero seated at the desk, laptop and chair back in frame, "24 HOURS" pill above the head, never on the face.
  - First sheet was a face-only close-up (no chair, no desk, gaze up): camera pulled back to (1.15,1.52,2.35) -> (0.95,1.46,1.95), lookAt (0.1,0.98,0), and the pose hunched 13 deg with the gaze down.
- [PASS] 4.5-8.0 s: x-ray lower legs, both calves + feet readable, blood pools contained inside each shin (pool radius reduced to 0.045, scale 0.55-1.0).
  - First sheet had giant flat red discs leaking past the legs: fixed at root.
- [PASS] 8.0-12.5 s: calf-pump shot pulled back from an unreadable cyan slit to both lower legs; a pulsing green ring around each shin stops as the line lands; "PUMP: OFF" only appears at the very end (transition into "Switch the pump off").
  - First sheet: camera was inside the leg (0.5 m); ring visual did not exist. Both fixed.
- [PASS] 12.5-16.5 s: vessel macro, flow slows; no black frame.
- [PASS] 16.5-20.5 s: clot builds and grows; cells stack.
- [PASS] 21.0-24.5 s: clot breaks free and travels at the lens; then lodges in the x-ray lungs, "EMBOLISM" pill clear of the anatomy.
- [PASS] 24.5-28.5 s (stat card): full head now visible above the card; card moved down to y 600 so it covers the chest, not the mouth; camera pulled back (2.4 m) so the hair is not cropped.
- [PASS] 28.5-34.5 s (eThrombosis case): medium shot at the desk/laptop, chair back visible; "eTHROMBOSIS" pill above the head; "32" case card reads.
  - First sheet was a face-only close-up with the pill over the eyes: fixed.
- [PASS] 34.5-38.5 s: six-patient card over the x-ray chest; readable.
- [PASS] 38.5-43.0 s: insulin gauge -39% over the seated hero; no overlap on the face.
- [PASS] 43.0-47.0 s: hero stands up, full body in frame at 3.3 m (head was cut off in the first sheet), green check + "EVERY 30 MIN" pill; caption now matches the sourced advice (2-min walking break every 30 min).
- [PASS] 47.0-50.6 s: end card, face to camera, direct question; "STAND UP" pill on the chest, no overlap on the face (first sheet framed only the neck/chest).
- [PASS] A red kettle behind the hero's shoulder read as a floating balloon at these camera angles; hidden for this episode.

## Audio and timing
- [PASS] Kokoro `am_michael`, 13 lines, word timings from Whisper (`data/words.json`), 140 words.
- [PASS] `node tools/capture.mjs check` -> CHECK OK (caption blocks map 1:1 to lines, no orphan cue).
- [PASS] No mix/cues generated in this pass: this topic is authored only (the cloud/render step builds cues + mix from the same script).

## Gate
RESULT: PASS
