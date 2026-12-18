---
name: change-my-setup
description: Change knightstack's per-repo settings away from the defaults - issue tracker (GitHub, GitLab or local markdown), triage label names, domain-doc layout, and grilling pace (one question at a time or rounds). Use when the user says "change my setup", wants a different tracker or label names, wants grilling in rounds, or wants to undo a change.
disable-model-invocation: true
---

# Change my setup

knightstack has no setup step. Every skill uses the defaults in [`../knightstack/defaults/`](../knightstack/defaults/) unless the repo has an override file in `docs/agents/`. This skill writes, edits or deletes those overrides.

| Setting | Default | Override file |
|---|---|---|
| Issue tracker | GitHub if `git remote -v` points at github.com, GitLab if GitLab, else local markdown in `.scratch/` | `docs/agents/issue-tracker.md` |
| Triage labels | `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix` | `docs/agents/triage-labels.md` |
| Domain docs | One `GLOSSARY.md` + `docs/adr/` at the repo root | `docs/agents/domain.md` |
| Grilling pace | One question at a time | `docs/agents/grilling.md` |

## Process

1. **Show what's in effect.** For each setting, say whether the repo uses the default or an override, and what the value is. Read `git remote -v` and any existing `docs/agents/*.md`.
2. **Ask what to change**, one setting at a time, using the grilling pace rules. Recommend keeping the default unless the user has a reason.
3. **Write the override.** Copy the matching default file from `../knightstack/defaults/` to `docs/agents/`, then edit only what changed:
   - **Tracker**: copy `issue-tracker-github.md`, `issue-tracker-gitlab.md` or `issue-tracker-local.md` as `docs/agents/issue-tracker.md`.
   - **Labels**: edit the "Label in our tracker" column of `triage-labels.md`. On GitHub or GitLab, create any new label the tracker lacks (`gh label create` / `glab label create`).
   - **Domain docs**: switch to multi-context (a root `GLOSSARY-MAP.md` pointing at one `GLOSSARY.md` per context) only when the repo really has several bounded contexts.
   - **Grilling pace**: set `one at a time` or `rounds` in `grilling.md`.
4. **Back to default**: delete the override file. Skills fall back on their own.
5. **Show the diff** and let the user approve before writing. Don't commit unless asked.

Only write files for settings that differ from the default. A repo that matches the defaults has no `docs/agents/` files at all.

## Next →

Run `/knightstack` to carry on from where the repo is.
