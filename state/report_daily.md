BODYQUEST 3D - DAILY REPORT - 2026-12-17
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 29 | Total views: 31050 | Videos: 38  (live values pulled via Zapier YouTube API 2026-12-17 18:01 PKT; official OAuth invalid_grant, so report.py fell back to refreshed state/live_stats.json)

CLOUD / STATUS
  - Cloud produced 0 videos today and none since 2026-12-11 (pill-no-water). Scheduled cloud runs 12-12..12-16 all failed
    rc=2 NO READY TOPIC; no cloud run fired on 12-17. Ready-unused queue was 0 before today's salt authoring.
  - PENDING UPLOAD BLOCKED: pill-no-water (local MAX episode ready since 12-14) could not upload - the Zapier YouTube
    ~5-uploads/rolling-24h cap was exhausted by the 5 manual uploads at 02:42-03:35Z. Retry after 2026-12-18T02:45Z;
    re-hosted on GitHub release tmp-pill-20261217 (video.mp4 + thumbnail.png).
  - 5 old public duplicate uploads (mouth-open, swallow-air, meals, yawn, breath-sleep) kept live until all 5 manual
    replacements have upload IDs (bq-meals, bq-yawn, bq-breath-sleep still pending).
  - ALERT email sent for the upload block + multi-day cloud gap.
  - FACEBOOK: paused (channel.yaml facebook.enabled=false) - no calls, no cross-posts, no Question of the Week.
  - AUTHORED: too-much-salt (What Happens If You Eat Too Much Salt?) - QA PASS at MAX, 59.67 s, 13 shots, READY unused.
    NOT rendered or uploaded. Queue now holds 1 READY unused topic (need a second authoring pass to reach 2).

TODAY'S WORK (from journal)
  2026-12-17 | CLOUD-CATCHUP | no state/cloud_report_*.md for 2026-12-17; nothing emailed or moved. Last cloud report sent 2026-12-11; cloud runs 12-12..12-16 failed NO READY TOPIC so no new report was written. | - | - | - | NONE
  2026-12-17 | PENDING | pill-no-water (episodes/2026-12-14-pill-no-water, 58.32 s, 1080x1920, 24 fps, QA PASS) still PENDING_UPLOAD. Re-hosted on GitHub release tmp-pill-20261217 (video.mp4 + thumbnail.png live, verified 302->200, 33,802,609 bytes). 5 Zapier YouTubeV4CLIAPI upload_video attempts on 2026-12-17 all returned "This action has been throttled without retry." The 5 manual uploads at 02:42-03:35Z exhausted the ~5-per-rolling-24h Zapier YouTube upload cap; retry after 2026-12-18T02:45Z. Do not delete release tmp-pill-20261217 until upload succeeds; old unused tmp-pill-20261214 can be cleaned later. | state/uploads.yaml | PENDING_UPLOAD | pending_upload_local | BLOCKED-ALERT
  2026-12-17 | RECONCILE | 11 unledgered manual uploads found live via the Zapier YouTube API and written into state/uploads.yaml/topics.yaml/ledger.jsonl: today's 5 private scheduled uploads (tattoo TqLeqywDCOM 02:42:55Z pub 2026-12-17T20:00Z; raw-chicken RhUjdW5xSIQ 02:43:38Z pub 12-18T20:00Z; coin Wi8YWptNlHs 02:43:45Z pub 12-19T20:00Z; mouth-open Bkvhobxqvpg 02:43:53Z pub 12-20T20:00Z; swallow-air n7De9yqqaVw 03:35:23Z pub 12-21T20:00Z) + energy-drink public Fq9glpRKOaA 12-16T06:00Z (486 views) + 5 old public uploads (mouth-open tk0-wWvMXzo, swallow-air 1-gZA2gGmbU, meals yTyVqWdAAdo, yawn s-bmSZ0I3FE, breath-sleep g6mPkix5Ji4) kept live until all 5 replacements have IDs (bq-meals/bq-yawn/bq-breath-sleep still have no upload IDs). Manual publishAt 20:00Z = 01:00 PKT, off the configured 15/18/21 PKT slots - flagged. | state/uploads.yaml + state/topics.yaml + ledger.jsonl | - | - | COMPLETE
  2026-12-17 | QUOTA | uploads today (PKT) = 5 (the five manual private uploads 02:42-03:35Z = 07:42-08:35 PKT), so count >= 1: NO local fallback render was produced. Those same 5 uploads exhausted the Zapier YouTube ~5-per-rolling-24h cap and blocked the pending pill-no-water upload until ~2026-12-18T02:42Z. | - | - | - | OK (no fallback due)
  2026-12-17 | AUTHOR | too-much-salt authored + QA'd at MAX (facts/too-much-salt.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): 13 lines, 59.67 s, 13 shots, am_michael x1.07, 8 dated sources (Sacks 2001 NEJM PMID 11136953, He 2013 BMJ PMID 23558162, Strazzullo 2009 BMJ PMID 19934192, Sonani 2023 StatPearls PMID 28722989, Shrimanker 2023 StatPearls PMID 31082167, Merck Manual Jul 2025, Yun 2023 Korean J Intern Med PMID 36578134, WHO Sodium reduction fact sheet accessed 2026-12-17). Fixed during QA: S05 undefined sodiumG crash, blown-out white brain ball (emissive lowered + gyri grooves + glass head outline + camera pulled back), hook shaker/plate out of the narrow portrait frame (rebuilt foreground kitchen island), S12 hero cut in half and card covering shaker (tabletop reframed, card moved to top), S06 pill over hair, S11 symptom rows now reveal on their spoken words. 119-frame MAX sheet PASS. NOT rendered or uploaded. Queue now holds 1 READY unused topic (need a second authoring pass to reach 2 before the next cloud run). | facts/too-much-salt.* | - | - | READY
  2026-12-17 | CLOUD | gh run list: no cloud run on 2026-12-17; cloud runs 12-12..12-16 all failed rc=2 NO READY TOPIC (last 49868101942); cloud produced 0 today and last produced 2026-12-11 (pill-no-water). Official OAuth still invalid_grant; Zapier YouTube reads work. Queue was 0 READY unused before today's salt authoring. | - | - | - | FLAGGED-ALERT
  2026-12-17 | REPORT | report.py daily generated; channel block patched with live Zapier YouTube values (29 subs / 31,050 views / 38 videos); state/live_stats.json refreshed from 2026-12-03 stale snapshot and stats_history appended. Full report emailed. Not Friday and not the 1st, so no weekly/monthly report. | state/report_daily.md | - | - | COMPLETE
  2026-12-17 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-17 | ALERT | BodyQuest 3D ALERT emailed: pill-no-water upload blocked by the Zapier YouTube ~5-per-24h cap (5 attempts throttled, retry after 2026-12-18T02:45Z, release tmp-pill-20261217 kept live); cloud produced 0 today and since 2026-12-11 (12-12..12-16 runs failed NO READY TOPIC); official OAuth still invalid_grant; 11 unledgered manual uploads reconciled (5 today private scheduled off-slot at 20:00Z = 01:00 PKT); 5 old public duplicates kept live until meals/yawn/breath-sleep replacements are uploaded. Fix plan: second authoring pass to raise READY queue to 2, retry pill-no-water after cap clears, re-auth OAuth. | - | - | - | SENT

UPLOAD / PUBLISH PIPELINE
  - PENDING UPLOAD (BLOCKED): "What Happens If You Swallow A Pill Without Water?" (PENDING_UPLOAD) | local MAX episode episodes/2026-12-14-pill-no-water (58.32 s, QA PASS) | re-hosted on GitHub release tmp-pill-20261217 | Zapier YouTube upload cap hit; retry after 2026-12-18T02:45Z
  - "What Happens If You Get A Tattoo?" (TqLeqywDCOM) | "private + publishAt 2026-12-17T20:00:00Z (01:00 PKT Dec 18; manual session, off configured slots)"
  - "What Happens If You Eat Raw Chicken?" (RhUjdW5xSIQ) | "private + publishAt 2026-12-18T20:00:00Z (01:00 PKT Dec 19; manual session, off configured slots)"
  - "What Happens If You Swallow A Coin?" (Wi8YWptNlHs) | "private + publishAt 2026-12-19T20:00:00Z (01:00 PKT Dec 20; manual session, off configured slots)"
  - "What Happens If You Sleep With Your Mouth Open?" (Bkvhobxqvpg) | "private + publishAt 2026-12-20T20:00:00Z (01:00 PKT Dec 21; manual session, off configured slots)"
  - "What Happens If You Swallow Too Much Air?" (n7De9yqqaVw) | "private + publishAt 2026-12-21T20:00:00Z (01:00 PKT Dec 22; manual session, off configured slots)"
  - Published 12-16: "What Happens If You Drink An Energy Drink?" (Fq9glpRKOaA) public 2026-12-16T06:00:00Z, 486 views, 8 likes.

RECENT VIDEOS (live from YouTube)
  - "What Happens If You Swallow Too Much Air? 💨" (n7De9yqqaVw) - scheduled public 22 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Sleep With Your Mouth Open? 😴" (Bkvhobxqvpg) - scheduled public 21 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Swallow A Coin? 🪙" (Wi8YWptNlHs) - scheduled public 20 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Raw Chicken? 🍗" (RhUjdW5xSIQ) - scheduled public 19 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Get A Tattoo? 🖋️" (TqLeqywDCOM) - scheduled public 18 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Drink An Energy Drink? ⚡" (Fq9glpRKOaA) - PUBLIC - 486 views, 8 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30/10:30/13:30 UTC film the next READY topic (facts json + QA'd shots.js) and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT). Queue currently holds
    1 READY unused topic (too-much-salt) - a second authoring pass is needed to reach 2.
  - The local 16:00 PKT run is fallback production only (cloud produced nothing) + authoring + reports.
  - Retry the pending pill-no-water upload after the Zapier YouTube cap clears (~2026-12-18T02:45Z);
    re-auth the official YouTube OAuth (token.json still invalid_grant).

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 29/1,000 (3%)
  Lifetime views: 31050
  Current pace: 0.7 subs/day, 876 views/day (over last 34 days)
  Projected 1,000-subs date at this pace: 30 Jul 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-17T18:02:05.118774+05:00
