# Maintaining knightstack

This is the workflow for developing knightstack itself. It is not shipped to people who install the stack.

## Check upstream for updates

Most skills are copies of upstream skills, each pinned to a commit in [`upstream.json`](upstream.json).

```bash
python scripts/check-upstream.py          # set GITHUB_TOKEN or GH_TOKEN to avoid rate limits
```

For each upstream repo it prints `current`, "new commits, none touch our skills" (just bump the pin), or the list of our skills whose upstream folder changed, with a compare link. Exit code `0` means everything is current, `1` means updates are available, `2` means a check failed.

A GitHub Action ([`.github/workflows/check-upstream.yml`](.github/workflows/check-upstream.yml)) runs it every Monday and opens or updates one issue labelled `upstream-updates` when something changed. Run it by hand before any release, or trigger the action from the Actions tab.

## Sync a changed skill

For each skill the check lists:

1. **Read the upstream diff** for that folder between the pinned commit and HEAD (the compare link, or `https://github.com/<repo>/compare/<pin>...<head>`).
2. **Decide**: take it, take part of it, or skip it. Skip changes that pull in a skill knightstack doesn't ship, or that undo a knightstack decision.
3. **Apply it by hand** to `skills/<skill>/`. Upstream files can't be copied straight over, because they'd overwrite knightstack's changes. Keep:
   - the `## Next →` section at the end
   - the tracker/labels setup sentence (it replaces upstream's `setup-matt-pocock-skills` line)
   - every change in that skill's row of [CREDITS.md](CREDITS.md)
4. **Check for new cross-references.** Search the new upstream text for skill calls (`Skill tool with "…"`, `` `some-skill` ``, `../other-skill/`). Each one must point at a skill knightstack ships, or be inlined or removed.
5. **Update the pin** in `upstream.json` to the new HEAD commit (one pin per repo, so sync every changed skill from that repo in the same pass, or note in the commit which ones you skipped).
6. **Update CREDITS.md** if the changes column for a skill changed.
7. **Rerun the check.** That repo should now say `current`.

## Add or remove a skill

- **Add from upstream:** copy the folder into `skills/`, add it to `upstream.json` and CREDITS.md, add a `## Next →` section, place it in a stage in the [README](README.md) table, in the `knightstack` skill's map and in `STAGE_OF` ([the stage strip](#the-stage-strip)).
- **Remove:** delete the folder and its entries in `upstream.json`, CREDITS.md, the README, the `knightstack` map and `STAGE_OF`. Then grep for references to it in other skills.
- **Write a new one:** add it under `skills/`, put it in the README table, the `knightstack` map and `STAGE_OF`, and list it under "Written for knightstack" in CREDITS.md.

## The stage strip

`hooks/` is a Claude Code mod that shows the current stage above the prompt. Two parts copy the `knightstack` skill, so change them together:

- `hooks/detect.ts` follows the skill's "Find the stage" list, in the same order.
- `STAGE_OF` in `hooks/register.tsx` follows its stage map. Adding, moving or removing a skill means updating it. Resume skills are left out because they move no stage.

Keep `"hooks": {}` in `.codex-plugin/plugin.json`. Codex can't run the mod, and without that line it reads `hooks/hooks.json` by default and warns that it can't parse it.

## Before committing

```bash
claude plugin validate . && claude plugin test .
python scripts/check-upstream.py --selftest
grep -rn -E 'setup-matt-pocock|code-review|domain-modeling|codebase-design' skills   # should print nothing
```

## Releasing

Every push to `main` is a release. None of the manifests has a `version` field, and that's on purpose:

- **Claude Code** uses the commit SHA as the version when `version` is missing. If one is set, users only get an update when it changes.
- **Codex** stores installs in a folder named after the version. With no version it refetches on `codex plugin add`.
- **`npx skills`** updates from the repo on `npx skills update`.

So don't add a `version` to `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` or `.codex-plugin/plugin.json`. If you ever do, it has to be bumped on every release, in every manifest.

Manifests: `.claude-plugin/` (Claude Code plugin + marketplace), `.codex-plugin/plugin.json` (Codex plugin), `.agents/plugins/marketplace.json` (Codex marketplace). `npx skills` needs no manifest: it finds `skills/*/SKILL.md`. Check the Claude side with `claude plugin validate .`.
