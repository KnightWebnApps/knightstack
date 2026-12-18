# knightstack: agent notes

This repo is a curated skill stack. `skills/` is what users install, plus `hooks/` (the stage strip) in Claude Code; everything else is for maintaining it.

- Developing the stack, syncing upstream changes, or adding/removing a skill: follow [MAINTAINING.md](MAINTAINING.md).
- "Check for updates" / "are the skills current": run `python scripts/check-upstream.py`, then follow the sync steps in MAINTAINING.md for anything it lists.
- Never overwrite a skill with its upstream file: knightstack's changes (listed per skill in CREDITS.md) must survive a sync.
