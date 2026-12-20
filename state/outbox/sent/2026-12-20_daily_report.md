To: (report_email from state/private.yaml - redacted in git)
From name: BodyQuest 3D Autopilot
Subject: BodyQuest 3D - Daily Report 2026-12-20
Sent: 2026-12-20T19:17+05:00 via Zapier outbound (email_by_zapier_send_outbound_email)
Status: SENT
------------------------------------------------------------

BODYQUEST 3D - DAILY REPORT - 2026-12-20
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 33 | Total views: 34,704 | Videos: 42  (live via Zapier YouTube 2026-12-20 19:16 PKT;
  official OAuth token still invalid_grant so report.py used refreshed state/live_stats.json)

CLOUD / STATUS
  - Cloud produced 0 videos today: its 13:30 UTC (18:30 PKT) run 50632015048 started 13:35:22Z from
    stale master c5295df, where too-much-licorice was still marked READY unused - it was rendering a
    DUPLICATE of the licorice already uploaded locally. Cancelled at 19:15 PKT (conclusion: cancelled)
    before it could upload. No state/cloud_report_*.md was written for 12-20. Last successful cloud
    run: 50518978152 on 2026-12-19T17:43:35Z (produced_today=2/2).
  - LOCAL FALLBACK covered today (quota check at 16:00 PKT: 0 uploads today): too-much-licorice
    rendered at MAX on GPU (59.375 s, 1080x1920, 24 fps, QA PASS) and uploaded via Zapier YouTube.
  - UPLOADS TODAY (PKT) = 1 after the fallback upload:
      * too-much-licorice (Wr0helbcSXo) uploaded 2026-12-20T11:50:21Z (16:50 PKT), private +
        publishAt 2026-12-20T13:00:00Z (18:00 PKT) -> PUBLIC since 13:00:03Z; 13 views, 2 likes,
        0 comments at 19:16 PKT; thumbnail set; duration PT1M.
    Pending uploads: 0. Official YouTube OAuth still invalid_grant (upload_video.py RefreshError);
    Zapier YouTube was the working upload/read path.
  - AUTHORED: too-much-nutmeg ("What Happens If You Eat Too Much Nutmeg?") - QA PASS at MAX,
    59.02 s, 13 shots, 8 dated sources, READY unused. NOT rendered or uploaded.
    Queue now holds 1 READY unused topic (too-much-nutmeg, score 89); a second authoring pass is
    needed to bring the queue back to 2.
  - NETWORK OUTAGE ~18:50-19:10 PKT (DNS failed for mcp.zapier.com / googleapis / github): report
    email (2 attempts) and git push (2 attempts) failed and were saved/kept; after recovery both
    succeeded (report + ALERT emailed via Zapier outbound; master pushed c5295df..205404b plus a
    follow-up state commit).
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
  2026-12-20 | REPORT | report.py daily generated state/report_daily.md; channel block shows the 2026-12-19 18:45 PKT Zapier snapshot (32 subs / 32,264 views / 39 videos) because live refresh failed during the network/DNS outage; cloud/status, pipeline and next-actions blocks patched. Email to mbking4141@gmail.com (subject "BodyQuest 3D - Daily Report 2026-12-20") attempted via Zapier outbound, failed (ENOTFOUND mcp.zapier.com), retried once, failed again; full email saved to state/outbox/2026-12-20_daily_report.md for sending when the network returns. Not Friday and not the 1st, so no weekly/monthly report. | state/report_daily.md + state/outbox/2026-12-20_daily_report.md | - | NOT SENT (network) | SAVED-OUTBOX
  2026-12-20 | ALERT | BodyQuest 3D ALERT: network/DNS outage from ~18:50 PKT blocked the daily report email, live stats refresh and git push; cloud 13:30Z run unverified. Production itself covered by local fallback too-much-licorice (Wr0helbcSXo, 18:00 PKT) and nutmeg authored. Alert email could not be sent (Zapier MCP unreachable, same outage); saved to state/outbox/2026-12-20_ALERT_network_outage.md. Fix plan: send both outbox emails, push pending commit, refresh live_stats, check cloud run, re-auth OAuth, author a second READY topic. | state/outbox/2026-12-20_ALERT_network_outage.md | - | NOT SENT (network) | SAVED-OUTBOX
  2026-12-20 | SYNC | state sync: state/topics.yaml (too-much-licorice used true / Wr0helbcSXo; too-much-nutmeg READY unused; last_refreshed 2026-12-20), state/uploads.yaml (licorice upload appended), state/journal.md, ledger.jsonl (licorice row), state/report_daily.md, state/outbox/2026-12-20_*.md, facts/too-much-licorice.{json,shots.js,qa.md,qa-sheet.jpg}, facts/too-much-nutmeg.{json,shots.js,claims.csv,qa.md,qa-sheet.jpg}, episodes/2026-12-20-too-much-licorice (video.mp4 gitignored) committed locally; git push failed twice (Could not resolve host github.com) during the network outage - commit kept local, retry push when network returns. | git | - | PUSH FAILED (network) | COMMITTED-LOCAL
  2026-12-20 | CLOUD-CANCEL | network/DNS restored ~19:10 PKT; gh run list showed cloud run 50632015048 (started 13:35:22Z, in_progress 40+ min) had checked out c5295df where too-much-licorice was still READY unused, so it was producing a DUPLICATE of the licorice already uploaded locally (Wr0helbcSXo). Cancelled via gh run cancel 50632015048 -> status completed, conclusion cancelled. Cloud produced 0 videos today; local fallback covered. | - | - | - | CANCELLED-DUPLICATE
  2026-12-20 | STATS | live_stats.json refreshed via Zapier YouTube raw GET at 2026-12-20T14:16:41Z: 33 subs / 34,704 views / 42 videos (was 32/32,264/39 on 12-19 snapshot). too-much-licorice Wr0helbcSXo PUBLIC since 13:00:03Z: 13 views, 2 likes, 0 comments. Coin 446, salt 97, pill 1040, raw chicken 1055, tattoo 1385. Scheduled private unchanged: mouth-open 2026-12-20T20:00Z, swallow-air 12-21T20:00Z, meals 12-22T20:00Z, yawn 12-23T20:00Z, breath-sleep 12-24T20:00Z. stats_history row 2026-12-20 added. | state/live_stats.json + state/stats_history.jsonl | - | - | OK
  2026-12-20 | REPORT-SENT | daily report regenerated with live stats and emailed via Zapier outbound to mbking4141@gmail.com (from_name BodyQuest 3D Autopilot), subject "BodyQuest 3D - Daily Report 2026-12-20"; full text also kept in state/report_daily.md. Outbox copies moved to state/outbox/sent/. | state/report_daily.md | - | SENT | COMPLETE
  2026-12-20 | ALERT-SENT | ALERT email sent via Zapier outbound, subject "BodyQuest 3D ALERT: OAuth still invalid_grant + DNS outage delayed report/push + duplicate cloud run cancelled (production covered by local fallback)": covers upload_video.py RefreshError invalid_grant (worked around with Zapier YouTube upload), network outage blocking report email + git push ~18:50-19:10 PKT (both retried successfully after recovery), cloud run 50632015048 cancelled as duplicate. | state/outbox/sent/2026-12-20_ALERT_network_outage.md | - | SENT | COMPLETE
  2026-12-20 | SYNC | after network recovery: git push origin master succeeded (c5295df..205404b); follow-up commit for live_stats.json, stats_history.jsonl, report_daily.md, journal.md, outbox/sent updates pushed. | git | - | PUSHED | COMPLETE

UPLOAD / PUBLISH PIPELINE
  - TODAY 18:00 PKT (13:00Z): "What Happens If You Eat Too Much Black Licorice?" (Wr0helbcSXo) -
    PUBLIC 13:00:03Z, 13 views / 2 likes.
  - TODAY 21:00 PKT (16:00Z): FREE - no upload scheduled for this slot.
  - UPCOMING SCHEDULED (all private + publishAt, manual off-slot 01:00 PKT):
      * mouth-open Bkvhobxqvpg - 2026-12-20T20:00:00Z = 21 Dec 01:00 PKT
      * swallow-air n7De9yqqaVw - 2026-12-21T20:00:00Z = 22 Dec 01:00 PKT
      * meals pKl5Q1qxWDk - 2026-12-22T20:00:00Z = 23 Dec 01:00 PKT
      * yawn sLAPTeUx3hQ - 2026-12-23T20:00:00Z = 24 Dec 01:00 PKT
      * breath-sleep UtcrQJDER9M - 2026-12-24T20:00:00Z = 25 Dec 01:00 PKT
  - PENDING UPLOAD: none (0 pending).

RECENT VIDEOS (live from YouTube)
  - "What Happens If You Eat Too Much Black Licorice?" (Wr0helbcSXo) - PUBLIC - 13 views, 2 likes, 0 comments
  - "What Happens If You Swallow A Coin? 🪙" (Wi8YWptNlHs) - PUBLIC - 446 views, 7 likes, 1 comments
  - "What Happens If You Eat Too Much Salt?" (TDz8Ym0PfKc) - PUBLIC - 97 views, 1 likes, 0 comments
  - "What Happens If You Swallow A Pill Without Water?" (FiSH7GogbZs) - PUBLIC - 1040 views, 13 likes, 0 comments
  - "What Happens If You Eat Raw Chicken? 🍗" (RhUjdW5xSIQ) - PUBLIC - 1055 views, 16 likes, 0 comments
  - "What Happens If You Hold Your Breath While Sleeping? 😶" (UtcrQJDER9M) - scheduled public 25 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30 / 10:30 / 13:30 UTC (12:30 / 15:30 / 18:30 PKT) film the next READY topic and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT). The next run will see
    too-much-licorice used and too-much-nutmeg (59.02 s, QA PASS) as the only READY unused topic; a
    second authoring pass is needed to get the queue back to 2.
  - Local fallback produced too-much-licorice today (now public); the 21:00 PKT slot is free.
  - Re-auth the official YouTube OAuth on the PC (token.json refresh still invalid_grant).
  - Facebook stays paused (channel.yaml facebook.enabled=false); no Facebook calls.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 33/1,000 (3%)
  Lifetime views: 34704
  Current pace: 0.8 subs/day, 904 views/day (over last 37 days)
  Projected 1,000-subs date at this pace: 07 May 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-20T19:17:07.424069+05:00
