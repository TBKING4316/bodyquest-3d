# QA — facts/brain-freeze (What Happens Inside When You Get A Brain Freeze?)

Authored + shot-listed 2026-11-28 in the local project `C:\Users\TB KING\faceless-shorts\brain-freeze`
(that session was cut off by the model limit before the facts bundle was committed — finished and
re-verified on 2026-11-29).

## Pipeline checks (local build C:\Users\TB KING\faceless-shorts\brain-freeze)
- [x] voice.py: am_michael x1.0, 32.61 s narration (target 40 s ±20% — inside the 15-60 s Shorts bound)
- [x] words.py: Whisper alignment written (data/words.txt 2.5 KB, every Wd() anchor resolves; CHECK OK)
- [x] mix.py: data/mix.wav 32.61 s, narration + tension music, sound cues from data/cues.json
- [x] capture.mjs check: boots buildShots without error (15 shots, 32.61 s)
- [x] Sheet review 1 (review/sheet-a.jpg, every 1 s): x-ray figure read as a cartoon doll face
      (S07 "the pain" / S08 "lands in"), palate world over-bloomed white at 11.5-13.5 s,
      14.5 s nearly empty — REJECTED, worlds rebuilt (brain hemispheres, mouth cutaway, x-ray figure)
- [x] Sheet review 2 (review/sheet-b.jpg): brain reads as two gyri-folded hemispheres, mouth cutaway
      reads (teeth + tongue + palate), artery junction reads, x-ray figure reads as a silhouette with
      the pain dot on the forehead — ACCEPTED for the shot list
- [x] FINAL render QA (2026-11-29): re-rendered at the local MAX tier on GPU — QS `&res=2&aa=8&shadow=4096`,
      FPS 24, no SOFTWARE_GL; 783 frames, 32.607 s, 1080x1920, h264 + AAC 48 kHz, 15.1 MB, 756 s wall time
- [x] Final frame audit (review/max-sheet.jpg, 24 frames every 1.36 s + review/hook-max.jpg at
      0.2/1.0/2.0/32.5 s): no black frames, no NaN boxes, no white bokeh splats, no blown-out highlights;
      brain gyri, mouth/palate, artery, meninges, x-ray figure, "30 s", "51% of adults", "62% of kids",
      warm tongue and 37.0 °C beats all legible
- [x] Hook check: frame 5-48 (0.2-2.0 s) — ice cream bowl + hologram brain with "PAIN: 0 / YOUR BRAIN"
      label while the narration opens on the counterintuitive claim; no empty or unreadable hook frame
- [x] nit (accepted): the closing 37.0 °C "never freezing" beat is deliberately dark; caption + pill
      remain legible, no information is lost
- [x] captions match the narration word-for-word (captions come from the same lines.json the voice reads)

## Fact discipline (against sources in brain-freeze.json / brain-freeze.claims.csv)
- [x] "your brain has no pain receptors" — Wake Forest Baptist / Dwayne Godwin (ScienceDaily,
      2013-05-22): the brain has no pain receptors; the pain is sensed in the meninges
- [x] "brain freeze isn't your brain hurting" — same source + ICHD-3 4.5.2 (HICS is a referred
      cold-stimulus headache, not tissue damage)
- [x] "it starts on the roof of your mouth / ice cream hits your palate" — ICHD-3 4.5.2: cold stimulus
      to the palate and/or posterior pharyngeal wall
- [x] "at the back of your throat, two arteries meet; cold makes them squeeze then flood open" —
      Wake Forest 2013-05-22 (internal carotid meets anterior cerebral artery; arteries dilate and
      contract with cold)
- [x] "blood flow to your brain jumps" — Hensel et al., Front Neurol 2019;10:677 (PMID 31316454,
      published 2019-06-28): 200 ml ice water raised middle-cerebral-artery mean flow velocity,
      significantly more in volunteers who developed the headache
- [x] "your meninges feel that stretch / so the pain lands in your forehead / that's referred pain" —
      Wake Forest 2013-05-22 (meningeal receptors; forehead pain) + ICHD-3 frontotemporal localization;
      hedged as "referred", no invented mechanism
- [x] "it usually lasts under thirty seconds" — Kraya et al., Cephalalgia 2020;40(3):299-306
      (PMID 31645112, online 2019-10-24): duration under 30 s in 92.7% of 618 adults
- [x] "about half of adults get it" / on-screen "51% OF ADULTS" — Kraya 2020: prevalence 51.3% (317/618)
- [x] "kids get it even more" / on-screen "62% OF KIDS" — Zierz et al., J Neurol 2016;263(6):1106-10
      (PMID 27039390, published 2016-04-02): 62% of 283 students aged 10-14, vs 36% of adult women
      and 22% of adult men
- [x] "press your warm tongue to your palate" — Wake Forest 2013-05-22 (warm tongue to the roof of the
      mouth, or something tepid, relieves it)
- [x] "your brain was never freezing" — brain freeze is a vascular/referred pain, not freezing tissue;
      supported by the same sources, and no temperature-damage claim is made
- [x] No medical advice, no dangerous behaviour encouraged; the payoff is a myth-bust
- [x] All numbers on screen (30 s, 51%, 62%, 37.0 °C) trace to a cited source above

## Fact-vs-visual audit (no invented anatomy on screen)
- [x] On-screen elements: ice cream, bowl, hologram brain (PAIN: 0), brain hemispheres, mouth cutaway
      with teeth/tongue/palate, carotid/ACA junction, meninges, x-ray figure with forehead pain dot,
      prevalence bars, warm tongue — every element maps to a cited claim
- [x] No organ, lesion or effect appears on screen that the narration does not claim

RESULT: PASS
