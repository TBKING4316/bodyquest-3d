"""BodyQuest 3D - daily/weekly report generator.

Usage:
  python report.py daily    -> writes state/report_daily.md  (today's run summary + stats)
  python report.py weekly   -> writes state/report_weekly.md (7-day aggregate + trends)

Both pull live stats from the YouTube Data API (channel + recent videos),
append a daily stats snapshot to state/stats_history.jsonl, and derive
week-over-week deltas from that history. Designed to be emailed by the
daily autopilot agent (Zapier outbound) right after generation.
"""
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, "scripts")
from yt_auth import get_service  # noqa: E402

ROOT = r"C:\Users\TB KING\youtube-master"
PKT = timezone(timedelta(hours=5))
CHANNEL_ID = "UCLCWgg7WdcQ10JGh5X8XG7w"


def now_pkt():
    return datetime.now(PKT)


def read(p):
    try:
        with open(p, encoding="utf-8") as f:
            return f.read()
    except OSError:
        return ""


def journal_lines(day):
    """Lines in state/journal.md whose date matches YYYY-MM-DD."""
    out = []
    for line in read(ROOT + r"\state\journal.md").splitlines():
        if line.startswith(day):
            out.append(line)
    return out


def uploads_entries():
    """Crude but stable parse of state/uploads.yaml entries."""
    txt = read(ROOT + r"\state\uploads.yaml")
    entries = []
    cur = None
    for line in txt.splitlines():
        m = re.match(r"\s+- file: (.+)", line)
        if m:
            cur = {"file": m.group(1).strip()}
            entries.append(cur)
            continue
        if cur is not None:
            m2 = re.match(r"\s+([a-z_]+): (.+)", line)
            if m2 and m2.group(1) != "uploads":
                cur[m2.group(1)] = m2.group(2).strip()
    return entries


def fetch_youtube():
    """Live stats via the official API. When the OAuth token is revoked (the app is
    still in OAuth 'Testing' mode, so refresh tokens die every 7 days), fall back to
    state/live_stats.json, which the daily agent fills through the Zapier YouTube
    connection. The report is never skipped because of a dead token."""
    try:
        return _fetch_youtube_api()
    except Exception as e:
        snap = read(ROOT + r"\state\live_stats.json")
        if not snap.strip():
            raise
        j = json.loads(snap)
        chan = dict(j["channel"])
        chan["stats_source"] = "zapier snapshot (official API token revoked)"
        print(f"report stats fallback: {type(e).__name__}: {str(e)[:120]}", file=sys.stderr)
        return chan, j["videos"]


def _fetch_youtube_api():
    yt = get_service()
    ch = yt.channels().list(part="snippet,statistics,contentDetails", id=CHANNEL_ID).execute()["items"][0]
    st = ch["statistics"]
    chan = {
        "title": ch["snippet"]["title"],
        "subs": int(st.get("subscriberCount", 0)),
        "views": int(st.get("viewCount", 0)),
        "videos": int(st.get("videoCount", 0)),
        "hidden_subs": bool(st.get("hiddenSubscriberCount")),
    }
    # recent uploads (last 10)
    uploads_pl = ch["contentDetails"]["relatedPlaylists"]["uploads"] if "contentDetails" in ch else None
    vids = []
    if uploads_pl:
        items = yt.playlistItems().list(part="contentDetails", playlistId=uploads_pl, maxResults=10).execute()["items"]
        ids = [i["contentDetails"]["videoId"] for i in items]
        if ids:
            r = yt.videos().list(part="snippet,status,statistics", id=",".join(ids)).execute()["items"]
            for v in r:
                vids.append({
                    "id": v["id"],
                    "title": v["snippet"].get("title", ""),
                    "status": v["status"].get("privacyStatus"),
                    "publishAt": v["status"].get("publishAt"),
                    "publishedAt": v["snippet"].get("publishedAt"),
                    "views": int(v["statistics"].get("viewCount", 0)),
                    "likes": int(v["statistics"].get("likeCount", 0)),
                    "comments": int(v["statistics"].get("commentCount", 0)),
                })
    return chan, vids


def append_stats_history(chan):
    path = ROOT + r"\state\stats_history.jsonl"
    day = now_pkt().strftime("%Y-%m-%d")
    lines = read(path).strip().splitlines()
    rec = {"date": day, "subs": chan["subs"], "views": chan["views"], "videos": chan["videos"],
           "ts": now_pkt().isoformat()}
    if lines and json.loads(lines[-1]).get("date") == day:
        lines[-1] = json.dumps(rec)  # replace today's snapshot with latest
    else:
        lines.append(json.dumps(rec))
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return rec


def stats_delta(days):
    """Return (rec_now, rec_days_ago) from stats_history for delta math."""
    lines = [json.loads(l) for l in read(ROOT + r"\state\stats_history.jsonl").strip().splitlines() if l]
    if not lines:
        return None, None
    now = lines[-1]
    cutoff = (now_pkt() - timedelta(days=days)).strftime("%Y-%m-%d")
    old = next((r for r in lines if r["date"] >= cutoff), None) or (lines[0] if len(lines) < days else None)
    return now, old


def fmt_vid(v):
    pub = v.get("publishAt")
    if v["status"] == "private" and pub:
        t = datetime.fromisoformat(pub.replace("Z", "+00:00")).astimezone(PKT)
        state = f"scheduled public {t:%d %b %Y %H:%M} PKT"
    elif v["status"] == "public":
        state = "PUBLIC"
    else:
        state = v["status"] or "?"
    return f'- "{v["title"]}" ({v["id"]}) - {state} - {v["views"]} views, {v["likes"]} likes, {v["comments"]} comments'


def ypp_block(chan):
    """FIRST RUPEE TRACKER - progress toward YouTube Partner Program (the only
    point at which money can start). Honest projection from stats history."""
    lines = [json.loads(l) for l in read(ROOT + r"\state\stats_history.jsonl").strip().splitlines() if l]
    subs_day = views_day = 0
    span = 0
    if len(lines) >= 2:
        try:
            d0 = datetime.strptime(lines[0]["date"], "%Y-%m-%d")
            d1 = datetime.strptime(lines[-1]["date"], "%Y-%m-%d")
            span = max(1, (d1 - d0).days)
            subs_day = max(0, (lines[-1]["subs"] - lines[0]["subs"]) / span)
            views_day = max(0, (lines[-1]["views"] - lines[0]["views"]) / span)
        except (KeyError, ValueError):
            pass
    subs = chan["subs"]
    L = []
    L.append("FIRST RUPEE TRACKER (YouTube Partner Program = when money can start)")
    L.append("  Path A: 1,000 subs + 4,000 public watch-hours | Path B: 10M Shorts views in 90 days")
    L.append(f"  Subscribers: {subs}/1,000 ({round(100*subs/1000)}%)")
    L.append(f"  Lifetime views: {chan['views']}")
    if span:
        L.append(f"  Current pace: {subs_day:.1f} subs/day, {views_day:.0f} views/day (over last {span} days)")
        if subs_day > 0:
            eta = (now_pkt() + timedelta(days=(1000 - subs) / subs_day)).strftime("%d %b %Y")
            L.append(f"  Projected 1,000-subs date at this pace: {eta}")
        else:
            L.append("  Projected 1,000-subs date: pace too low to project - daily uploads + sharing continue")
    else:
        L.append("  (need 2+ days of stats history for pace projection)")
    L.append("  Money begins ONLY after YPP approval; AdSense linking is done on the PC (no phone needed until eligibility nears).")
    return L


def build_daily():
    day = now_pkt().strftime("%Y-%m-%d")
    chan, vids = fetch_youtube()
    rec = append_stats_history(chan)
    ups = uploads_entries()
    sched = [u for u in ups if "publishAt" in u.get("visibility", "")]

    L = []
    L.append(f"BODYQUEST 3D - DAILY REPORT - {day}")
    L.append("=" * 46)
    L.append("")
    L.append("CHANNEL")
    L.append(f'  {chan["title"]} (@bodyquest_3d)')
    L.append(f'  Subscribers: {chan["subs"]} | Total views: {chan["views"]} | Videos: {chan["videos"]}')
    L.append("")
    L.append("TODAY'S WORK (from journal)")
    jl = journal_lines(day)
    if jl:
        for line in jl:
            L.append("  " + line[:2000])
    else:
        L.append("  (no journal lines today - daily run may not have executed yet)")
    L.append("")
    L.append("UPLOAD / PUBLISH PIPELINE")
    if sched:
        for u in sched[-3:]:
            L.append(f'  - "{u.get("title", "?")}" ({u.get("youtube_id", "?")}) | {u.get("visibility", "")}')
    L.append("")
    L.append("RECENT VIDEOS (live from YouTube)")
    for v in vids[:6]:
        L.append("  " + fmt_vid(v))
    L.append("")
    L.append("NEXT ACTIONS (automatic)")
    L.append("  - Cloud runs 07:30/10:30/13:30 UTC film the next READY topic (facts json + QA'd shots.js) and")
    L.append("    schedule it private + publishAt = next free evening slot (15/18/21 PKT).")
    L.append("  - The local 16:00 PKT run is fallback production only (cloud produced nothing) + authoring + reports.")
    L.append("")
    L.extend(ypp_block(chan))
    L.append("")
    L.append(f"  report generated {rec['ts']}")
    txt = "\n".join(L)
    with open(ROOT + r"\state\report_daily.md", "w", encoding="utf-8") as f:
        f.write(txt + "\n")
    return txt


def build_weekly():
    day = now_pkt()
    chan, vids = fetch_youtube()
    now, old = stats_delta(7)
    wk_ago = day - timedelta(days=7)
    d_subs = (now["subs"] - old["subs"]) if now and old else 0
    d_views = (now["views"] - old["views"]) if now and old else 0

    week_lines = []
    for i in range(7):
        d = (wk_ago + timedelta(days=1)).strftime("%Y-%m-%d") if False else (day - timedelta(days=i)).strftime("%Y-%m-%d")
        week_lines += journal_lines(d)

    # top performer among recent videos
    top = max(vids, key=lambda v: v["views"]) if vids else None

    L = []
    L.append(f"BODYQUEST 3D - WEEKLY REPORT - week ending {day:%Y-%m-%d}")
    L.append("=" * 50)
    L.append("")
    L.append("GROWTH (7 days)")
    L.append(f'  Subscribers: {now["subs"] if now else chan["subs"]} ({d_subs:+d} this week)')
    L.append(f'  Total views: {now["views"] if now else chan["views"]} ({d_views:+d} this week)')
    L.append(f'  Videos: {now["videos"] if now else chan["videos"]}')
    L.append("")
    L.append("VIDEOS THIS WEEK (live stats)")
    week_titles = []
    for v in vids:
        if v.get("publishedAt") or v.get("publishAt"):
            week_titles.append("  " + fmt_vid(v))
    L.extend(week_titles[:8] if week_titles else ["  (none published yet - channel still ramping)"])
    L.append("")
    if top:
        L.append("TOP PERFORMER")
        L.append(f'  "{top["title"]}" - {top["views"]} views, {top["likes"]} likes')
    L.append("")
    L.append("WORK LOG (last 7 days, from journal)")
    if week_lines:
        for line in week_lines[-25:]:
            L.append("  " + line[:200])
    else:
        L.append("  (no journal lines found for the week)")
    L.append("")
    L.append("HEALTH / ISSUES")
    deferred = [l for l in week_lines if "DEFERRED" in l or "FAIL" in l.upper()]
    if deferred:
        for l in deferred[-5:]:
            L.append("  " + l[:200])
    else:
        L.append("  No open deferrals or QA failures in the last 7 days.")
    L.append("")
    L.append("PLAN")
    L.append("  - Daily Shorts continue at 18:00 PKT publish, 16:00 PKT production.")
    L.append("  - Facts backlog (swallow-gum etc.) keeps PC-off cloud production ready.")
    L.append("")
    L.extend(ypp_block(chan))
    txt = "\n".join(L)
    with open(ROOT + r"\state\report_weekly.md", "w", encoding="utf-8") as f:
        f.write(txt + "\n")
    return txt


def build_monthly(month=None):
    """Complete detailed month report: every video, every action, all stats.
    `month` = "YYYY-MM"; defaults to the current month. On the 1st of a month the daily run
    passes the month that just ended (a report about a 0-day-old month is useless)."""
    now = now_pkt().replace(tzinfo=None)  # month maths stays naive; journal dates are naive too
    if month:
        try:
            y, m = (int(x) for x in str(month).split("-")[:2])
            month_start = datetime(y, m, 1)
        except Exception:
            month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    else:
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    nxt = (month_start.replace(day=28) + timedelta(days=4)).replace(day=1)
    month_end = min(nxt - timedelta(days=1), now)
    month_name = f"{month_start:%B %Y}"
    chan, vids = fetch_youtube()
    append_stats_history(chan)
    now_s, old_s = stats_delta(31)

    # videos whose publish date falls inside this month (publishedAt for live ones,
    # publishAt for scheduled ones)
    month_vids = []
    for v in vids:
        stamp = v.get("publishedAt") or v.get("publishAt")
        if not stamp:
            continue
        try:
            d = datetime.fromisoformat(stamp.replace("Z", "+00:00")).astimezone(PKT).replace(tzinfo=None)
        except ValueError:
            continue
        if d.year == month_start.year and d.month == month_start.month:
            month_vids.append(v)

    # all journal lines of the month
    month_lines = []
    d = month_start
    while d <= month_end:
        month_lines += journal_lines(d.strftime("%Y-%m-%d"))
        d += timedelta(days=1)

    produced_local = [l for l in month_lines if re.match(r"^\d{4}-\d{2}-\d{2} \| DAILY ", l)]
    produced_cloud = [l for l in month_lines if "CLOUD-DAILY" in l]

    # backlog: QA'd facts bundles not yet used
    backlog = []
    try:
        for f in sorted((Path(__file__).resolve().parents[1] / "facts").glob("*.shots.js")):
            backlog.append(f.stem)
    except OSError:
        pass

    L = []
    L.append(f"BODYQUEST 3D - MONTHLY COMPLETE REPORT - {month_name}")
    L.append("=" * 56)
    L.append("")
    L.append(f"Period: {month_start:%Y-%m-%d} to {month_end:%Y-%m-%d} (PKT)")
    L.append("")
    L.append("CHANNEL TOTALS (live from YouTube)")
    L.append(f'  {chan["title"]} (@bodyquest_3d)')
    L.append(f'  Subscribers: {chan["subs"]} | Total views: {chan["views"]} | Total videos: {chan["videos"]}')
    if now_s and old_s:
        L.append(f'  Growth over reporting window: subs {old_s["subs"]} -> {now_s["subs"]}, views {old_s["views"]} -> {now_s["views"]}')
    L.append("")
    L.append(f"VIDEOS OF {month_name} (every one, full stats)")
    if month_vids:
        for v in sorted(month_vids, key=lambda x: -x["views"]):
            pub = v.get("publishAt")
            if v["status"] == "private" and pub:
                t = datetime.fromisoformat(pub.replace("Z", "+00:00")).astimezone(PKT)
                state = f"scheduled public {t:%d %b %H:%M} PKT"
            else:
                state = v["status"]
            L.append(f'  - "{v["title"]}" ({v["id"]}) | {state}')
            L.append(f"      views {v['views']} | likes {v['likes']} | comments {v['comments']}")
    else:
        L.append("  (no videos were published this month)")
    L.append("")
    if vids:
        top = max(vids, key=lambda v: v["views"])
        L.append("MOST WATCHED VIDEO OF THE CHANNEL SO FAR")
        L.append(f'  "{top["title"]}" - {top["views"]} views, {top["likes"]} likes')
        L.append("")
    L.append("EVERY ACTION LOGGED THIS MONTH (from journal, unedited)")
    if month_lines:
        for line in month_lines:
            L.append("  " + line[:250])
    else:
        L.append("  (no journal lines this month)")
    L.append("")
    L.append("PRODUCTION MODES USED")
    L.append(f"  - Local PC daily runs: {len(produced_local)}")
    L.append(f"  - Cloud (PC-off) runs: {len(produced_cloud)}")
    L.append("")
    L.append("PROBLEMS / DEFERRALS / QA FAILURES THIS MONTH")
    bad = [l for l in month_lines if "DEFERRED" in l or "FAIL" in l.upper() or "ALERT" in l]
    if bad:
        for l in bad:
            L.append("  " + l[:250])
    else:
        L.append("  None logged.")
    L.append("")
    L.append("QA'D BACKLOG READY FOR FUTURE DAYS (facts bundles)")
    L.append("  " + (", ".join(backlog) if backlog else "(empty)"))
    L.append("")
    L.append("MONETIZATION-SAFE PRACTICES IN PLACE")
    L.append("  - made for kids: false (channel-wide + per video)")
    L.append("  - category Education, original render + sourced claims, honest packaging")
    L.append("  - daily cadence + QA gate before every upload")
    L.append("")
    L.append("SYSTEM HEALTH")
    L.append("  - local daily task: 16:00 PKT (fallback + authoring + reports) | cloud production: cron 07:30/10:30/13:30 UTC")
    L.append("  - reporting: daily + Friday weekly + 1st-of-month monthly, all emailed")
    txt = "\n".join(L)
    with open(ROOT + r"\state\report_monthly.md", "w", encoding="utf-8") as f:
        f.write(txt + "\n")
    return txt


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "daily"
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass
    if mode == "monthly":
        print(build_monthly(sys.argv[2] if len(sys.argv) > 2 else None))
    else:
        print({"weekly": build_weekly}.get(mode, build_daily)())
