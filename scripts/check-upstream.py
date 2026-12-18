"""Report which knightstack skills changed upstream since their pinned commit.

Usage: python scripts/check-upstream.py [--selftest]
Reads upstream.json. Set GITHUB_TOKEN (or GH_TOKEN) to avoid the 60-requests/hour anonymous limit.
Exit code: 0 = everything current, 1 = updates available, 2 = a check failed.
"""
import json, os, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def changed_skills(skills, filenames):
    """Map each skill whose upstream folder contains a changed file to those files."""
    out = {}
    for skill, path in skills.items():
        hits = [f for f in filenames if f.startswith(path.rstrip("/") + "/")]
        if hits:
            out[skill] = hits
    return out


def github(url):
    req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json", "User-Agent": "knightstack-check-upstream"})
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def main():
    sources = json.loads((ROOT / "upstream.json").read_text(encoding="utf-8"))
    status = 0
    for repo, src in sources.items():
        try:
            cmp = github(f"https://api.github.com/repos/{repo}/compare/{src['commit']}...HEAD")
        except urllib.error.HTTPError as e:
            print(f"{repo}: check failed ({e.code} {e.reason})")
            status = 2
            continue
        if cmp["ahead_by"] == 0:
            print(f"{repo}: current")
            continue
        files = [f["filename"] for f in cmp.get("files", [])]
        hits = changed_skills(src["skills"], files)
        head = cmp["commits"][-1]["sha"] if cmp.get("commits") else "HEAD"
        note = "  (file list truncated at 300: check the compare page)" if len(files) >= 300 else ""
        if not hits:
            print(f"{repo}: {cmp['ahead_by']} new commits, none touch our skills. Bump the pin to {head}{note}")
            continue
        status = max(status, 1)
        print(f"{repo}: {len(hits)} skill(s) changed in {cmp['ahead_by']} commits -> {head}{note}")
        print(f"  compare: {cmp['html_url']}")
        for skill, fs in hits.items():
            print(f"  - {skill}: {', '.join(f[len(src['skills'][skill]) + 1:] for f in fs)}")
    sys.exit(status)


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        s = {"tdd": "skills/engineering/tdd", "pr": "skills/engineering/pr"}
        assert changed_skills(s, ["skills/engineering/tdd/SKILL.md", "README.md"]) == {"tdd": ["skills/engineering/tdd/SKILL.md"]}
        assert changed_skills(s, ["skills/engineering/tdd-extra/SKILL.md"]) == {}, "prefix must stop at a folder boundary"
        assert changed_skills(s, []) == {}
        print("selftest ok")
    else:
        main()
