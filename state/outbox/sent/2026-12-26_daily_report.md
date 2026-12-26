Subject: BodyQuest 3D - Daily Report 2026-12-26
To: mbking4141@gmail.com (from BodyQuest 3D Autopilot)
Sent: 2026-12-26 ~16:52 PKT via Zapier Email by Zapier outbound (execute_zapier_write_action email_by_zapier_send_outbound_email)

BODYQUEST 3D - DAILY REPORT - 2026-12-26
==============================================

CHANNEL
  BodyQuest 3D (@bodyquest_3d)
  Subscribers: 36 | Total views: 39759 | Videos: 49

STATUS TODAY (Saturday 2026-12-26, run ~16:50 PKT)
  - Cloud catch-up: email sent for state/cloud_report_2026-12-25_2112.md (run 63cdba1e, PARTIAL -
    video produced, upload pending hosted-link fallback); moved to state/reports_sent/.
  - Pending upload: cloud-produced two-magnets (run 51803182801, artifact 17859086049) downloaded,
    QA PASS on artifact sheet/frames, episode built (episodes/2026-12-26-two-magnets) and uploaded
    via official scripts/upload_video.py -> -JJKm0emLI4, private + publishAt
    2026-12-26T13:00:00Z (18:00 PKT today), thumbnail set, API verified. Fills today's 18:00 PKT
    slot. uploads.yaml + topics.yaml updated (uploaded_at 2026-12-26T11:25Z, uploaded_by
    local-catchup).
  - Quota: uploads today (PKT) = 1 vs quota 3/day -> met; no local fallback render produced
    (follows 12-10/12-19 precedent: one upload per day fills the daily quota).
  - Cloud: 0 videos today - no scheduled "daily" GitHub Actions run created on 2026-12-26 (last run
    51803182801 succeeded 2026-12-25T14:56Z->16:12Z producing two-magnets). Cloud YT_TOKEN secret
    still fails invalid_grant (local OAuth works). >>> PRODUCTION GAP: cloud 0 + no local render
    today -> ALERT email sent immediately. <<< 21:00 PKT slot today still free.
  - Authoring: water-beads "What Happens If You Swallow A Water Bead?" authored + QA PASS at MAX
    (facts/water-beads.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg; 54.0 s, 13 lines,
    13 shots, 61 cues, 9 dated PMID sources, score 89). NOT rendered or uploaded. READY unused
    queue = 1 (water-beads) - below the target of 2; author one more next run.
  - Facebook: PAUSED (channel.yaml facebook.enabled=false) - no Facebook calls of any kind.
  - Reports: daily only (not Friday, not the 1st -> no weekly/monthly).
  - Git: committed and pushed to origin master.

TODAY'S WORK (from journal)
  2026-12-26 | CLOUD-CATCHUP | state/cloud_report_2026-12-25_2112.md (run 63cdba1e, 2026-12-25 21:12 PKT) was unsent; emailed full text via Zapier outbound to mbking4141@gmail.com (from_name BodyQuest 3D Autopilot), subject "BodyQuest 3D CLOUD REPORT: BODYQUEST 3D - CLOUD RUN REPORT (PARTIAL - video produced, upload pending (hosted-link fallback))"; moved to state/reports_sent/cloud_report_2026-12-25_2112.md via git mv. Report: cloud produced two-magnets (run 51803182801) but upload failed on invalid_grant; hosted artifact link provided. | state/reports_sent/cloud_report_2026-12-25_2112.md | - | SENT | COMPLETE
  2026-12-26 | PENDING | two-magnets cloud video pending upload completed locally: downloaded artifact 17859086049 (run 51803182801) to temp, verified MP4 (47.3 s, 1080x1920) + QA PASS (sheet + 4 frames), copied to videos/2026-12-25-two-magnets/two-magnets.mp4, built episodes/2026-12-26-two-magnets, uploaded via scripts/upload_video.py -> -JJKm0emLI4, private + publishAt 2026-12-26T13:00:00Z (18:00 PKT), thumbnail set, API verified; file_hash D4B70FA9A47908978B1B9DE3DEED1AFBABAE10C81A6DE8C2884D660FB33CF547. uploads.yaml + topics.yaml updated (youtube_id -JJKm0emLI4, produced_by cloud, uploaded_by local-catchup, uploaded_at 2026-12-26T11:25:00Z). | state/uploads.yaml + state/topics.yaml + episodes/2026-12-26-two-magnets | -JJKm0emLI4 | private + publishAt 2026-12-26T13:00:00Z | UPLOADED
  2026-12-26 | QUOTA | uploads today (PKT) = 1 at quota check ~16:20 PKT (two-magnets -JJKm0emLI4 uploaded 2026-12-26T11:25Z = 16:25 PKT; quota = 3/day uploads_per_day in channel-config.json) -> quota met, no local fallback render produced (follows 12-10/12-19 precedent: one upload per day fills the daily quota). | - | - | - | 1/3 MET
  2026-12-26 | CLOUD | gh run list at ~16:05 PKT (11:05 UTC): no scheduled "daily" workflow run created for 2026-12-26; last run 51803182801 success 2026-12-25T14:56Z->16:12Z produced two-magnets (upload step failed invalid_grant; uploaded locally today). Cloud produced 0 videos today -> production gap (alert sent). Cloud GitHub Actions YT_TOKEN secret still fails RefreshError invalid_grant (local OAuth works). | .github/workflows/daily.yml | - | - | GAP
  2026-12-26 | AUTHOR | water-beads authored + QA'd at MAX (facts/water-beads.json + .shots.js + .claims.csv + .qa.md + qa-sheet.jpg): "What Happens If You Swallow A Water Bead?", 13 lines, 53.89 s, 13 shots, 61 cues, am_michael x1.50, 9 dated PubMed-verified sources (Makele 2026 PMID 43077095, Tirado 2026 PMID 41355788, Haugen 2025 PMID 39870106, Dong 2025 PMID 39689629, Joynes 2024 PMID 39096713, Pasman 2024 PMID 39045753, Bollettini 2025 PMID 39644294, Schuh 2025 PMID 40868493, Lei 2026 PMID 41526860). Fixed during QA: S12 bar chart camera/bars/labels re-centred (55/127/2021/2022 on bar tops); S08 count-up starts on "poison center"; S06 lumen bead swell capped + 33 mm label anchor moved inward; S11 bottom/source pills moved clear of captions and glass head shell raised so the glowing brain reads; S01/S03 exposure lowered. MAX QA sheet (108 frames, 0.5 s step) + full-size re-checks + check OK; RESULT: PASS. NOT rendered or uploaded. Queue now holds 1 READY unused topic (water-beads, score 89) - below 2 target; author one more next run. | facts/water-beads.* | - | - | READY
  2026-12-26 | FACEBOOK | facebook paused (channel.yaml facebook.enabled=false) - no Zapier Facebook calls, no cross-posts, no Question of the Week. | - | - | - | PAUSED
  2026-12-26 | STATS | live_stats.json refreshed via official YouTube Data API at 2026-12-26T11:49:12Z: 36 subs / 39,759 views / 49 videos (was 36/39,151/48 on 12-25). Recent: two-magnets -JJKm0emLI4 private publishAt 2026-12-26T13:00Z, beetroot GFVM_ZLtvy0 PUBLIC 124 views/1 like, lights-sleep 3MejMRUbgEs PUBLIC 422 views, button-battery QaGvg6eGPik PUBLIC 478 views/9 likes, sneeze _63Dyg0Hhsw PUBLIC 144 views, garlic 5B42hZ-JUUE private publishAt 2026-12-26T20:00Z (off-slot 01:00 PKT Dec 27). stats_history row 2026-12-26 added. | state/live_stats.json + state/stats_history.jsonl | - | - | OK
  2026-12-26 | ALERT | BodyQuest 3D ALERT: production gap 2026-12-26 - cloud produced 0 today (no scheduled daily run created on 2026-12-26; last run 51803182801 succeeded 2026-12-25T14:56Z->16:12Z producing two-magnets; cloud YT_TOKEN secret still fails invalid_grant); local fallback skipped because quota already met (1 upload today PKT: two-magnets -JJKm0emLI4 uploaded 2026-12-26T11:25Z private + publishAt 13:00Z / 18:00 PKT, fills today's 18:00 PKT slot); READY unused queue refilled to 1 by authoring water-beads (score 89, QA PASS, NOT rendered); 21:00 PKT slot today still free; facebook paused. | - | - | - | GAP

UPLOAD / PUBLISH PIPELINE (reconciled; pending_upload_local = 0)
  - "Why Does Beetroot Turn Your Pee Red?" (GFVM_ZLtvy0) | "private + publishAt 2026-12-25T20:00:00Z (01:00 PKT Dec 26)"
  - "Why Does Garlic Breath Last So Long?" (5B42hZ-JUUE) | "private + publishAt 2026-12-26T20:00:00Z (01:00 PKT Dec 27)"
  - "What Happens If You Swallow Two Magnets?" (-JJKm0emLI4) | "private + publishAt 2026-12-26T13:00:00Z (18:00 PKT)"

RECENT VIDEOS (live from YouTube)
  - "What Happens If You Swallow Two Magnets?" (-JJKm0emLI4) - scheduled public 26 Dec 2026 18:00 PKT - 0 views, 0 likes, 0 comments
  - "Why Does Beetroot Turn Your Pee Red?" (GFVM_ZLtvy0) - PUBLIC - 124 views, 1 likes, 0 comments
  - "What Happens If You Sleep With The Lights On?" (3MejMRUbgEs) - PUBLIC - 422 views, 2 likes, 0 comments
  - "What Happens If You Swallow A Button Battery?" (QaGvg6eGPik) - PUBLIC - 478 views, 9 likes, 0 comments
  - "What Happens If You Hold In A Sneeze?" (_63Dyg0Hhsw) - PUBLIC - 144 views, 3 likes, 0 comments
  - "Why Does Garlic Breath Last So Long?" (5B42hZ-JUUE) - scheduled public 27 Dec 2026 01:00 PKT - 0 views, 0 likes, 0 comments

NEXT ACTIONS (automatic)
  - Cloud runs 07:30/10:30/13:30 UTC film the next READY topic (facts json + QA'd shots.js) and
    schedule it private + publishAt = next free evening slot (15/18/21 PKT).
  - The local 16:00 PKT run is fallback production only (cloud produced nothing) + authoring + reports.

FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)
  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days
  Subscribers: 36/1,000 (4%)
  Lifetime views: 39759
  Current pace: 0.7 subs/day, 895 views/day (over last 43 days)
  Projected 1,000-subs date at this pace: 14 Jul 2030
  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).

  report generated 2026-12-26T16:50:14.165726+05:00
