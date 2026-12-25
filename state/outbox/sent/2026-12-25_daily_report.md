Subject: BodyQuest 3D - Daily Report 2026-12-25
To: mbking4141@gmail.com (from BodyQuest 3D Autopilot)
Sent: 2026-12-25 ~17:30 PKT via Zapier Email by Zapier outbound (execute_zapier_write_action email_by_zapier_send_outbound_email)

BODYQUEST 3D - DAILY REPORT - 2026-12-25
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 36 | Total views: 39151 | Videos: 48

STATUS TODAY (Friday 2026-12-25, run ~17:20 PKT)
  - Cloud runs today: no GitHub Actions 'daily' run recorded for 2026-12-25 as of ~17:10 PKT
    (remaining 13:30 UTC / 18:30 PKT schedule may still fire). Earlier scheduled runs all FAILED:
    51609616025 12-24T14:57Z (13s), 51362743636 12-23T14:59Z, 51091367235 12-22T15:08Z,
    50852325960 12-21T16:59Z - rc=2 NO READY TOPIC caused by runner/daily.py parser/quota bugs
    (topics.yaml block indentation, ready/used fields, uploads_per_day path). Fixed in
    runner/daily.py; committed + pushed 2026-12-25 (6450568..10f1422) so the next cloud run can
    pick READY topics. Cloud produced 0 videos today.
  - Local fallback: uploads today (PKT) = 0 vs quota 3/day, but READY unused queue = 0 at quota
    check after reconciling 12-24's button-battery (today's authoring topic two-magnets was still
    mid-QA). No local MAX render produced.
  - >>> PRODUCTION GAP: cloud 0 + local 0 today -> ALERT email sent immediately. <<<
  - Reconciled 5 unledgered uploads found live via official API (uploads.yaml 52 -> 57,
    ledger +6 rows incl. authored two-magnets):
      * QaGvg6eGPik button-battery - 12-24 local MAX fallback (1219 frames, 50.8 s, QA PASS),
        uploaded 12-24T11:30:15Z via official scripts/upload_video.py, publishAt 12-24T13:00Z,
        now PUBLIC, 369 views / 9 likes.
      * _63Dyg0Hhsw sneeze - manual session, PUBLIC 12-23T20:00:12Z, 130 views (same title as
        older live OgKfUT0gGH0 - flagged).
      * 3MejMRUbgEs lights-sleep - manual session, PUBLIC 12-24T20:00:14Z, 423 views.
      * 5B42hZ-JUUE garlic - manual session, private + publishAt 12-26T20:00Z (off-slot flagged).
      * GFVM_ZLtvy0 beetroot - manual session, private + publishAt 12-25T20:00Z (off-slot flagged).
  - Authoring: two-magnets "What Happens If You Swallow Two Magnets?" QA PASS at MAX
    (facts/two-magnets.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg; 47.32 s, 13 lines,
    13 shots, 8 dated PMID sources). NOT rendered or uploaded. READY unused queue = 1
    (two-magnets, score 87) - below the target of 2; one more topic due next run.
  - OAuth: official YouTube Data API token refreshed 2026-12-24 16:02 PKT; live stats reads and
    scripts/upload_video.py work again (still flag token history/refresh risk).
  - Pending uploads: 0. Cloud report catches: none. Weekly report due today (Friday) - sent
    separately; monthly not due (not the 1st).
  - Git: runner fix + facts/two-magnets.* + episodes/2026-12-24-button-battery + reconciled
    state/ledger/journal/reports committed and pushed to origin master.
  - Facebook: PAUSED (channel.yaml facebook.enabled=false) - no Facebook calls of any kind.

TODAY'S WORK (from journal)
  2026-12-25 | CLOUD-CATCHUP | no state/cloud_report_*.md present for 2026-12-25; nothing emailed or moved. | - | - | - | NONE
  2026-12-25 | PENDING | state/uploads.yaml pending_upload_local entries = 0 (57 uploads ledgered after reconciliation; none pending); nothing to upload. | state/uploads.yaml | - | - | NONE
  2026-12-25 | QUOTA | uploads today (PKT) = 0 at quota check (16:05 PKT; latest uploads 2026-12-24 local fallback button-battery 11:30:15Z and manual-session uploads 12-23/24, counted on their own days; manual lights-sleep published 2026-12-25T01:00 PKT but uploaded 2026-12-24); quota = 3/day -> local fallback due if a READY unused topic exists. | - | - | - | 0/3
  2026-12-25 | FALLBACK | skipped: READY unused queue = 0 after reconciliation (button-battery was 12-24's rendered topic; today's authoring topic two-magnets was still mid-QA at quota check) - no local MAX render produced. Production only if a READY unused topic exists; do NOT render two-magnets before QA PASS. | - | - | - | SKIPPED-NO-READY
  2026-12-25 | CLOUD | gh run list at ~17:10 PKT: latest scheduled daily runs 51609616025 failure 2026-12-24T14:57:32Z (13s), 51362743636 failure 12-23T14:59:41Z, 51091367235 failure 12-22T15:08:15Z, 50852325960 failure 12-21T16:59:01Z - rc=2 NO READY TOPIC from runner/daily.py parser/quota bugs (topics.yaml block indentation, ready/used fields, uploads_per_day path); fixed in runner/daily.py and committed+pushed this run. No cloud run recorded on 2026-12-25 yet (remaining 13:30 UTC run possible). Cloud produced 0 today -> production gap. | runner/daily.py | - | - | GAP
  2026-12-25 | AUTHOR | two-magnets authored + QA'd at MAX (facts/two-magnets.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): "What Happens If You Swallow Two Magnets?", 13 lines, 47.32 s, 13 shots, am_michael x1.38, 8 dated sources (Alansari 2024 PMID 38403623, Kelaidi 2025 PMID 40943994, Lai 2025 PMID 41239316, Han 2020 PMID 31937446, Seguier-Lipszyc 2022 PMID 35841278, Altokhais 2021 PMID 34422734, Chen 2025 PMID 39761080, Nezhentsev 2026 PMID 42580657). Fixed during QA: S08 count-up number/CHILDREN overlap; S02 LOOSE MAGNETS / MAGNETIC TILES pills clipped at frame edges and toy box cut at right edge (labels pulled to x 790 / 285, camera re-centred); S13 MAGNET TILES toy box cut by right edge (moved left). MAX QA sheet (95 frames, 0.5 s step) + full-size re-checks + check OK; RESULT: PASS. NOT rendered or uploaded. Queue now holds 1 READY unused topic (two-magnets, score 87) - below 2 target; author one more next run. | facts/two-magnets.* | - | - | READY
  2026-12-25 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-25 | STATS | live_stats.json refreshed via official YouTube Data API (OAuth token refreshed 2026-12-24 16:02 PKT, reads OK) at 2026-12-25T12:17:47Z: 36 subs / 39,151 views / 48 videos (was 34/35,745/43 on 12-21). Recent: lights-sleep 3MejMRUbgEs PUBLIC 423 views, button-battery QaGvg6eGPik PUBLIC 369 views/9 likes, sneeze _63Dyg0Hhsw PUBLIC 130 views, garlic 5B42hZ-JUUE scheduled private 2026-12-26T20:00Z, beetroot GFVM_ZLtvy0 scheduled private 2026-12-25T20:00Z. stats_history row 2026-12-25 added. | state/live_stats.json + state/stats_history.jsonl | - | - | OK
  2026-12-25 | ALERT | BodyQuest 3D ALERT: production gap 2026-12-25 - cloud produced 0 (no cloud run recorded today; 12-21..12-24 scheduled runs failed rc=2 NO READY TOPIC on runner parser/quota bug, fixed locally and pushed) and local fallback skipped at quota check because READY unused queue = 0 after reconciling 12-24 button-battery; today's authoring two-magnets now READY unused (queue 1, below target 2); 5 unledgered uploads reconciled; OAuth restored 12-24; remaining 13:30 UTC cloud run may still fire on the fixed runner. | - | - | - | GAP

UPLOAD / PUBLISH PIPELINE (reconciled; pending_upload_local = 0)
  - "What Happens If You Swallow A Button Battery?" (QaGvg6eGPik) | "private + publishAt 2026-12-24T13:00:00Z (18:00 PKT); now PUBLIC"
  - "Why Does Beetroot Turn Your Pee Red?" (GFVM_ZLtvy0) | "private + publishAt 2026-12-25T20:00:00Z (01:00 PKT Dec 26)"
  - "Why Does Garlic Breath Last So Long?" (5B42hZ-JUUE) | "private + publishAt 2026-12-26T20:00:00Z (01:00 PKT Dec 27)"

RECENT VIDEOS (live from YouTube)
  - "What Happens If You Sleep With The Lights On?" (3MejMRUbgEs) - PUBLIC - 423 views, 2 likes, 0 comments
  - "What Happens If You Swallow A Button Battery?" (QaGvg6eGPik) - PUBLIC - 369 views, 9 likes, 0 comments
  - "What Happens If You Hold In A Sneeze?" (_63Dyg0Hhsw) - PUBLIC - 130 views, 2 likes, 0 comments
  - "Why Does Garlic Breath Last So Long?" (5B42hZ-JUUE) - scheduled public 27 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "Why Does Beetroot Turn Your Pee Red?" (GFVM_ZLtvy0) - scheduled public 26 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Hold Your Breath While Sleeping? 😶" (UtcrQJDER9M) - PUBLIC - 1084 views, 13 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30/10:30/13:30 UTC film the next READY topic (facts json + QA'd shots.js) and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT).
  - The local 16:00 PKT run is fallback production only (cloud produced nothing) + authoring + reports.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 36/1,000 (4%)
  Lifetime views: 39151
  Current pace: 0.8 subs/day, 902 views/day (over last 42 days)
  Projected 1,000-subs date at this pace: 12 Jun 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-25T17:18:59.961363+05:00
