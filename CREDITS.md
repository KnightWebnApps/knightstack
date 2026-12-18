# Credits

knightstack is a curation. Most skills are copied from the MIT-licensed projects below, then adapted. The exact upstream commit each is pinned to is in [`upstream.json`](upstream.json); [MAINTAINING.md](MAINTAINING.md) covers checking for and syncing updates. Each upstream license is in [`licenses/`](licenses/).

**Changes made to every copied skill:** a `## Next →` handoff was added at the end; references to `setup-matt-pocock-skills` were replaced with knightstack's built-in defaults; references to skills knightstack doesn't ship were removed or inlined.

## Matt Pocock — [mattpocock/skills](https://github.com/mattpocock/skills)

© 2026 Matt Pocock, MIT — [license](licenses/mattpocock-skills.txt)

| knightstack skill | Upstream path | Further changes |
|---|---|---|
| `grilling` | `skills/productivity/grilling` | One question at a time by default; rounds as a setting |
| `grill-me` | `skills/productivity/grill-me` | |
| `to-spec` | `skills/engineering/to-spec` | |
| `to-tickets` | `skills/engineering/to-tickets` | |
| `wayfinder` | `skills/engineering/wayfinder` | `domain-modeling` and `research` skill calls dropped |
| `implement` | `skills/engineering/implement` | Calls `ponytail` first; `deslop` after `review` |
| `implement-spec` | `skills/engineering/implement-spec` | Implementers call `ponytail`; `deslop` after `review` |
| `tdd` | `skills/engineering/tdd` | `codebase-design` call inlined |
| `prototype` | `skills/engineering/prototype` | |
| `diagnosing-bugs` | `skills/engineering/diagnosing-bugs` | |
| `review` | `skills/engineering/code-review` | Renamed from `code-review` |
| `pr` | `skills/engineering/pr` | Itself credits Dex Horthy / HumanLayer — see [`skills/pr/CREDITS.md`](skills/pr/CREDITS.md) |
| `handoff` | `skills/productivity/handoff` | |
| `knightstack/defaults/*` | `skills/engineering/setup-matt-pocock-skills/*.md` | Triage-surface sections dropped (no `triage` skill) |

## Theo Browne — [t3dotgg/tstack](https://github.com/t3dotgg/tstack)

© 2026 Theo Browne, MIT — [license](licenses/tstack.txt)

| knightstack skill | Upstream path | Further changes |
|---|---|---|
| `catch-up` | `skills/catch-up` | |
| `leaving-pr-comments` | `skills/leaving-pr-comments` | |
| `file-pr` | `skills/file-pr` | Description uses the `pr` template |
| `babysit-pr` | `skills/babysit-pr` | |
| `full-stop` | `skills/full-stop` | |
| `full-send` | `skills/full-send` | |
| `takeover` | `skills/takeover` | |

## pstack — [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude)

Port © 2026 Michael Denyer; original pstack © 2026 Lauren Tan ([cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)); `deslop` and `thermo-nuclear-review` © 2026 Cursor. All MIT — [pstack](licenses/pstack-claude.txt), [cursor-team-kit](licenses/pstack-cursor-team-kit.txt), [thermos](licenses/pstack-thermos.txt).

| knightstack skill | Upstream path | Further changes |
|---|---|---|
| `reframe` | `plugins/pstack/skills/reframe` | |
| `blast-radius` | `plugins/pstack/skills/blast-radius` | `how` / `why` companion note dropped |
| `deslop` | `plugins/pstack/skills/deslop` (from cursor-team-kit) | |
| `thermo-nuclear-review` | `plugins/pstack/skills/thermo-nuclear-review` (from thermos) | |
| `ketchup` | `plugins/pstack/skills/ketchup` | `/bro` voice reference inlined |

## Dietrich Gebert — [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)

© 2026 Dietrich Gebert, MIT — [license](licenses/ponytail.txt)

| knightstack skill | Upstream path | Further changes |
|---|---|---|
| `ponytail` | `skills/ponytail` | Core skill only; no hooks, statusline or sibling skills |

## Written for knightstack

`grill-my-idea`, `knightstack`, `change-my-setup`. `grill-my-idea` paraphrases frameworks from Alex Hormozi's *$100M Offers* and *$100M Leads* and Rob Fitzpatrick's *The Mom Test*; it does not reproduce their text.
