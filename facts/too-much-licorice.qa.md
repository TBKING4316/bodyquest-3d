# QA - What Happens If You Eat Too Much Black Licorice? (too-much-licorice)

Date: 2026-12-19 (authored + first MAX QA pass); re-QA 2026-12-20 after speed trim for local fallback render
Source: 1080x1920, 24 fps, 59.38 s (2026-12-20 re-voice, am_michael x1.15; first pass 62.17 s at x1.07), 13 shots, 13 lines.
QA sheet: `facts/too-much-licorice.qa-sheet.jpg` (119 frames, every 0.5 s, 2026-12-20 re-QA sheet at MAX tier:
`QS='&res=2&aa=8&shadow=4096'`, no SOFTWARE_GL). 13 key frames re-rendered after the final fixes.

## Script and facts
- [PASS] One idea, 62.2 s: glycyrrhizic acid in black licorice blocks the kidney enzyme 11-beta-HSD2,
  so cortisol acts like aldosterone, sodium is kept, potassium is lost, water follows and blood
  pressure climbs; then the dated evidence, the dangerous low-potassium heart rhythm, and the fix
  (stop licorice, replace potassium) with a label-check payoff.
- [PASS] Stakes hook in the first 2 s: "Eat black licorice every day, and your blood pressure climbs."
- [PASS] Payoff loop at the end: "So check the label for glycyrrhizic acid: how much black licorice
  did you eat?"
- [PASS] Every claim dated and source-verified (12 dated records in `sources`):
  - Omar 2012, Ther Adv Endocrinol Metab (PMID 23185686) - glycyrrhetic acid, the active metabolite,
    inhibits 11-beta-HSD2 with a cortisol-induced mineralocorticoid effect, elevating sodium and
    reducing potassium.
  - Sabbadin 2019, Front Endocrinol (PMID 31379750) - glycyrrhetinic acid blocks 11-beta-HSD2 and
    binds mineralocorticoid receptors directly as an agonist, producing pseudohyperaldosteronism.
  - Nazari 2017, Phytother Res (PMID 28833680) - main side effects of licorice/glycyrrhizin are
    hypertension and hypokalemic disorders, worse with low potassium, old age and female sex.
  - Penninkilampi 2017, J Hum Hypertens (PMID 28660884) - meta-analysis of 18 studies (n=337) with
    >=100 mg glycyrrhizic acid/day: systolic BP +5.45 mm Hg (3.51-7.39), diastolic +3.19 mm Hg,
    plasma potassium -0.33 mmol/L, suppressed renin and aldosterone. ("five points" = 5.45 rounded;
    on-screen card shows +5.5 mmHg and -0.33 mmol/L.)
  - Hautaniemi 2017, Sci Rep (PMID 28887501) - 22 healthy volunteers, 2 weeks of liquorice
    (glycyrrhizin 290-370 mg/day) raised systolic and diastolic BP, extracellular fluid volume,
    systemic vascular resistance and arterial stiffness.
  - Smedegaard 2019, Endocrinol Diabetes Metab Case Rep (PMID 31829973) - 43-year-old woman eating
    ~70 g licorice daily: BP 177/98, potassium 1.9 mmol/L, long QT; potassium replacement plus
    stopping licorice normalized potassium and ECG.
  - Han & Park 2023, J Korean Med Sci (PMID 36974404) - 89-year-old woman, 2 months of
    licorice-containing herbal medicine: potassium 1.5 mmol/L, QTc 686 ms, recurrent polymorphic
    ventricular tachycardia needing more than 30 defibrillations over 10 hours; IV potassium to
    3.9 mmol/L shortened QTc to 500 ms with no further arrhythmia.
  - Kwon 2020, Medicine (PMID 32791684) - 79-year-old man, licorice tea for 18 months: potassium
    1.8 mmol/L, metabolic alkalosis, hypertension, low renin/aldosterone.
  - Je 2025, Clin Case Rep (PMID 39807221) - 71-year-old man in intensive care with severe
    hypokalemia after licorice confectionery over 6 weeks.
  - Benge 2020, Cureus (PMID 33391895) - 74-year-old woman on fludrocortisone: combining licorice
    with a mineralocorticoid drug produced potassium 2.4 mmol/L.
  - Erkuş 2016, Turk Kardiyol Dern Ars (PMID 27138313) - 57-year-old man with atrial fibrillation,
    potassium 2.0 mmol/L and suppressed renin/aldosterone after licorice root syrup.
- [PASS] "Low potassium weakens muscles and stretches the heart's electrical rhythm" - hypokalemia
  causes muscle weakness and QT prolongation progressing to lethal ventricular arrhythmia
  (Han & Park 2023; Smedegaard 2019).
- [PASS] Wording is "acting like aldosterone" / "blocked enzyme" per Omar 2012 and Sabbadin 2019
  (cortisol acts on the mineralocorticoid receptor when 11-beta-HSD2 is blocked). Panel and stat-card numbers match the
  sources: +5.5 mmHg, 337 people, 18 studies, >=100 mg/day, -0.33 mmol/L, 2 weeks, 22 volunteers,
  K+ 1.5 mmol/L, QTc 686 ms, >30 shocks in 10 hours, K+ 3.9 and QTc 500 ms after treatment.
- [PASS] Illustrative BP gauge labelled "ILLUSTRATIVE"; reported values cite journal names.
- [PASS] Not medical advice: stay factual, close on checking the label; no dosage recommendation
  is made.

## Visual QA (MAX sheet + final key-frame re-check)
- [PASS] 13 shots, 13 spoken lines, 54 caption cues; all lines land inside their shots; captions
  centred at y=1480 and clear of the bottom UI band; one yellow word per caption.
- [PASS] Hook (S01): hero behind the kitchen island holding a black licorice twist, plate of twists,
  red/yellow/black pouch, "BLACK LICORICE" title, illustrative BP gauge climbing "RISING" -> "HIGH";
  "LICORICE TWISTS" label dot sits on the plate twist.
- [PASS] S02 macro: glossy twists with gold glycyrrhizic-acid sparkles; fixed during QA: the
  "GLYCYRRHIZIC ACID" leader previously floated above the twists near the title pill; anchor moved
  onto the front twist knob (dot clearly lands on the licorice; label sits at y=850, clear of the
  caption).
- [PASS] S03 kidney x-ray: lock badge, "KIDNEYS" title, "11beta-HSD2 BLOCKED" label with dot on
  the right kidney, caption "11-BETA-HSD2" fits inside the frame.
- [PASS] S04 torso x-ray: "ENZYME BLOCKED", "CORTISOL" and "KIDNEY RECEPTOR" labels point to the
  kidneys; captions "IT STOPS CORTISOL" / "ACTING LIKE ALDOSTERONE" fit.
- [PASS] S05 "HOLD SODIUM" pill, "CORTISOL FLOOD" and "SODIUM KEPT" callouts, glow intact.
- [PASS] S06 "POTASSIUM LEAVES" green pill, "WATER FOLLOWS" blue pill, potassium drains and water
  rushes in; "RAISING BLOOD VOLUME" caption fits.
- [PASS] S07 stat card: "2017 - 18 STUDIES - 337 PEOPLE", "+5.5 mmHg", "SYSTOLIC ON DAILY LICORICE",
  ">=100 mg GLYCYRRHIZIC ACID/DAY - J HUM HYPERTENS", "POTASSIUM ALSO FELL -0.33 mmol/L" - all
  legible and inside the card.
- [PASS] S08 stat card: "2017 - 22 HEALTHY VOLUNTEERS", "2 WEEKS", "LICORICE RAISED BLOOD PRESSURE",
  fluid-volume / vascular-resistance / Sci Rep line.
- [PASS] S09 ECG panel: normal green ECG -> "LONG QT" red ECG stretching; "HEART" label dot on the
  heart; "LOW POTASSIUM" green pill.
- [PASS] S10 case card: "2023 - 89-YEAR-OLD WOMAN - 2 MONTHS LICORICE HERB", "K+ 1.5 mmol/L",
  "QTc 686 ms", "J KOREAN MED SCI - NORMAL QTc UNDER ABOUT 450 ms"; warning triangle and long-QT
  panel; caption "AND A QT OF 686" matches the card.
- [PASS] S11 defibrillation counter rises 0 -> 19 -> 24 -> 28 -> 30+ across the shot, "LETHAL
  RHYTHM" ECG, red alert wash and shock bolts. Fixed during QA: the "30+ SHOCKS" pill overlapped
  the "THIRTY SHOCKS" caption; moved to y=1318 with size 44, now sits clear of the caption.
- [PASS] S12 "STOP THE LICORICE" -> "POTASSIUM REPLACED", green potassium infusion and ECG
  normalizing to "NORMAL RHYTHM". Fixed during QA: the "K+ 3.9 - QTc 500 ms" pill overlapped the
  "CAN RETURN TO NORMAL" caption; moved to y=1318 and now clears it. Re-checked at t=52.0 and 55.75 s.
- [PASS] S13 end card: hero face to camera, green check + "CHECK THE LABEL", and "HOW MUCH TODAY?"
  pill; fixed during QA: the pill previously popped at 0.62 s while captions still read "FOR
  GLYCYRRHIZIC ACID"; retimed to appear at 2.95 s with the spoken "how much" (re-checked at 58.6,
  59.0, 59.25 and 61.0 s).
- [PASS] Script trimmed from a 75.3 s first pass to 62.17 s by shortening lines before rendering;
  `node tools/capture.mjs check` reports CHECK OK with no console errors.

RESULT: PASS

## 2026-12-20 re-QA (local fallback production)
- [PASS] Duration trim: build_episode gate requires <=60 s; 62.17 s at x1.07 was raised to x1.15 ->
  narration 58.12 s, total 59.38 s (1425 frames @24fps, 1080x1920). Re-ran voice.py, words.py,
  capture.mjs cues, tools/mix.py; CHECK OK, 13 lines / 13 shots.
- [PASS] Caption fixes: L03 "NORMALLY" and L08 "THE HEART'S" now carry the single yellow keyword
  (added * markers); all captions fit.
- [PASS] S13 pill timing: "HOW MUCH TODAY?" now keyed to Wd('how', 12) instead of a hardcoded 2.95 s,
  so it lands on the spoken question at the new speed.
- [PASS] 119-frame MAX contact sheet (every 0.5 s) reviewed: S01-S13 intact, labels/pills clear of
  captions and faces, ECG panel states correct, no black frames or glitches.
- [PASS] Final render QA gate (build_episode.py): 59.375 s, 1080x1920, QA PASS.
- [PASS] Uploaded via Zapier YouTube (official OAuth invalid_grant): Wr0helbcSXo, private +
  publishAt 2026-12-20T13:00:00Z (18:00 PKT), thumbnail set.
