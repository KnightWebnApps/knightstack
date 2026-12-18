---
name: knightstack
description: Entry point and stage map for the knightstack workflow. Looks at what already exists in the repo (idea brief, spec, tickets, branch, open PR) and tells the user which stage they are in and which skill to run next. Use when the user types /knightstack, asks "where am I", "what's next", "how do I use knightstack", or starts work in a repo without saying which stage.
---

# knightstack

knightstack is a seven-stage workflow. Every skill ends with a **Next →** line, so following the stack usually means running what the last skill named. This skill is for when you don't know where you are: a fresh repo, a cold branch, or coming back after a while.

## The map

| Stage | Question | Skills |
|---|---|---|
| **0 Validate** | Is it worth building? | `grill-my-idea` |
| **1 Think** | What exactly are we building? | `grill-me` (runs `grilling`), `reframe` |
| **2 Plan** | How do we break it down? | `to-spec`, `to-tickets`, `wayfinder` |
| **3 Build** | Make it work | `implement` (ponytail always on), `implement-spec`, `tdd`, `prototype`, `diagnosing-bugs`, `ponytail` |
| **4 Review** | Is it right? What could it break? | `review`, `deslop`, `blast-radius`, `thermo-nuclear-review` |
| **5 Ship** | Get it merged | `file-pr` (uses `pr`), `babysit-pr`, `full-stop`, `full-send` |
| **6 Resume** | Pick work back up | `catch-up`, `takeover`, `handoff`, `ketchup` |

Settings: `change-my-setup`. There is no setup step; the defaults in [`defaults/`](defaults/) apply until a repo overrides them.

## Find the stage

Look, don't ask. Read-only checks, in this order; the **first** match wins:

1. **Open PR for this branch** (`gh pr view` or the tracker doc) → Stage 5. Next: `babysit-pr`. If the PR is old or stale, `catch-up` instead.
2. **Commits ahead of the default branch, no PR** → Stage 4. Next: `review`, then `file-pr`.
3. **Open tickets ready for an agent** (the tracker's `ready-for-agent` label, or `.scratch/*/issues/` files not resolved) → Stage 3. Next: `implement-spec` for the whole graph, `implement` for one ticket.
4. **A spec without tickets** → Stage 2. Next: `to-tickets`.
5. **An open `wayfinder:map`** → Stage 2. Next: `wayfinder` to work its frontier.
6. **An idea brief** in `docs/ideas/` with verdict **Build** and no spec → Stage 1. Next: `grill-me` with that brief. Verdict **Test first** → remind the user of the test it names.
7. **Nothing** → ask one question: "Is this a new idea, or a change to something that already works?" New idea → `grill-my-idea`. A change → `grill-me`.

Also mention, without making it the main answer:
- Uncommitted changes from another session or person → `takeover`.
- A handoff document in the OS temp folder dated in the last few days → offer to read it.

## Answer

Reply in three lines or fewer:

> **Stage N: <name>.** <one line on what you found>.
> **Next →** `<skill>` <what it will do>.

Then stop and let the user run it (or say "go" for you to run it).
