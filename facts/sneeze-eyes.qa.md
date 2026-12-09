# QA — What Happens If You Sneeze With Your Eyes Open? (sneeze-eyes)

Date: 2026-12-09 (local MAX render, BodyQuest 3D)
Render: 1080x1920, 24 fps, 58.70 s, 1409 frames, GPU MAX tier
(`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL: internal 2160x3840 supersample, 8x MSAA, 4096 shadows).

## Script and facts
- [PASS] 14 lines, 58.7 s, one idea: the eyes are anchored in the orbit; a sneeze vents into the
  sinuses, and the rare casualty is the paper-thin orbital wall, not the eyeball.
- [PASS] 1-second stakes hook: "Force your eyes open through a sneeze, and the pressure has to go somewhere."
- [PASS] Myth-bust payoff at the end: "Your eyes were never the problem. Your sinuses were."
- [PASS] Every claim dated + source-verified in the `sources` array (6 dated sources):
  - Sangha 2022, World Neurosurg (PMID 34990839) — the sneeze sequence opens with eye closure, then
    inspiration, glottic closure and a forced expiration; the sneeze area is in the lateral medulla;
    sneezing is still poorly understood.
  - Mahan 2026, StatPearls "Benign Orbital Tumors" (PMID 36256772) — the lamina papyracea is the
    thinnest part of the orbital wall, between orbit and ethmoid sinuses.
  - Shah 2025, StatPearls "Enophthalmos" (PMID 33085447) — the globe is held by bony walls, fat,
    extraocular muscles, septae and vessels; about 40% of orbital volume is fat.
  - Koenen 2023, StatPearls "Orbital Floor Fracture" (PMID 30521246) — six extraocular muscles,
    cushioned by orbital fat and connective tissue.
  - Marfatia 2025, Indian J Otolaryngol Head Neck Surg (PMID 40321402) — two spontaneous orbital
    emphysema cases, one after a bout of sneezing, both with a lamina papyracea fracture; usually
    self-limiting, sometimes needs urgent decompression to save vision.
  - Ornek 2026, Clin Exp Optom (PMID 42680168) — orbital fracture and emphysema after sneezing.
- [PASS] No gore; injury shown as x-ray, air bubbles and a red alarm ring only. made_for_kids false;
  sources in the description; not personalised medical advice.

## Visual QA (contact sheets `review/max-sheet.jpg` + `review/max-sheet2.jpg`, one frame per second)
- [PASS] 0.0-3.5 s hook: face close-up, eyes wide, "EYES OPEN" pill above the hair, PRESSURE label and
  bar beside the cheek — no pill or label on the eyes, nose or mouth.
- [PASS] 4.5-7.5 s: eyelids slam shut on the same face; caption sits on the chin, not the eyes.
- [PASS] 8.5-12.5 s: sagittal head section, brainstem + sneeze nerve, "SNEEZE CENTER" / "BRAINSTEM"
  labels with leader lines; nothing floating.
- [PASS] 13.5-17.5 s: orbit macro (globe, six muscles as olive ellipsoids, orbital fat, optic nerve),
  camera pushes in; "SIX MUSCLES" / "ORBITAL FAT" labels point at the right parts.
- [PASS] 18.5-23.5 s: the globe is packed and anchored; no clipping at the frame edges.
- [PASS] 24.5-30.5 s: sinus cutaway and the paper-thin medial wall; wall reads as a thin bright plate.
- [PASS] 31.5-34.5 s: the crack opens and air jets into the orbit; "CRACK" / "AIR LEAK" labels land on
  the wall and the jet, not on the globe.
- [PASS] 35.5-39.5 s: air bubbles fill the orbit; "AIR IN THE ORBIT" / "ORBITAL EMPHYSEMA —
  REPORTED AFTER A SNEEZE · 2025" card is legible and clear of the eye.
- [PASS] 40.5-45.5 s: 2026 case card (Ornek, Clin Exp Optom, PMID 42680168) + red fracture line on the
  orbital floor; the card sits above the globe, caption below it.
- [PASS] 46.5-49.5 s: the air fades ("USUALLY SETTLES", green check), then the red warning ring and
  "CAN THREATEN VISION" — no overlay on the pupil.
- [PASS] 50.5-55.5 s (S13, live): **defect found and fixed.** The first MAX pass raised the right arm
  so the mitten hand sat on the nose — a hand close-up, against the style rule ("avoid hand close-ups;
  hands are simple mittens"), and it read as nose-picking. Re-posed: head bowed 44 deg into the crook,
  upper arm lifted so the elbow sits at the mouth and the mitten ends above the head, out of frame
  centre. Verified on 3 fresh MAX frames (51.5 / 53.5 / 55.0 s): elbow at the mouth, mist puffs beside
  it, green check on the torso, no hand on the face.
- [PASS] 56.0-58.7 s end card: face to camera, "YOUR SINUSES" pill on the chest and the payoff line;
  no overlap on the eyes.

## Audio and timing
- [PASS] Kokoro `am_michael`, 14 lines, 162 words, word timings from Whisper (`data/words.json`).
- [PASS] Cues generated (`data/cues.json`) and mixed (`data/mix.wav`, 58.7 s): whooshes, slams, air
  sizzle; no music sting over the narration.
- [PASS] No clipping; narration loudness normalised by `tools/mix.py`.

## Gate
RESULT: PASS
