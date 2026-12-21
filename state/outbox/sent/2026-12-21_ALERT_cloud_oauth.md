Subject: BodyQuest 3D ALERT: cloud produced 0 today (no 12-21 runs) + YouTube OAuth still invalid_grant - local fallback nutmeg uploaded JtC7tISiGBI
To: mbking4141@gmail.com (from BodyQuest 3D Autopilot)
Sent: 2026-12-21 ~17:25 PKT via Zapier Email by Zapier outbound

BODYQUEST 3D ALERT - 2026-12-21

1) CLOUD PRODUCED 0 TODAY (GAP, COVERED LOCALLY)
   - gh run list shows NO workflow runs created on 2026-12-21 (07:30/10:30/13:30 UTC cloud schedule never fired).
   - Last run 50632015048 was cancelled 2026-12-20T13:35Z (duplicate licorice); last success 50518978152 on 2026-12-19T17:43Z.
   - Covered: local MAX fallback too-much-nutmeg uploaded as JtC7tISiGBI, private + publishAt 2026-12-21T13:00:00Z (18:00 PKT), thumbnail set, uploadStatus processed, duration PT1M.
   - Fix: check GitHub Actions schedule/credits/billing for the repo workflow; cloud needs at least one successful run tomorrow.

2) OFFICIAL YOUTUBE OAUTH STILL invalid_grant
   - scripts/upload_video.py failed RefreshError invalid_grant again today.
   - Worked around via Zapier YouTube upload (from temp GitHub release tmp-nutmeg-20261221, release deleted after upload) and Zapier raw read for stats.
   - Fix: re-auth the official Google OAuth on the PC (token.json).

3) AUTHORING QUEUE
   - Authored + QA PASS (MAX, 50.81 s, 13 shots, 42 cues, 8 dated sources): button-battery "What Happens If You Swallow A Button Battery?" - READY unused, NOT rendered/uploaded.
   - Queue now holds only 1 READY unused topic (target is 2); next run must author one more.

4) FACEBOOK: paused (channel.yaml facebook.enabled=false) - no calls.

State synced and pushed to master (commit after this run).
