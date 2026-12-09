BODYQUEST 3D - DAILY REPORT - 2026-12-09
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 25 | Total views: 25313 | Videos: 30
  (live totals via the Zapier YouTube API; official OAuth is invalid_grant, so report.py's cache is stale)

TODAY'S WORK (from journal)
  2026-12-09 | CLOUD-CATCHUP | emailed 1 cloud report (2026-12-08_0308, PARTIAL - video produced, upload pending) to the private report address; moved to state/reports_sent/ via git mv. | state/reports_sent/cloud_report_2026-12-08_0308.md | - | - | COMPLETE
  2026-12-09 | PENDING | uploads.yaml has no pending_upload_local entries. The 2026-12-08 sit-24-hours PENDING_UPLOAD duplicate was stale: verified live via the YouTube API as -kzZJHTG1tc, public, published 2026-12-08T13:00:14Z; duplicate removed. No re-host/re-render needed. | state/uploads.yaml | -kzZJHTG1tc | public | COMPLETE
  2026-12-09 | CLOUD | gh run list: no scheduled cloud run fired on 2026-12-09 (07:30/10:30/13:30 UTC all missing); last run 48144385006 (2026-12-08T19:38Z) failed rc=2 NO READY TOPIC. Cloud produced 0 today. Repaired committed merge-conflict markers in state/topics.yaml + state/uploads.yaml that broke yaml.safe_load and were the likely cause of the NO READY TOPIC failures. | state/topics.yaml + state/uploads.yaml | - | - | FLAGGED
  2026-12-09 | QUOTA | uploads today (PKT) = 0 (last upload 2026-12-08), so the local fallback was due, but no unused topic had both facts/<slug>.json and a QA'd facts/<slug>.shots.js, so nothing could be rendered. Production gap => ALERT sent. | - | - | - | ALERT
  2026-12-09 | AUTHOR | sneeze-eyes authored + QA'd at MAX (facts/sneeze-eyes.json + .shots.js + .qa.md): 14 lines, 58.70 s, 15 shots, 6 dated PMID sources (Sangha 2022, Mahan 2026, Shah 2025, Koenen 2023, Marfatia 2025, Ornek 2026). Fixed the S13 hand-on-nose defect (mitten at the nose, against the no-hand-close-up rule) by re-posing the head/arm; 59-frame MAX sheet + 5 frame checks PASS. NOT rendered or uploaded. Queue now holds 1 READY unused topic. | facts/sneeze-eyes.* | - | - | READY
  2026-12-09 | REPORT | report.py daily generated and emailed; official OAuth still invalid_grant, so the cached channel totals were patched with the live Zapier API values (25 subs / 25,313 views / 30 videos). | state/report_daily.md | - | - | COMPLETE
  2026-12-09 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED

UPLOAD / PUBLISH PIPELINE
  - "What Happens If You Never Clean Your Ears?" (0cPpP16KCXk) | "private + publishAt 2026-12-07T13:00:00Z (18:00 PKT)"
  - "What Happens If You Drink Only Cold Water?" (LPXeN5cYeXI) | "private + publishAt 2026-12-06T16:00:00Z (21:00 PKT)"
  - "What Happens If You Sit For 24 Hours Straight?" ("-kzZJHTG1tc") | "private + publishAt 2026-12-08T13:00:00Z (18:00 PKT)"

RECENT VIDEOS (report.py cache - OAuth revoked; verify in YouTube Studio)
  - "The Stones Growing In The Back Of Your Throat" (lO4Q-Qp-WRw) - scheduled public 03 Dec 2026 18:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Turn The Volume Up?" (UI3lSZCCXnY) - scheduled public 07 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Get Sunburned?" (9ZJleUqyGL8) - scheduled public 06 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat A Ghost Pepper?" (iv_0sS78S3Y) - scheduled public 05 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Eat Moldy Bread?" (jIgb9-skta4) - scheduled public 04 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments
  - "What Happens If You Hold In A Cough?" (kqUNpq2Cm_g) - PUBLIC - 25 views, 0 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30/10:30/13:30 UTC film the next READY topic (facts json + QA'd shots.js) and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT).
  - The local 16:00 PKT run is fallback production only (cloud produced nothing) + authoring + reports.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 25/1,000 (3%)
  Lifetime views: 25313
  Current pace: cached figure unavailable while OAuth is revoked (last cached: 0.7 subs/day, 659 views/day)
  Projected 1,000-subs date: recompute once OAuth is restored.
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-09T16:39:02.928076+05:00
