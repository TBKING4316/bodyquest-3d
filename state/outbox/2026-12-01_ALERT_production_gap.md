To: (report_email from state/private.yaml - redacted in git)
From name: BodyQuest 3D Autopilot
Subject: BodyQuest 3D ALERT: no cloud run fired today (dry topic queue) + email channel down - both handled
Created: 2026-12-01T17:55+05:00
Status: NOT SENT - Zapier MCP unavailable this run (see final report)
------------------------------------------------------------

BODYQUEST 3D ALERT - 2026-12-01

TWO PROBLEMS, BOTH ALREADY HANDLED. Nothing needs you to act, but you should know.

1) NO CLOUD RUN FIRED TODAY
   The scheduled cloud job is meant to run 3x a day (07:30 / 10:30 / 13:30 UTC). By 11:13 UTC
   today it had not fired at all. The last run (46505731119, 2026-11-30 20:24Z) failed in 11 s
   with rc=2: "NO READY TOPIC - no unused topic has both facts/<slug>.json and
   facts/<slug>.shots.js". The ready queue was empty because authoring had not run since
   2026-11-27. The workflow fails loudly by design instead of silently skipping.
   Note: the GitHub schedule has been firing roughly once a day at irregular times
   (16:24-20:24 UTC) instead of three times, which is why 11-28/29/30 all show a single run.

   FIXED: finished and QA'd the tonsil-stones topic (the one half-authored on 11-30) and
   committed it - facts/tonsil-stones.json + shots.js + claims.csv + qa.md, QA PASS at MAX
   (res=2, aa=8, shadow=4096, 47-frame sheet). Then dispatched the cloud workflow by hand at
   12:48 UTC (run 46649827277) so today still produces a video: it films tonsil-stones and
   schedules it into the 21:00 PKT slot (16:00 UTC).

2) EMAIL CHANNEL IS DOWN (the reason this arrived as a file, not an email)
   The Zapier MCP server timed out at session start ("Request timed out", 163 s) and never
   reconnected. OAuth refresh succeeded but the tool list was never registered, so no Zapier
   email action existed in this session. Retried once in a fresh session: same result.
   The browse extension was also offline, so there was no Gmail fallback.
   All three messages (this alert, the daily report, the November monthly report) are written
   to state/outbox/ with full headers and are committed, so they can be sent as soon as the
   connection is back.

WHAT ELSE WAS FIXED TODAY
   - X-ray render bug: a hard white bloom box appeared on the chest in every x-ray shot.
     Cause: a degenerate SDF normal produced NaN in the additive x-ray pass. xrayMaterial now
     sanitizes the normal and the colour, and the same fix is in skill/styles/deep-dive/example
     so cloud renders are clean too.
   - The macro tonsil stone read as crumpled cream paper. Rebuilt as stoneShape(): rounded lump,
     fine grain, craters, mineral-crust colour map.
   - Two claims corrected against the sources: "one in three adults" -> "one in three people"
     (the CBCT study reports 29.6% of 416 scans, not adults) and "tonsils are lymph tissue" ->
     "full of narrow pockets called crypts" (both 2026 papers state crypts). Re-voiced;
     Whisper heard 120/120 words.
   - report.py: "monthly YYYY-MM" now reports the month that just ended (on the 1st, a
     current-month report is a 0-day empty shell), the SYSTEM HEALTH line shows the real cloud
     cron, and NEXT ACTIONS now describes the real pipeline instead of the old 18:00-only one.
   - ledger.jsonl reconciled from 4 to 17 lines - 13 published videos present in
     state/uploads.yaml had never been added.

QUEUE STATUS / NEXT RUN
   READY unused topics after this run: 1 (tonsil-stones), which today's dispatched cloud run
   consumes. That leaves the queue dry again, so the next local run must author TWO topics
   before the cloud's 07:30 UTC run. Next authoring targets, highest score first:
   sneeze-with-eyes-open (78), sit-24-hours (76), cold-water (facts json done, shots.js missing).

-- BodyQuest 3D Autopilot
