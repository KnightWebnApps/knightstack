# knightstack

A curated coding workflow for AI agents: **validate the idea, think, plan, build, review, ship, resume.** It brings together the best skills from Matt Pocock, Theo Browne's tstack, pstack and ponytail, plus `grill-my-idea`, which checks whether an idea is worth building before any code gets written.

It's plain [Agent Skills](https://agentskills.io) (`SKILL.md` folders), so it works in Claude Code, Codex and any harness that reads them.

## Install and update

There's no setup step. After installing, run `/knightstack` in any repo and it tells you where you are.

**Claude Code**

```
/plugin marketplace add KnightWebnApps/knightstack
/plugin install knightstack@knightstack
```

Then turn on auto-update: `/plugin` → **Marketplaces** → **knightstack** → enable auto-update. Claude Code leaves auto-update off for every marketplace that isn't Anthropic's, and a marketplace can't switch it on for you. Without it, update by hand with `/plugin marketplace update knightstack`.

**Codex**

```bash
codex plugin marketplace add KnightWebnApps/knightstack
codex plugin add knightstack@knightstack
```

To update, run `codex plugin marketplace upgrade knightstack`, then `codex plugin add knightstack@knightstack` again.

**Cursor, Copilot, opencode, Gemini and other harnesses**

```bash
npx skills add KnightWebnApps/knightstack
npx skills update          # later, to update
```

knightstack has no version numbers. Every commit to `main` is the new version.

## The workflow

```
0 Validate ─► 1 Think ─► 2 Plan ─► 3 Build ─► 4 Review ─► 5 Ship
                                                             │
                     6 Resume ◄──────── (come back later) ◄──┘
```

| Stage | Question | Skills |
|---|---|---|
| **0 Validate** | Is it worth building? | `grill-my-idea` |
| **1 Think** | What exactly are we building? | `grill-me`, `grilling`, `reframe` |
| **2 Plan** | How do we break it down? | `to-spec`, `to-tickets`, `wayfinder` |
| **3 Build** | Make it work | `implement`, `implement-spec`, `tdd`, `prototype`, `diagnosing-bugs`, `ponytail` |
| **4 Review** | Is it right? What could it break? | `review`, `deslop`, `blast-radius`, `thermo-nuclear-review` |
| **5 Ship** | Get it merged | `file-pr`, `pr`, `babysit-pr`, `full-stop`, `full-send` |
| **6 Resume** | Pick work back up | `catch-up`, `leaving-pr-comments`, `takeover`, `handoff`, `ketchup` |
| **Meta** | | `knightstack`, `change-my-setup` |

Every skill ends with a **Next →** line naming the skill to run after it. When you're lost, `/knightstack` reads the repo (idea brief, spec, tickets, branch, PR) and tells you the stage and the next step.

### The stage strip (Claude Code)

In Claude Code the plugin also shows the current stage above the prompt, with the PR, ticket or spec behind it and the next skill to run:

```
○ Validate  ○ Think  ○ Plan  ○ Build  ○ Review  ● Ship
PR #12, checks pass  Next → babysit-pr
```

It uses the same read-only checks as `/knightstack`, through `git` and the `gh` CLI, and a knightstack skill you run moves it straight away. It reads GitHub issues and `.scratch/` tickets, not GitLab. `/stage` hides it or brings it back.

### The typical path

1. **`grill-my-idea`** interviews you one question at a time, using Hormozi's starving-crowd test, value equation, offer and Core Four lead channels, plus unit economics (LTV:CAC ≥ 3:1), competitors and the riskiest assumption. It checks your claims against the web. It ends with **Build / Test first / Kill** and a brief in `docs/ideas/`.
2. **`grill-me`** settles the design. (**`reframe`** helps if you don't know the right words for it yet.)
3. **`to-spec`** → **`to-tickets`** turn the design into a spec and vertical-slice tickets on your tracker. **`wayfinder`** is for work too big for one session.
4. **`implement`** builds one ticket with `ponytail` always on (the laziest solution that works), `tdd` at agreed seams, then runs `review` and `deslop` by itself. **`implement-spec`** builds the whole ticket graph with subagents.
5. **`blast-radius`** before risky changes and **`thermo-nuclear-review`** for security-sensitive ones.
6. **`file-pr`** files the PR, with the body written from the `pr` template. **`babysit-pr`** takes it through CI and review.
   - Say **"full stop"** and the agent runs unattended until the PR is ready. It never merges.
   - Say **"full send"** and it runs unattended through to the merge.
7. Later: **`catch-up`** revives an old PR or thread, **`takeover`** finishes someone else's work, **`handoff`** writes notes for the next session, and **`ketchup`** summarizes what happened during a long unattended run.

## Settings

Defaults, with no setup needed:

- **Tracker:** GitHub issues (or GitLab), or local markdown in `.scratch/` when there's no remote.
- **Labels:** `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`.
- **Domain docs:** `GLOSSARY.md` + `docs/adr/`.
- **Grilling:** one question at a time. Say "batch it" in any session to switch to rounds.

`change-my-setup` writes per-repo overrides to `docs/agents/`. The defaults live in [`skills/knightstack/defaults/`](skills/knightstack/defaults/).

## Credits

Built on MIT-licensed work by Matt Pocock, Theo Browne, Lauren Tan, Michael Denyer, Cursor and Dietrich Gebert. [CREDITS.md](CREDITS.md) lists where every skill comes from and what changed; [MAINTAINING.md](MAINTAINING.md) covers checking upstream for updates.

## License

[MIT](LICENSE)
