# QA — What Happens If You Never Clean Your Ears? (earwax)

Date: 2026-12-07 (local MAX render, BodyQuest 3D)
Render: 1080x1920, 24 fps, 49.21 s, 1181 frames, GPU MAX tier
(`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL: internal 2160x3840 supersample, 8x MSAA, 4096 shadows).

## Script and facts
- [PASS] 13 lines, 49.2 s, one idea (cotton buds push wax in; the canal cleans itself).
- [PASS] 1-second stakes hook: "You're pushing wax straight at your eardrum with that cotton bud."
- [PASS] Final line is a direct question to drive comments ("have you ever pushed one in too far?").
- [PASS] Every claim dated + source-verified in `facts/earwax.claims.csv` (7 claims, all high confidence):
  - StatPearls "External Ear Anatomy" (updated 2026-08-18, PMID 29262017) — 2.5 cm canal, cartilaginous outer
    third, isthmus = narrowest part, epithelial migration = self-cleansing, cerumen barrier + antimicrobial,
    over-cleaning increases otitis externa risk.
  - AAO-HNSF clinical practice guideline, Otolaryngol Head Neck Surg 2017 (PMID 28045591).
  - StatPearls "Ear Irrigation" (updated 2026-02-23, PMID 29083577) — wax is expelled as the jaw moves.
  - J Pediatr 2017 (PMID 28473166) — 263,338 children treated in US EDs 1990-2010 for cotton-tip injuries;
    25.3% tympanic membrane perforation.
  - Ear Nose Throat J 2025 (PMID 40884278) — 29-year-old, incus dislocated, tympanoplasty.
  - Pediatr Emerg Care 2021 (PMID 31356480) — 3-year-old, delayed facial palsy after perforation.
  - Cureus 2025 (PMID 40970231) — 229 adults surveyed, 95.6% use swabs, 31.9% reported a complication.
- [PASS] "Don't do this" framing; no gore; made_for_kids false; not medical advice (sources in description).

## Visual QA (contact sheet `review/max5.jpg`, 49 frames, one per second, MAX settings)
- [PASS] Hook (0.0-3.5 s): the bud entering the pinna reads clearly, "THE WRONG WAY" pill never touches the face.
- [PASS] 4.5-7.5 s: x-ray canal cutaway with the 2.5 cm measurement; caption/pill spacing correct.
- [PASS] 8.5-12.5 s: wax-shield macro (dust + bacteria on the protective coat) reads as wax, not dirt.
- [PASS] 13.5-20.5 s: bud compresses wax into the isthmus, plug forms, "HEARING DROPS" pill clear.
- [PASS] 21.5-24.5 s: perforation — drum, hole and peeled flap readable; no overlay on the tear.
- [PASS] 25.5-30.5 s (S07 stat card): **defect found and fixed.** The first sheet at MAX showed the open trough's
  unlit cut edge sweeping across the left third as the camera pushed from z 0.84 to 0.74 — a hard-edged black slab
  behind the 263,338 card. Bisected: not the bloom chain (re-render with bloom 0 kept it) and not the canal mesh alone
  (hiding the canal left the same black background); it was the camera move exposing the trough's unlit outside.
  Fixed by holding the camera near the lit-rim framing (z 0.84 -> 0.805, tiny drift). Four re-rendered frames
  (26.5 / 27.6 / 28.6 / 29.7 s) now show continuous glowing canal wall — verified by pixel probes, no black slab.
- [PASS] 31.5-33.5 s: "1 IN 4" card + ossicles; "one man dislocated a hearing bone" reads.
- [PASS] 34.5-38.5 s: facial nerve tube + red bruise point; no bloom blowout.
- [PASS] 39.5-42.5 s: self-cleaning lint sweep, green check.
- [PASS] 43.5-45.5 s: otoscope examination shot, "SEE A DOCTOR".
- [PASS] 46.5-48.5 s: end card, face to camera, caption + "NOT A BUD." kicker, no overlap on the face.

## Audio and timing
- [PASS] Kokoro `am_michael`, 13 lines, word timings from Whisper (words.json), 119 words.
- [PASS] Cues generated (`data/cues.json`) and mixed (`data/mix.wav`, 49.2 s) — whooshes, slams, heartbeat-free bed.
- [PASS] No clipping; narration loudness normalised by tools/mix.py.

## Gate
RESULT: PASS
