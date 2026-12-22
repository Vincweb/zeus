# Working with Claude Code

Zeus plugs into Claude Code as an MCP server: a session opened **on the parent folder**, or in a
clone beneath it, then knows the fleet, instead of rebuilding it with `git` and `gh`.

```sh
claude mcp add -s user zeus -- npx -y --@vincweb:registry=https://registry.npmjs.org @vincweb/zeus mcp
```

Type it anywhere: `-s user` declares Zeus for every session, in `~/.claude.json`, and leaves no
file in the parent folder. The registry is named on purpose: the command then works on any machine,
whatever its `~/.npmrc`. `zeus mcp` finds the root by walking up from the folder of the session
(`CLAUDE_PROJECT_DIR`) to `.zeus/`; opened elsewhere, the tools take a `root` argument. Until Zeus
is declared, the page gives the exact command. A `.mcp.json` in the parent folder (`-s project`) or
a server declared for that folder alone (`-s local`) counts too.

## The tools

| Tool             | What it answers                                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fleet`          | the followed repositories, one line each: workspace, path of the clone, state, changes in progress, CI, ready or not — per account (`workspace`) and filtered (`attention`, `behind`, `dirty`, `to-clone`, `claude-memory`…) |
| `repo`           | one repository in full, the problems in its Claude Code memory, and why its clone is not ready when it is not                                                                                                                |
| `home`           | the workspaces, where their new clones go, the tools in place, the other git folders                                                                                                                                         |
| `update`         | fetch then fast-forward — writes to disk                                                                                                                                                                                     |
| `clone`          | clones a repository in the folder of its account — writes to disk                                                                                                                                                            |
| `switch_default` | puts a clone with nothing uncommitted back on its default branch, then fast-forwards it — writes to disk                                                                                                                     |
| `audit`          | the first code-atlas audit of a clone with no score yet: records `.code-atlas/baseline.json` — writes to disk                                                                                                                |
| `install`        | installs a cross-project tool, in Claude Code, on the machine or in a clone — writes to disk                                                                                                                                 |

## Who does what

**Zeus says where and in what state**, Claude Code **opens the conversations**. The session of the
parent folder is the orchestrator; to work in a repository it opens a session on the `path` Zeus
gives it, which then loads that repository's `CLAUDE.md` and tools. Zeus starts no agent itself.

Do not put an orchestration `CLAUDE.md` at the root of the parent folder: it would be loaded in
the sessions of every project beneath it. A skill in `.claude/skills/` has no such flaw.
