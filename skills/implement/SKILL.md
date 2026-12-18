---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

First call the Skill tool with "ponytail" and keep it on for the whole session: every change takes the laziest solution that works.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Call the Skill tool with "tdd" where possible, at pre-agreed seams.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the current branch.

Then call the Skill tool with "review" to review all commits made in this session, then with "deslop" on the same diff. Commit any fixes on top.

## Next →

Run `file-pr` (or `babysit-pr` if a PR already exists). Another ticket on the frontier? Run `implement` on it, or `implement-spec` for the rest of the graph.
