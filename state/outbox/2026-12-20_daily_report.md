To: (report_email from state/private.yaml - redacted in git)
From name: BodyQuest 3D Autopilot
Subject: BodyQuest 3D - Daily Report 2026-12-20
Created: 2026-12-20T18:57+05:00
Status: NOT SENT - Zapier MCP / DNS outage this run; send when network returns
------------------------------------------------------------

BODYQUEST 3D - DAILY REPORT - 2026-12-20
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 32 | Total views: 32,264 | Videos: 39  (2026-12-19 18:45 PKT Zapier YouTube snapshot;
  live refresh today blocked by the network/DNS outage, so today's licorice upload is not yet counted - should be 40)

CLOUD / STATUS
  - Cloud produced 0 videos today by the 16:30 PKT check: last cloud run 50518978152 succeeded
    2026-12-19T17:43:35Z (produced_today=2/2 covered=True on 12-19); no 2026-12-20 cloud run had
    appeared and no state/cloud_report_*.md was written. The 13:30 UTC (18:30 PKT) run could not
    be checked because the network went down ~18:50 PKT.
  - LOCAL FALLBACK covered today (quota check at 16:00 PKT: 0 uploads today): too-much-licorice
    rendered at MAX on GPU (59.375 s, 1080x1920, 24 fps, QA PASS) and uploaded via Zapier YouTube.
  - UPLOADS TODAY (PKT) = 1 after the fallback upload:
      * too-much-licorice (Wr0helbcSXo) uploaded 2026-12-20T11:50:21Z (16:50 PKT), private +
        publishAt 2026-12-20T13:00:00Z (18:00 PKT) -> due to publish 18:00 PKT today; thumbnail set;
        uploadStatus processed, PT1M hd. Live public status not verified (network outage).
    Pending uploads: 0. Official YouTube OAuth still invalid_grant (upload_video.py RefreshError);
    Zapier YouTube was the working upload/read path earlier today.
  - AUTHORED: too-much-nutmeg ("What Happens If You Eat Too Much Nutmeg?") - QA PASS at MAX,
    59.02 s, 13 shots, 8 dated sources, READY unused. NOT rendered or uploaded.
    Queue now holds 1 READY unused topic (too-much-nutmeg); a second authoring pass is needed to reach 2.
  - NETWORK OUTAGE from ~18:50 PKT: mcp.zapier.com / googleapis / github DNS all failed; report
    email and ALERT email could not be sent (saved in state/outbox/), git push failed after retry
    (commit kept locally). Alert text saved to state/outbox/ALERT_2026-12-20.md.
  - FACEBOOK: paused (channel.yaml facebook.enabled=false) - no calls, no cross-posts, no Question of the Week.

TODAY'S WORK (from journal)
  2026-12-20 | CLOUD-CATCHUP | no state/cloud_report_*.md present for 2026-12-20; nothing emailed or moved. | - | - | - | NONE
  2026-12-20 | PENDING | state/uploads.yaml pending_upload_local entries = 0 (50 uploads ledgered, none pending); nothing to upload. | state/uploads.yaml | - | - | NONE
  2026-12-20 | QUOTA | uploads today (PKT) = 0 at quota check (latest uploaded_at 2026-12-19T11:19:30Z = 16:19 PKT 12-19); quota = 3/day, so a local fallback render was due. | - | - | - | FALLBACK DUE
  2026-12-20 | FALLBACK | too-much-licorice rendered locally at MAX on GPU (QS='&res=2&aa=8&shadow=4096', FPS=24, no SOFTWARE_GL): 1425 frames, 59.375 s, 1080x1920, 24 fps, QA PASS. Speed trimmed 1.07 -> 1.15 to fit the 60 s build gate (re-ran voice/words/cues/mix); captions NORMALLY / THE HEART'S keyword fixes; S13 HOW MUCH TODAY? pill keyed to spoken word; 119-frame MAX sheet re-QA PASS. Episode built at episodes/2026-12-20-too-much-licorice (video.mp4, metadata.json, captions.srt 13 blocks, qa.md PASS, thumbnail.png). | episodes/2026-12-20-too-much-licorice/video.mp4 | - | - | COMPLETE
  2026-12-20 | UPLOAD | official scripts/upload_video.py failed RefreshError invalid_grant; uploaded via Zapier YouTube (youtube_upload_video) from temp GitHub release tmp-licorice-20261220: Wr0helbcSXo, private + publishAt 2026-12-20T13:00:00Z (18:00 PKT), category 27, madeForKids false, thumbnail set, uploadStatus processed, duration PT1M hd. Temp release deleted after upload. | episodes/2026-12-20-too-much-licorice/video.mp4 | Wr0helbcSXo | private + publishAt 2026-12-20T13:00:00Z | COMPLETE
  2026-12-20 | AUTHOR | too-much-nutmeg authored + QA'd at MAX (facts/too-much-nutmeg.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): 13 lines, 59.02 s, 13 shots, am_michael x1.30, 8 dated sources (Duarte 2019 PMID 31962059, Johnson-Arbor 2021 PMID 33191804, Imtiaz 2024 PMID 39850188, Ichibayashi 2024 PMID 39559662, Casale 2023 PMID 37915877, Flam 2015 PMID 26294051, Usui 2023 PMID 37453146, LactMed 2026 PMID 30000898). Fixed during QA: speed 1.18 -> 1.27 -> 1.30 for the 60 s gate; reworded hook/payoff 'a spoonful' -> 'a few spoonfuls' to match the documented 18-28 g case; removed clipped AMPHETAMINE-LIKE and off-frame DRY MOUTH pointer labels; S12 SYMPTOMS CLEAR label fitted and anchored to visible heart; case cards at 0.985 opacity; tick -> tock cue. 118-frame MAX sheet PASS. NOT rendered or uploaded. Queue now holds 1 READY unused topic (too-much-nutmeg). | facts/too-much-nutmeg.* | - | - | READY
  2026-12-20 | CLOUD | gh run list at ~16:30 PKT: last cloud run 50518978152 success 2026-12-19T17:43:35Z (produced_today=2/2 covered=True on 12-19); no cloud run recorded on 2026-12-20 yet and no cloud report; today's local fallback (too-much-licorice) covers production. Official OAuth still invalid_grant; Zapier YouTube reads/uploads worked earlier today. Later checks blocked by network outage. | - | - | - | COVERED-LOCAL
  2026-12-20 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED

UPLOAD / PUBLISH PIPELINE
  - TODAY 18:00 PKT (13:00Z): "What Happens If You Eat Too Much Black Licorice?" (Wr0helbcSXo) -
    uploaded today 16:50 PKT, private + publishAt 2026-12-20T13:00:00Z (18:00 PKT); due public now.
  - TODAY 21:00 PKT (16:00Z): FREE - no upload scheduled for this slot.
  - UPCOMING SCHEDULED (all private + publishAt, manual off-slot 01:00 PKT):
      * mouth-open Bkvhobxqvpg - 2026-12-20T20:00:00Z = 21 Dec 01:00 PKT
      * swallow-air n7De9yqqaVw - 2026-12-21T20:00:00Z = 22 Dec 01:00 PKT
      * meals pKl5Q1qxWDk - 2026-12-22T20:00:00Z = 23 Dec 01:00 PKT
      * yawn sLAPTeUx3hQ - 2026-12-23T20:00:00Z = 24 Dec 01:00 PKT
      * breath-sleep UtcrQJDER9M - 2026-12-24T20:00:00Z = 25 Dec 01:00 PKT
  - PENDING UPLOAD: none (0 pending).

RECENT VIDEOS (2026-12-19 Zapier snapshot; live refresh blocked by network outage)
  - "What Happens If You Swallow A Pill Without Water?" (FiSH7GogbZs) - PUBLIC - 502 views, 8 likes, 0 comments
  - "What Happens If You Eat Too Much Salt?" (TDz8Ym0PfKc) - scheduled public 19 Dec 2026 21:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Raw Chicken? 🍗" (RhUjdW5xSIQ) - PUBLIC - 1025 views, 15 likes, 0 comments
  - "What Happens If You Hold Your Breath While Sleeping? 😶" (UtcrQJDER9M) - scheduled public 25 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Yawn Too Much? 🥱" (sLAPTeUx3hQ) - scheduled public 24 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Too Many Meals In One Day? 🍽️" (pKl5Q1qxWDk) - scheduled public 23 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30 / 10:30 / 13:30 UTC (12:30 / 15:30 / 18:30 PKT) film the next READY topic and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT). Queue now holds 1 READY
    unused topic (too-much-nutmeg, 59.02 s, QA PASS); a second authoring pass is needed to reach 2
    so the next cloud run does not fail NO READY TOPIC.
  - Local fallback produced too-much-licorice today (publishes 18:00 PKT); the 21:00 PKT slot is free.
  - When the network returns: refresh state/live_stats.json via Zapier YouTube (confirm licorice is
    public and views), send the queued report email + ALERT email from state/outbox/, push the
    pending local commit to master, and check whether the 13:30 UTC cloud run executed.
  - Re-auth the official YouTube OAuth on the PC (token.json refresh still invalid_grant).
  - Facebook stays paused (channel.yaml facebook.enabled=false); no Facebook calls.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 32/1,000 (3%)
  Lifetime views: 32264
  Current pace: 0.8 subs/day, 838 views/day (over last 37 days)
  Projected 1,000-subs date at this pace: 21 Jun 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-20T18:56:58.290022+05:00
