Subject: BodyQuest 3D - Weekly Report week ending 2026-12-25
To: mbking4141@gmail.com (from BodyQuest 3D Autopilot)
Sent: 2026-12-25 ~17:30 PKT via Zapier Email by Zapier outbound (execute_zapier_write_action email_by_zapier_send_outbound_email)

BODYQUEST 3D - WEEKLY REPORT - week ending 2026-12-25
==================================================

GROWTH (7 days)
  Subscribers: 36 (+4 this week)
  Total views: 39151 (+6887 this week)
  Videos: 48

VIDEOS THIS WEEK (live stats)
  - "What Happens If You Sleep With The Lights On?" (3MejMRUbgEs) - PUBLIC - 423 views, 2 likes, 0 comments
  - "What Happens If You Swallow A Button Battery?" (QaGvg6eGPik) - PUBLIC - 369 views, 9 likes, 0 comments
  - "What Happens If You Hold In A Sneeze?" (_63Dyg0Hhsw) - PUBLIC - 130 views, 2 likes, 0 comments
  - "Why Does Garlic Breath Last So Long?" (5B42hZ-JUUE) - scheduled public 27 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "Why Does Beetroot Turn Your Pee Red?" (GFVM_ZLtvy0) - scheduled public 26 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Hold Your Breath While Sleeping? 😶" (UtcrQJDER9M) - PUBLIC - 1084 views, 13 likes, 0 comments
  - "What Happens If You Eat Too Much Nutmeg?" (JtC7tISiGBI) - PUBLIC - 228 views, 10 likes, 0 comments
  - "What Happens If You Sleep With Your Mouth Open? 😴" (Bkvhobxqvpg) - PUBLIC - 1403 views, 11 likes, 1 comments

TOP PERFORMER
  "What Happens If You Sleep With Your Mouth Open? 😴" - 1403 views, 11 likes

WEEK IN REVIEW (week ending Friday 2026-12-25)
  - Growth: +4 subscribers (32 -> 36) and +6,887 views (32,264 -> 39,151) over the week.
  - Published/uploaded this week (reconciled 2026-12-25):
      * 12-20 too-much-licorice Wr0helbcSXo (local MAX fallback) - PUBLIC
      * 12-21 too-much-nutmeg JtC7tISiGBI (local MAX fallback, Zapier upload) - PUBLIC
      * 12-23 sneeze _63Dyg0Hhsw (manual session) - PUBLIC 12-23T20:00Z, 130 views
      * 12-23 garlic 5B42hZ-JUUE (manual session) - scheduled 12-26T20:00Z (off-slot)
      * 12-23 beetroot GFVM_ZLtvy0 (manual session) - scheduled 12-25T20:00Z (off-slot)
      * 12-24 button-battery QaGvg6eGPik (local MAX fallback) - PUBLIC 12-24T13:00Z, 369 views
      * 12-24 lights-sleep 3MejMRUbgEs (manual session) - PUBLIC 12-24T20:00Z, 423 views
  - Authored for the cloud queue: button-battery (12-21, later rendered locally 12-24),
    two-magnets (12-25, QA PASS at MAX; READY unused queue 1/2).
  - Cloud production: 0 videos this week. Scheduled runs 12-21..12-24 failed rc=2 NO READY TOPIC
    on runner/daily.py parser/quota bugs; fixed and pushed 2026-12-25 (6450568..10f1422).
  - Gaps: 2026-12-25 cloud produced 0 and local fallback skipped (0 READY unused at quota check)
    -> ALERT sent. Local fallbacks covered 12-20, 12-21 and 12-24.
  - YouTube OAuth: official token refreshed 2026-12-24 16:02 PKT; live API reads and
    scripts/upload_video.py restored.
  - Facebook: PAUSED all week (channel.yaml facebook.enabled=false) - no Facebook calls.
  - Housekeeping: 5 unledgered uploads reconciled (button-battery + 4 manual-session uploads),
    uploads.yaml 52 -> 57, ledger rows added, live_stats.json + stats_history row 2026-12-25.

WORK LOG (last 7 days, from journal)
  2026-12-20 | PENDING | state/uploads.yaml pending_upload_local entries = 0 (50 uploads ledgered, none pending); nothing to upload. | state/uploads.yaml | - | - | NONE
  2026-12-20 | QUOTA | uploads today (PKT) = 0 at quota check (latest uploaded_at 2026-12-19T11:19:30Z = 16:19 PKT 12-19); quota = 3/day, so a local fallback render was due. | - | - | - | FALLBACK DUE
  2026-12-20 | FALLBACK | too-much-licorice rendered locally at MAX on GPU (QS='&res=2&aa=8&shadow=4096', FPS=24, no SOFTWARE_GL): 1425 frames, 59.375 s, 1080x1920, 24 fps, QA PASS. Speed trimmed 1.07 -
  2026-12-20 | UPLOAD | official scripts/upload_video.py failed RefreshError invalid_grant; uploaded via Zapier YouTube (youtube_upload_video) from temp GitHub release tmp-licorice-20261220: Wr0helbcSXo
  2026-12-20 | AUTHOR | too-much-nutmeg authored + QA'd at MAX (facts/too-much-nutmeg.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): 13 lines, 59.02 s, 13 shots, am_michael x1.30, 8 dated sour
  2026-12-20 | CLOUD | gh run list at ~16:30 PKT: last cloud run 50518978152 success 2026-12-19T17:43:35Z (produced_today=2/2 covered=True on 12-19); no cloud run recorded on 2026-12-20 yet and no cloud
  2026-12-20 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-20 | REPORT | report.py daily generated state/report_daily.md; channel block shows the 2026-12-19 18:45 PKT Zapier snapshot (32 subs / 32,264 views / 39 videos) because live refresh failed dur
  2026-12-20 | ALERT | BodyQuest 3D ALERT: network/DNS outage from ~18:50 PKT blocked the daily report email, live stats refresh and git push; cloud 13:30Z run unverified. Production itself covered by l
  2026-12-20 | SYNC | state sync: state/topics.yaml (too-much-licorice used true / Wr0helbcSXo; too-much-nutmeg READY unused; last_refreshed 2026-12-20), state/uploads.yaml (licorice upload appended), s
  2026-12-20 | CLOUD-CANCEL | network/DNS restored ~19:10 PKT; gh run list showed cloud run 50632015048 (started 13:35:22Z, in_progress 40+ min) had checked out c5295df where too-much-licorice was still
  2026-12-20 | STATS | live_stats.json refreshed via Zapier YouTube raw GET at 2026-12-20T14:16:41Z: 33 subs / 34,704 views / 42 videos (was 32/32,264/39 on 12-19 snapshot). too-much-licorice Wr0helbcSX
  2026-12-20 | REPORT-SENT | daily report regenerated with live stats and emailed via Zapier outbound to mbking4141@gmail.com (from_name BodyQuest 3D Autopilot), subject "BodyQuest 3D - Daily Report 202
  2026-12-20 | ALERT-SENT | ALERT email sent via Zapier outbound, subject "BodyQuest 3D ALERT: OAuth still invalid_grant + DNS outage delayed report/push + duplicate cloud run cancelled (production cove
  2026-12-20 | SYNC | after network recovery: git push origin master succeeded (c5295df..205404b); follow-up commit for live_stats.json, stats_history.jsonl, report_daily.md, journal.md, outbox/sent upd
  2026-12-19 | CLOUD-CATCHUP | state/cloud_report_2026-12-18_2005.md found; emailed full report to mbking4141@gmail.com via Zapier outbound (subject "BodyQuest 3D CLOUD REPORT: BODYQUEST 3D - CLOUD RUN 
  2026-12-19 | PENDING | Processed both pending_upload_local entries via Zapier YouTube (official OAuth still invalid_grant): (1) pill-no-water (episodes/2026-12-14-pill-no-water, 58.32 s) uploaded 2026
  2026-12-19 | RECONCILE | 5 manual replacement uploads from 2026-12-18 reconciled from pending-uploads.json + live Zapier YouTube API: meals pKl5Q1qxWDk (2026-12-18T02:53:22Z, publishAt 2026-12-22T20:0
  2026-12-19 | QUOTA | uploads today (PKT) = 2 (pill-no-water FiSH7GogbZs 11:16:18Z + too-much-salt TDz8Ym0PfKc 11:19:30Z), so count >= 1: NO local fallback render produced. | - | - | - | OK (no fallbac
  2026-12-19 | AUTHOR | too-much-licorice authored + QA'd at MAX (facts/too-much-licorice.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): 13 lines, 62.17 s, 13 shots, am_michael x1.07, 11 dated
  2026-12-19 | CLOUD | gh run list: today's scheduled daily run 50492777610 failed 2026-12-19T13:24:44Z in 12s rc=1 NO READY TOPIC (produced_today=0/2; queue was 0 READY unused when it ran); no state/cl
  2026-12-19 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-19 | ALERT | BodyQuest 3D ALERT emailed: production gap - today's cloud run 50492777610 failed 13:24Z rc=1 NO READY TOPIC (produced_today=0/2) and no local fallback render because quota was al
  2026-12-19 | REPORT | report.py daily generated from refreshed state/live_stats.json (Zapier YouTube API 2026-12-19 18:45 PKT: 32 subs / 32,264 views / 39 videos; pill-no-water public 2026-12-19T13:00
  2026-12-19 | SYNC | state sync: state/topics.yaml (too-much-licorice READY unused; last_refreshed 2026-12-19), state/uploads.yaml (pill-no-water + too-much-salt uploaded; 12-18 replacements reconciled

HEALTH / ISSUES
  2026-12-20 | UPLOAD | official scripts/upload_video.py failed RefreshError invalid_grant; uploaded via Zapier YouTube (youtube_upload_video) from temp GitHub release tmp-licorice-20261220: Wr0helbcSXo
  2026-12-20 | REPORT | report.py daily generated state/report_daily.md; channel block shows the 2026-12-19 18:45 PKT Zapier snapshot (32 subs / 32,264 views / 39 videos) because live refresh failed dur
  2026-12-20 | SYNC | state sync: state/topics.yaml (too-much-licorice used true / Wr0helbcSXo; too-much-nutmeg READY unused; last_refreshed 2026-12-20), state/uploads.yaml (licorice upload appended), s
  2026-12-19 | CLOUD | gh run list: today's scheduled daily run 50492777610 failed 2026-12-19T13:24:44Z in 12s rc=1 NO READY TOPIC (produced_today=0/2; queue was 0 READY unused when it ran); no state/cl
  2026-12-19 | ALERT | BodyQuest 3D ALERT emailed: production gap - today's cloud run 50492777610 failed 13:24Z rc=1 NO READY TOPIC (produced_today=0/2) and no local fallback render because quota was al

PLAN
  - Daily Shorts continue at 18:00 PKT publish, 16:00 PKT production.
  - Facts backlog (swallow-gum etc.) keeps PC-off cloud production ready.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 36/1,000 (4%)
  Lifetime views: 39151
  Current pace: 0.8 subs/day, 902 views/day (over last 42 days)
  Projected 1,000-subs date at this pace: 12 Jun 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).
