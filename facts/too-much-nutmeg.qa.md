# QA - What Happens If You Eat Too Much Nutmeg? (too-much-nutmeg)

Date: 2026-12-20 (local MAX QA pass, BodyQuest 3D, authored for the cloud queue)
Source: 1080x1920, 24 fps, 59.02 s, 13 shots, 13 lines, am_michael x1.30.
QA sheet: `facts/too-much-nutmeg.qa-sheet.jpg` (118 frames, every 0.5 s from 0.25 s, MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL). Key frames re-rendered full-size after the fixes.
RESULT: PASS

## Script and facts
- [PASS] One idea, 59.0 s: nutmeg's myristicin can be turned into MMDA (an amphetamine-like
  hallucinogen) while slowing monoamine oxidase; it also blocks acetylcholine (dry mouth, racing
  heart); symptoms are delayed 3-6 hours and can last 24-48 hours; dated case reports (2019 man
  18-28 g psychotic episode; 2023 young adult intubated in ICU; 2024 woman accidental toxic amount
  while cooking; 2024 6-year-old ate six pieces of mace, reversible coma; 2015 seizures); treatment
  is supportive and most people recover within 24-48 hours; payoff question "how much nutmeg is too
  much? Could a few spoonfuls be too many?".
- [PASS] Stakes hook in the first 2 s: "A few spoonfuls of nutmeg can land you in the hospital,
  hallucinating." (matches the 18-28 g = a few spoonfuls case; no "one spoonful is toxic" overclaim).
- [PASS] Payoff loop at the end: "So how much nutmeg is too much? Could a few spoonfuls be too
  many?" with CHECK THE DOSE + A FEW SPOONFULS TOO MANY? pill synced to the spoken word.
- [PASS] Every claim dated and source-verified (8 dated records in `sources`; 10 rows in
  `facts/too-much-nutmeg.claims.csv`):
  - Duarte 2019, Acta Med Port (PMID 31962059) - 3-6 h onset, resolve 24-48 h, 18-28 g severe
    psychotic episode (disorganized speech, agitation, grandiose delusions).
  - Johnson-Arbor 2021, Clin Toxicol (PMID 33191804) - myristicin major component, serotonergic,
    psychomimetic; anticholinergic/hallucinogenic effects.
  - Imtiaz 2024, Cureus (PMID 39850188) - myristicin inhibits MAO and can form MMDA; 6-year-old,
    six pieces of mace -> serotonergic/anticholinergic symptoms, altered consciousness,
    respiratory acidosis, reversible coma, discharged 36 h.
  - Ichibayashi 2024, Cureus (PMID 39559662) - 33-year-old woman, accidental toxic amount while
    cooking: dry mouth, tremors, dizziness, anxiety, electrolyte abnormalities; resolved <24 h
    with supportive care / fluid restriction.
  - Casale 2023, Cureus (PMID 37915877) - young adult, hyperactive delirium, severe agitation,
    intubated in MICU, self-extubated.
  - Flam 2015, Clin Toxicol (PMID 26294051) - seizures with intentional severe nutmeg intoxication.
  - Usui 2023, J Pharm Biomed Anal (PMID 37453146) - man hospitalized after 75 g nutmeg powder.
  - LactMed 2026 (PMID 30000898) - high doses (e.g. a spoonful) cause anticholinergic
    intoxication; essential oil contains myristicin, elemicin, eugenol, safrole.
- [PASS] No medical advice given; "Not medical advice" + full source list in description (built by
  build_episode.py).

## Visual QA (MAX sheet, 118 frames)
- [PASS] S01 hook: hero behind island lifts a heaped spoon over a plate of whole nutmeg seeds;
  NUTMEG pill, warning triangle, A FEW SPOONFULS label, HALLUCINATIONS? pill; no overlap with
  captions.
- [PASS] S02 macro: seeds + amber powder bowl with rising amber myristicin sparkles; THE CULPRIT
  pill + MYRISTICIN label.
- [PASS] S03 x-ray torso: amber myristicin flows stomach -> liver, LIVER + MYRISTICIN labels,
  TURN INTO MMDA + MAO SLOWED pills; clipped AMPHETAMINE-LIKE pointer label removed (caption
  carries it).
- [PASS] S04 x-ray torso: cyan acetylcholine dots bounce off receptors around the racing heart,
  ACETYLCHOLINE BLOCKED pill, HEART RACES label + MOUTH DRY / HEART RACING pills; off-frame
  DRY MOUTH pointer removed.
- [PASS] S05 live kitchen: hero waits beside the island; DELAYED pill, clock dial sweeps to 6
  o'clock, 3-6 HOURS + UP TO 48 HOURS pills.
- [PASS] S06 2019 case card (18-28 GRAMS OF NUTMEG / SEVERE PSYCHOTIC EPISODE) over x-ray torso;
  card opacity raised to 0.985 so no rib shows through the text.
- [PASS] S07 2023 case card (SEVERE AGITATION / INTUBATED - ICU) over x-ray torso; BREATHING TUBE
  pill clear of captions.
- [PASS] S08 2024 woman case card (ACCIDENTAL TOXIC AMOUNT WHILE COOKING; dry mouth, tremors,
  dizziness, anxiety, electrolyte imbalance; resolved within 24 h) over live kitchen; tremor
  squiggles keyed to "tremors".
- [PASS] S09 2024 child mace case card (REVERSIBLE COMA, RESPIRATORY ACIDOSIS, discharged 36 h)
  over x-ray head; SIX PIECES OF MACE pill.
- [PASS] S10 seizures: red flashing brain, lightning bolts, SEIZURE ACTIVITY wave panel, 2015 case
  card, SEIZURES pill.
- [PASS] S11 supportive care: cyan IV fluids, SUPPORTIVE CARE / FLUIDS - MONITORING pills, dashed
  IV line, BREATHING TUBE pill.
- [PASS] S12 recovery: RECOVERY pill, 24-48 HOURS pill, SYMPTOMS CLEAR pointer to the heart (fits
  on-screen), detached check removed.
- [PASS] S13 end card: hero face to camera, green check + CHECK THE DOSE pill, A FEW SPOONFULS
  TOO MANY? pill keyed to Wd('few', 12).
- [PASS] No black frames, no clipped labels, no caption collisions, camera moves in every shot.

## QA fixes applied this pass
- [PASS] Speed 1.18 -> 1.27 -> 1.30 to fit the 60 s gate (final 59.02 s; narration ends 57.76 s).
- [PASS] Reworded L01/L13 from "a spoonful" to "a few spoonfuls" so the hook matches the
  documented 18-28 g case; caps updated (A FEW *SPOONFULS ... / COULD *A FEW SPOONFULS | BE *TOO
  MANY?); S01 label + S13 pill updated.
- [PASS] S03 AMPHETAMINE-LIKE pointer label removed (was clipped at the left edge).
- [PASS] S04 DRY MOUTH pointer removed (head off-frame in torso shot; MOUTH DRY pill carries it).
- [PASS] S12 SYMPTOMS CLEAR label moved/shortened to fit; detached check removed; pointer anchored
  to the visible heart instead of the off-frame brain.
- [PASS] Case cards raised to 0.985 opacity (no x-ray rib ghosting behind text).
- [PASS] Unknown 'tick' cue replaced with 'tock' (2 cues); mix has 47 cues, no warnings.
- [PASS] capture.mjs check: CHECK OK, 13 shots / 13 lines, 47 cues.
