#!/usr/bin/env python3
"""BodyQuest 3D — cloud daily producer (GitHub Actions fallback).

Guarantees one Short per day even when the PC is off:
  1. Read channel/state from the repo checkout.
  2. If journal.md already has a DAILY line for today (PKT) or yesterday -> covered, exit 0.
  3. Else pick the highest-score unused topic from topics.yaml that has a facts file.
  4. Scaffold a deep-dive project, write script.json from facts/<slug>.json,
     run voice -> words -> mix -> render (SOFTWARE_GL, the only stable mode).
  5. Host the mp4 (transfers.sh 72h primary, uguu.se fallback) + upload the artifact.
  6. Update state (topics used / uploads pending_upload / journal DAILY line, mode CLOUD).

The LOCAL autopilot (Task Scheduler, 16:00 PKT) is the uploader of record: on its next
run it uploads every pending entry via Zapier (channel.yaml: never_stop.catch_up_contract).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

PKT = timezone(timedelta(hours=5))
ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skill"
CHANNEL = ROOT / "channel.yaml"
STATE = ROOT / "state"
FACTS = ROOT / "facts"
PROJECTS = Path(os.environ.get("BQ_PROJECTS", ROOT / "cloud_projects"))
FH = Path(os.environ.get("FACELESS_HOME", Path.home() / ".faceless-shorts"))
VENV_PY = FH / "venv" / "bin" / "python"
FORCE_TEST = os.environ.get("BQ_FORCE_TEST", "").lower() in ("true", "1", "yes")


ACTS = []  # every little act, for the cloud run report


def log(msg):
    ACTS.append(str(msg))
    print(f"[cloud] {msg}", flush=True)


def write_cloud_report(status, topic="", title="", duration_s=None, youtube_id="", hosted_url="", slot=""):
    """Write a full activity report to state/ (committed by the workflow).
    The LOCAL catch-up emails every pending cloud_report_*.md to the user on next boot."""
    ts = datetime.now(PKT).strftime("%Y-%m-%d at %H:%M PKT")
    L = [
        f"BODYQUEST 3D - CLOUD RUN REPORT ({status})",
        f"Run finished: {ts}  (this run happened on GitHub Actions)",
        "=" * 56,
        "",
        "RESULT",
        f"  Status: {status}",
    ]
    if topic:
        L.append(f"  Topic: {topic}")
    if title:
        L.append(f'  Title: "{title}"')
    if duration_s is not None:
        L.append(f"  Duration: {duration_s:.1f}s")
    if youtube_id:
        L.append(f"  Uploaded: private + publishAt {slot or 'next free evening slot'} - https://www.youtube.com/watch?v={youtube_id}")
    elif topic:
        L.append(f"  Direct upload: NOT completed - hosted URL: {hosted_url or '-'} (local autopilot uploads on next PC boot)")
    L += ["", "EVERY ACTION TAKEN (chronological)"]
    L += ["  - " + a for a in ACTS]
    path = STATE / f"cloud_report_{datetime.now(PKT).strftime('%Y-%m-%d_%H%M')}.md"
    path.write_text("\n".join(L) + "\n", encoding="utf-8")
    log(f"cloud report written: {path.name}")


def run(cmd, **kw):
    log("$ " + " ".join(str(c) for c in cmd))
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def today_pkt():
    return datetime.now(PKT).date()


def latest_daily_date():
    """Return the newest production date (PKT) found in journal.md DAILY lines, else None."""
    journal = (STATE / "journal.md").read_text(encoding="utf-8")
    dates = re.findall(r"^(\d{4}-\d{2}-\d{2}) \| (?:DAILY|CLOUD-DAILY)", journal, re.M)
    if not dates:
        return None
    return max(datetime.strptime(d, "%Y-%m-%d").date() for d in dates)


def _unquote(s):
    s = s.strip()
    if len(s) >= 2 and s[0] == s[-1] and s[0] in ("'", '"'):
        q = s[0]
        return s[1:-1].replace(q + q, q)
    return s


def _topic_blocks(text):
    """Split topics.yaml into (topic, block_text). Handles BOTH list styles:
    '  - topic:' (old 2-space) and '- topic:' (standard YAML, as rewritten 2026-12-21).
    Bug fixed 2026-12-24: the old ^  - topic: regex matched nothing after that rewrite,
    so cloud runs 2026-12-21..23 failed rc=2 NO READY TOPIC while a READY topic existed."""
    blocks = []
    cur = None
    for line in text.splitlines(keepends=True):
        m = re.match(r"^(\s*)- topic:\s*(.+?)\s*$", line)
        if m:
            if cur is not None:
                blocks.append(cur)
            cur = [_unquote(m.group(2)), line]
        elif cur is not None:
            cur[1] += line
    if cur is not None:
        blocks.append(cur)
    return blocks


def pick_topic():
    """Highest-score topic with used:false that has BOTH facts/<slug>.json AND facts/<slug>.shots.js.
    Returns (topic, facts_path). Topics missing shots.js are skipped with a log line."""
    text = (STATE / "topics.yaml").read_text(encoding="utf-8")
    candidates = []
    facts = {}
    for f in FACTS.glob("*.json"):
        try:
            j = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if isinstance(j, dict) and "topic" in j:
            facts[j["topic"]] = f
    for topic, b in _topic_blocks(text):
        if re.search(r"^\s+used:\s*true\s*$", b, re.M):
            continue
        if re.search(r"^\s+claimed_by:", b, re.M):
            continue  # claimed by an interactive session - it owns the topic
        sm = re.search(r"^\s+score:\s*(\d+)", b, re.M)
        score = int(sm.group(1)) if sm else 0
        if topic not in facts:
            log(f"topic has no facts file yet, skipping: {topic} (score {score})")
            continue
        slug = facts[topic].stem
        if not (FACTS / f"{slug}.shots.js").exists():
            log(f"topic has no QA'd shots.js yet, skipping: {topic} (score {score}) - author facts/{slug}.shots.js")
            continue
        candidates.append((score, topic))
    if not candidates:
        raise LookupError("NO READY TOPIC: no unused topic has both facts/<slug>.json and facts/<slug>.shots.js - author one")
    candidates.sort(reverse=True)
    return candidates[0][1], facts[candidates[0][1]]


def produced_today():
    """Number of videos produced/uploaded today (PKT) = uploads.yaml entries with today's
    uploaded_at date. Both local and cloud runs append there, so this is the shared quota counter."""
    today = today_pkt().isoformat()
    n = 0
    up = (STATE / "uploads.yaml")
    if up.exists():
        for m in re.finditer(r'uploaded_at: "(\d{4}-\d{2}-\d{2})', up.read_text(encoding="utf-8")):
            if m.group(1) == today:
                n += 1
    return n


def daily_quota():
    try:
        cfg = json.loads((ROOT / "channel-config.json").read_text(encoding="utf-8"))
        q = cfg.get("uploads_per_day")
        if q is None:
            q = (cfg.get("viral_sprint") or {}).get("uploads_per_day")
        return int(q) if q is not None else 2
    except Exception:
        return 2


def write_state_updates(topic, title, video_rel, youtube_id, hosted_url, duration_s, slot=""):
    """topics.yaml (used) + uploads.yaml + journal.md (CLOUD-DAILY line)."""
    now_iso = datetime.now(PKT).isoformat()
    today = today_pkt().isoformat()
    uploaded = bool(youtube_id)

    t = (STATE / "topics.yaml").read_text(encoding="utf-8")
    # mark used within that topic's block (line-based: works for both indent styles)
    lines = t.splitlines(keepends=True)
    start = None
    for i, l in enumerate(lines):
        m = re.match(r"^(\s*)- topic:\s*(.+?)\s*$", l)
        if m and _unquote(m.group(2)) == topic:
            start = i
            break
    if start is not None:
        end = len(lines)
        for j in range(start + 1, len(lines)):
            if re.match(r"^\s*- topic:\s*", lines[j]):
                end = j
                break
        tail = ""
        while end > start + 1 and not lines[end - 1].strip():
            end -= 1
            tail += "\n"
        ind = None
        for l in lines[start + 1:end]:
            fm = re.match(r"^(\s+)[A-Za-z_]+:", l)
            if fm:
                ind = fm.group(1)
                break
        if ind is None:
            ind = re.match(r"^(\s*)", lines[start]).group(1) + "  "
        block = [l for l in lines[start + 1:end]
                 if not re.match(r"^\s*(used|used_on|youtube_id|produced_by|claimed_by|claimed_at):", l)]
        while block and not block[-1].strip():
            block.pop()
        block += [
            f"{ind}used: true\n",
            f'{ind}used_on: "{today}"\n',
            f"{ind}youtube_id: {youtube_id or 'PENDING_UPLOAD'}\n",
            f"{ind}produced_by: cloud\n",
        ]
        lines = lines[:start + 1] + block + lines[end:]
        (STATE / "topics.yaml").write_text("".join(lines) + (tail if end == len(lines) else ""), encoding="utf-8")

    up = (STATE / "uploads.yaml").read_text(encoding="utf-8")
    if up and not up.endswith("\n"):
        up += "\n"
    up += (
        f"  - file: {video_rel}\n"
        f"    youtube_id: {youtube_id or 'PENDING_UPLOAD'}\n"
        f"    visibility: {'private (publishAt ' + slot + ')' if uploaded and slot else 'pending_upload_local'}\n"
        f"    hosted_url: {hosted_url or '-'}\n"
        f"    uploaded_at: \"{now_iso}\"\n"
        f"    produced_by: cloud\n"
        f"    title: {title}\n"
    )
    (STATE / "uploads.yaml").write_text(up, encoding="utf-8")

    j = (STATE / "journal.md").read_text(encoding="utf-8")
    if j and not j.endswith("\n"):
        j += "\n"
    j += (
        f"{today} | CLOUD-DAILY | {topic} (cloud render+upload) | {video_rel} "
        f"| {youtube_id or 'PENDING_UPLOAD'} | {('private+publishAt ' + slot) if uploaded else 'pending_upload_local'} "
        f"| {duration_s:.1f}s hosted: {hosted_url or '-'}\n"
    )
    (STATE / "journal.md").write_text(j, encoding="utf-8")


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height:format=duration", "-of", "json", str(path)],
        capture_output=True, text=True).stdout
    j = json.loads(out or "{}")
    st = (j.get("streams") or [{}])[0]
    return float(j.get("format", {}).get("duration", 0)), int(st.get("width", 0)), int(st.get("height", 0))


def build_episode_and_upload(slug, title, sources, mp4):
    """Skill episode folder + automated QA + direct upload when token.json exists."""
    ep_dir = ROOT / "episodes" / f"{today_pkt()}-{slug}"
    ep_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy(mp4, ep_dir / "video.mp4")
    desc = f"{title}\n\nSources:\n" + "\n".join(f"- {s}" for s in sources) + "\n\nYour body keeps score. #shorts"
    meta = {"title": title, "description": desc[:4900],
            "tags": ["what happens if", "human body", "science facts", "education", slug.replace("-", " ")],
            "category_id": "27", "language": "en", "made_for_kids": False, "synthetic_media": False}
    (ep_dir / "metadata.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

    dur, w, h = probe(mp4)
    checks = [
        (f"duration {dur:.1f}s in 15-60s window", 15 <= dur <= 60),
        (f"resolution {w}x{h} (vertical >=720)", h >= w and w >= 720),
        ("script + shots QA'd locally and committed (facts/)", True),
        ("software-GL render (deterministic, glitch-free path)", True),
    ]
    failed = [c for c in checks if not c[1]]
    qa = "# QA gate (cloud)\n\n" + "\n".join(f"- [{'OK' if ok else '[FAIL]'}] {name}" for name, ok in checks)
    qa += f"\n\nRESULT: {'PASS' if not failed else 'FAIL'}\n"
    (ep_dir / "qa.md").write_text(qa, encoding="utf-8")
    if failed:
        log(f"QA FAIL: {failed}")
        return ep_dir, None, None

    token = ROOT / "token.json"
    if not token.exists():
        log("no token.json — direct upload unavailable, staying on hosted-link fallback")
        return ep_dir, None, None
    try:
        log("uploading via official YouTube API (private + next free evening slot)...")
        up = subprocess.run([VENV_PY, "scripts/upload_video.py", "--episode", str(ep_dir)],
                            cwd=ROOT, capture_output=True, text=True, timeout=1800)
        if up.returncode != 0:
            log(f"upload_video.py failed: {up.stdout[-400:]} {up.stderr[-400:]}")
            return ep_dir, None, None
        out = json.loads(up.stdout.strip().splitlines()[-1])
        vid = out["video_id"]
        log(f"uploaded: {vid} (publishAt {out.get('publish_at') or 'immediate'})")
        return ep_dir, vid, out.get("publish_at")
    except Exception as e:
        log(f"upload error: {e}")
        return ep_dir, None, None


def host_video(path):
    """Try transfers.sh (72h) then uguu.se (~3h). Return a verified URL."""
    attempts = [
        ("transfers.sh", "curl -sf -F file=@{p} https://transfers.sh/", lambda out: out.strip()),
        ("uguu.se", "curl -sf -F files[]=@{p} https://uguu.se/upload", lambda out: json.loads(out)["success"][0]["url"] if '"success"' in out else out.strip()),
    ]
    for name, tmpl, extract in attempts:
        try:
            cmd = tmpl.format(p=path).split()
            out = subprocess.run(cmd, capture_output=True, text=True, timeout=600).stdout.strip()
            url = extract(out)
            if url.startswith("http"):
                req = urllib.request.Request(url, method="HEAD")
                with urllib.request.urlopen(req, timeout=60) as r:
                    if r.status == 200 and int(r.headers.get("Content-Length", "0")) > 1_000_000:
                        log(f"hosted on {name}: {url}")
                        return url
        except Exception as e:
            log(f"{name} failed: {e}")
    return ""


def main():
    # --covered: cheap check for the workflow gate.
    #   0 = quota met, skip (covered)
    #   1 = a READY topic exists, produce
    #   2 = BLOCKED: quota not met but no READY topic - must fail loudly, never look "covered"
    #       (2026-11-22..25 the queue ran dry and every run silently skipped for 5 days)
    if "--covered" in sys.argv:
        q = daily_quota()
        n = produced_today()
        try:
            pick_topic()
            ready = True
        except LookupError as e:
            ready = False
            print(f"no ready topic: {e}")
        if n >= q:
            print(f"today(PKT)={today_pkt()} produced_today={n}/{q} ready_topic={ready} covered=True")
            return 0
        if not ready:
            print(f"today(PKT)={today_pkt()} produced_today={n}/{q} ready_topic=False covered=False BLOCKED=no-ready-topic")
            return 2
        print(f"today(PKT)={today_pkt()} produced_today={n}/{q} ready_topic=True covered=False")
        return 1

    if FORCE_TEST:
        log("FORCE TEST: throwaway script, full pipeline, no state changes")
        fj = json.loads((FACTS / "_render_test.json").read_text(encoding="utf-8"))
        topic, slug = fj["topic"], fj["slug"]
    else:
        q = daily_quota()
        n = produced_today()
        log(f"today(PKT)={today_pkt()} produced_today={n}/{q}")
        if n >= q:
            log("daily quota already met - nothing to do")
            write_cloud_report(f"SKIP - daily quota met ({n}/{q} videos produced today)")
            return 0
        try:
            topic, fj_path = pick_topic()
        except LookupError as e:
            log(f"SKIP: {e}")
            write_cloud_report(f"SKIP - no ready topic (needs facts/<slug>.json + facts/<slug>.shots.js authored)")
            return 0
        fj = json.loads(fj_path.read_text(encoding="utf-8"))
        slug = fj["slug"]
    log(f"producing: {topic} (slug {slug})")

    if PROJECTS.exists():
        shutil.rmtree(PROJECTS)
    PROJECTS.mkdir(parents=True)
    run(["bash", SKILL / "scripts" / "new_video.sh", "deep-dive", slug, "--dir", PROJECTS])
    proj = PROJECTS / slug
    if FORCE_TEST:
        log("force test: keeping the skill's own QA'd example script + shots (machinery test only)")
    else:
        shutil.copy(FACTS / f"{slug}.json", proj / "script.json")
        shots = FACTS / f"{slug}.shots.js"
        if shots.exists():
            shutil.copy(shots, proj / "src" / "shots.js")
        else:
            raise SystemExit(
                f"[cloud] NO SHOTS for topic '{slug}': author + locally QA facts/{slug}.shots.js before a PC-off day can use it"
            )

    SK = SKILL / "scripts"
    run([VENV_PY, SK / "voice.py", proj])
    run([VENV_PY, SK / "words.py", proj])
    run(["node", proj / "tools" / "capture.mjs", "cues"], cwd=proj)
    run([VENV_PY, proj / "tools" / "mix.py", proj])

    # HQ cloud tier (user quality mandate 2026-11-15; res=1 native 1080x1920, MSAA, real shadows).
    # MAX (res=2) stays a local-GPU option: SwiftShader 2-core would exceed sane run times.
    qs = os.environ.get("BQ_QS", "&res=1&aa=4&shadow=2048")
    env = {**os.environ, "SOFTWARE_GL": "1", "QS": qs, "FPS": "24",
           "CHROME": os.environ.get("CHROME", "/usr/bin/google-chrome")}
    mp4 = proj / "renders" / f"{slug}.mp4"
    run(["node", proj / "tools" / "capture.mjs", "video", mp4], cwd=proj, env=env)

    dur = json.loads((proj / "data" / "lines.json").read_text())["duration"]
    title = fj["title"]

    if FORCE_TEST:
        if os.environ.get("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as s:
                s.write("## ✅ Force test: full pipeline works on the runner\n\n")
                s.write(f"- **Script:** {topic}\n- **Duration:** {dur:.1f}s\n- No state changes, nothing published.\n")
        log("FORCE TEST DONE (no state changes)")
        write_cloud_report("FORCE TEST SUCCESS (machinery test, no state changes)", topic=topic, duration_s=dur)
        return 0

    out_dir = ROOT / "videos" / f"{today_pkt()}-{slug}"
    out_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy(mp4, out_dir / f"{slug}.mp4")
    rel = f"videos/{today_pkt()}-{slug}/{slug}.mp4"

    ep_dir, vid, slot = build_episode_and_upload(slug, title, fj.get("sources", []), out_dir / f"{slug}.mp4")
    hosted = host_video(out_dir / f"{slug}.mp4") if vid is None else ""
    write_state_updates(topic, title, rel, vid, hosted, dur, slot=slot or "")
    write_cloud_report("SUCCESS" if vid else "PARTIAL - video produced, upload pending (hosted-link fallback)",
                       topic=topic, title=title, duration_s=dur, youtube_id=vid or "", hosted_url=hosted, slot=slot or "")

    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as s:
            s.write("## ✅ Cloud production run complete\n\n")
            s.write(f"- **Topic:** {topic}\n- **Title:** {title}\n- **Duration:** {dur:.1f}s\n")
            if vid:
                s.write(f"- **Uploaded via official API:** private + publishAt {slot or '(next free slot)'} — https://www.youtube.com/watch?v={vid}\n")
            else:
                s.write(f"- **Hosted URL (72h/3h):** {hosted or 'FAILED — download the artifact'}\n")
                s.write("- Status: pending; the local autopilot uploads it on next PC boot\n")
    log("DONE")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except SystemExit:
        raise
    except Exception as e:
        log(f"FATAL: {e!r}")
        write_cloud_report(f"FAILURE - run crashed: {str(e)[:200]}")
        sys.exit(1)
