BODYQUEST 3D - DAILY REPORT - 2026-12-19
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 32 | Total views: 32,264 | Videos: 39  (live values via Zapier YouTube API 2026-12-19 18:45 PKT; official OAuth invalid_grant, so report.py fell back to refreshed state/live_stats.json)

CLOUD / STATUS
  - Cloud produced 0 videos today: today's scheduled run 50492777610 failed 13:24Z (18:24 PKT) in 12s rc=1
    NO READY TOPIC (produced_today=0/2; the READY-unused queue was 0 when it ran). No cloud report was written
    for 12-19. Cloud's 12-18 run (50311769716) had produced too-much-salt, recovered and uploaded today.
  - UPLOADS TODAY (PKT) = 2, so the quota was already met and no local fallback render was produced:
      * pill-no-water (FiSH7GogbZs) uploaded 11:16:18Z, private + publishAt 2026-12-19T13:00:00Z -> PUBLIC
        18:00 PKT, 502 views / 8 likes; thumbnail set; release tmp-pill-20261217 deleted.
      * too-much-salt (TDz8Ym0PfKc) uploaded 11:19:30Z from cloud artifact 50311769716, private +
        publishAt 2026-12-19T16:00:00Z -> publishes 21:00 PKT today; thumbnail set; release deleted.
    Pending uploads: 0.
  - 2026-12-18 replacement uploads reconciled (all private, 01:00 PKT off-slot): meals pKl5Q1qxWDk
    (publishes 23 Dec 01:00 PKT), yawn sLAPTeUx3hQ (24 Dec 01:00 PKT), breath-sleep UtcrQJDER9M
    (25 Dec 01:00 PKT); the 5 old public duplicates were already deleted 2026-12-18T02:58Z.
  - Official YouTube OAuth still invalid_grant; all YouTube reads/uploads done through Zapier YouTube.
  - ALERT email sent for the production gap (cloud produced 0 today) + OAuth failure.
  - FACEBOOK: paused (channel.yaml facebook.enabled=false) - no calls, no cross-posts, no Question of the Week.
  - AUTHORED: too-much-licorice ("What Happens If You Eat Too Much Black Licorice?") - QA PASS at MAX,
    62.17 s, 13 shots, 11 dated sources, READY unused. NOT rendered or uploaded.
    Queue now holds 1 READY unused topic (too-much-licorice); a second authoring pass is needed to reach 2.

TODAY'S WORK (from journal)
  2026-12-19 | CLOUD-CATCHUP | state/cloud_report_2026-12-18_2005.md found; emailed full report to mbking4141@gmail.com via Zapier outbound (subject "BodyQuest 3D CLOUD REPORT: BODYQUEST 3D - CLOUD RUN REPORT (PARTIAL - video produced, upload pending (hosted-link fallback))") and moved to state/reports_sent/. | state/reports_sent/cloud_report_2026-12-18_2005.md | sent | - | COMPLETE
  2026-12-19 | PENDING | Processed both pending_upload_local entries via Zapier YouTube (official OAuth still invalid_grant): (1) pill-no-water (episodes/2026-12-14-pill-no-water, 58.32 s) uploaded 2026-12-19T11:16:18Z as FiSH7GogbZs, private + publishAt 2026-12-19T13:00:00Z (18:00 PKT), thumbnail set, uploadStatus processed; (2) too-much-salt: cloud artifact 50311769716 (59.67 s, 1080x1920, 24 fps, QA PASS) downloaded to videos/2026-12-18-too-much-salt, contact-sheet review PASS, episode built at episodes/2026-12-19-too-much-salt, uploaded 2026-12-19T11:19:30Z as TDz8Ym0PfKc, private + publishAt 2026-12-19T16:00:00Z (21:00 PKT), thumbnail set, uploadStatus processed. Temp releases tmp-pill-20261217 and tmp-salt-20261219 deleted after uploads. Pending count now 0. | state/uploads.yaml | 2 uploaded | completed | COMPLETE
  2026-12-19 | RECONCILE | 5 manual replacement uploads from 2026-12-18 reconciled from pending-uploads.json + live Zapier YouTube API: meals pKl5Q1qxWDk (2026-12-18T02:53:22Z, publishAt 2026-12-22T20:00Z), yawn sLAPTeUx3hQ (02:54:41Z, publishAt 2026-12-23T20:00Z), breath-sleep UtcrQJDER9M (02:55:17Z, publishAt 2026-12-24T20:00Z), plus previously recorded mouth-open Bkvhobxqvpg and swallow-air n7De9yqqaVw; all private, off configured slots (01:00 PKT). Verified all 5 old public duplicates (tk0-wWvMXzo, 1-gZA2gGmbU, yTyVqWdAAdo, s-bmSZ0I3FE, g6mPkix5Ji4) deleted 2026-12-18T02:58Z (API lookup empty). | state/uploads.yaml + state/topics.yaml + ledger.jsonl | - | - | COMPLETE
  2026-12-19 | QUOTA | uploads today (PKT) = 2 (pill-no-water FiSH7GogbZs 11:16:18Z + too-much-salt TDz8Ym0PfKc 11:19:30Z), so count >= 1: NO local fallback render produced. | - | - | - | OK (no fallback due)
  2026-12-19 | AUTHOR | too-much-licorice authored + QA'd at MAX (facts/too-much-licorice.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): 13 lines, 62.17 s, 13 shots, am_michael x1.07, 11 dated sources (Omar 2012 PMID 23185686, Sabbadin 2019 PMID 31379750, Nazari 2017 PMID 28833680, Penninkilampi 2017 PMID 28660884, Hautaniemi 2017 PMID 28887501, Smedegaard 2019 PMID 31829973, Han & Park 2023 PMID 36974404, Kwon 2020 PMID 32791684, Je 2025 PMID 39807221, Benge 2020 PMID 33391895, Erkuş 2016 PMID 27138313). Script trimmed 75.3 -> 62.2 s before render. Fixed during QA: S02 acid label dot moved onto the front twist, S11 '30+ SHOCKS' pill and S12 'K+ 3.9 / QTc 500 ms' pill moved to y=1318 clear of captions, S13 'HOW MUCH TODAY?' pill synced to the spoken 'how much'; 124-frame MAX sheet PASS (capture.mjs sheet mode stalled once, so the sheet was assembled from frames-mode MAX captures 0.25-61.75 s every 0.5 s with the edited shots re-rendered after fixes). NOT rendered or uploaded. Queue now holds 1 READY unused topic (too-much-licorice); a second authoring pass is needed to reach 2. | facts/too-much-licorice.* | - | - | READY
  2026-12-19 | CLOUD | gh run list: today's scheduled daily run 50492777610 failed 2026-12-19T13:24:44Z in 12s rc=1 NO READY TOPIC (produced_today=0/2; queue was 0 READY unused when it ran); no state/cloud_report_*.md for 2026-12-19. Official OAuth still invalid_grant; Zapier YouTube reads/uploads work. After today's authoring queue holds 1 READY unused (too-much-licorice). | - | - | - | FLAGGED-ALERT
  2026-12-19 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-19 | ALERT | BodyQuest 3D ALERT emailed: production gap - today's cloud run 50492777610 failed 13:24Z rc=1 NO READY TOPIC (produced_today=0/2) and no local fallback render because quota was already met by 2 uploads today (pill-no-water published 18:00 PKT, too-much-salt scheduled 21:00 PKT, both via Zapier with thumbnails); official OAuth still invalid_grant; queue fixed by authoring too-much-licorice (1 READY unused - second authoring pass needed for 2). | - | - | - | SENT
  2026-12-19 | REPORT | report.py daily generated from refreshed state/live_stats.json (Zapier YouTube API 2026-12-19 18:45 PKT: 32 subs / 32,264 views / 39 videos; pill-no-water public 2026-12-19T13:00:25Z with 502 views; salt private scheduled 16:00Z); channel/cloud/pipeline/next-actions blocks patched. Full report emailed to mbking4141@gmail.com (subject "BodyQuest 3D - Daily Report 2026-12-19"). Not Friday and not the 1st, so no weekly/monthly report. | state/report_daily.md | - | - | COMPLETE

UPLOAD / PUBLISH PIPELINE
  - TODAY PUBLIC: "What Happens If You Swallow A Pill Without Water?" (FiSH7GogbZs) - public 18:00 PKT
    (2026-12-19T13:00:25Z), 502 views / 8 likes.
  - TODAY 21:00 PKT: "What Happens If You Eat Too Much Salt?" (TDz8Ym0PfKc) - private + publishAt
    2026-12-19T16:00:00Z (21:00 PKT).
  - UPCOMING SCHEDULED (all private + publishAt, manual off-slot 01:00 PKT):
      * coin Wi8YWptNlHs - 2026-12-19T20:00:00Z = 20 Dec 01:00 PKT
      * mouth-open Bkvhobxqvpg - 2026-12-20T20:00:00Z = 21 Dec 01:00 PKT
      * swallow-air n7De9yqqaVw - 2026-12-21T20:00:00Z = 22 Dec 01:00 PKT
      * meals pKl5Q1qxWDk - 2026-12-22T20:00:00Z = 23 Dec 01:00 PKT
      * yawn sLAPTeUx3hQ - 2026-12-23T20:00:00Z = 24 Dec 01:00 PKT
      * breath-sleep UtcrQJDER9M - 2026-12-24T20:00:00Z = 25 Dec 01:00 PKT
  - PENDING UPLOAD: none (0 pending).

RECENT VIDEOS (live from YouTube)
  - "What Happens If You Swallow A Pill Without Water?" (FiSH7GogbZs) - PUBLIC - 502 views, 8 likes, 0 comments
  - "What Happens If You Eat Too Much Salt?" (TDz8Ym0PfKc) - scheduled public 19 Dec 2026 21:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Raw Chicken? 🍗" (RhUjdW5xSIQ) - PUBLIC - 1025 views, 15 likes, 0 comments
  - "What Happens If You Hold Your Breath While Sleeping? 😶" (UtcrQJDER9M) - scheduled public 25 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Yawn Too Much? 🥱" (sLAPTeUx3hQ) - scheduled public 24 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Too Many Meals In One Day? 🍽️" (pKl5Q1qxWDk) - scheduled public 23 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30 / 10:30 / 13:30 UTC (12:30 / 15:30 / 18:30 PKT) film the next READY topic and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT). Queue now holds 1 READY
    unused topic (too-much-licorice, 62.17 s, QA PASS); a second authoring pass is needed to reach 2
    so the next cloud run does not fail NO READY TOPIC like today's 50492777610 run.
  - The local 16:00 PKT run is fallback production only (cloud produced nothing today, but quota was
    already met by 2 uploads, so no fallback render was due) + authoring + reports.
  - Re-auth the official YouTube OAuth on the PC (token.json refresh still invalid_grant, Testing-mode
    refresh token expired); Zapier YouTube remains the working upload/read path.
  - Facebook stays paused (channel.yaml facebook.enabled=false); no Facebook calls.
  - Watch the 21:00 PKT publish of too-much-salt and the next cloud run that should pick up too-much-licorice.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 32/1,000 (3%)
  Lifetime views: 32264
  Current pace: 0.8 subs/day, 861 views/day (over last 36 days)
  Projected 1,000-subs date at this pace: 17 May 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-19T18:55:27.602160+05:00
