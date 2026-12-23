<div align="center">

<img src="docs/media/banner.png" alt="zeus" width="640">

**Follow and steer a fleet of git repositories.**

The repositories of your GitHub accounts and their clones on this machine: which are behind,
where uncommitted work is lying around, what CI says. Clone and update in one click, install the
tools your projects share — and hand the whole picture to Claude Code as an MCP server.

[![npm](https://img.shields.io/npm/v/@vincweb/zeus?style=flat-square&label=npm&labelColor=08090b&color=f2b01e)](https://www.npmjs.com/package/@vincweb/zeus)
[![release](https://img.shields.io/github/v/release/Vincweb/zeus?style=flat-square&label=release&labelColor=08090b&color=f2b01e)](https://github.com/Vincweb/zeus/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/Vincweb/zeus/ci.yml?branch=main&style=flat-square&label=CI&labelColor=08090b&color=f2b01e)](https://github.com/Vincweb/zeus/actions/workflows/ci.yml)
[![node](https://img.shields.io/badge/node-%E2%89%A5%2020-f2b01e?style=flat-square&labelColor=08090b)](https://github.com/Vincweb/zeus/blob/main/package.json)
[![runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-f2b01e?style=flat-square&labelColor=08090b)](https://github.com/Vincweb/zeus/blob/main/package.json)
[![license](https://img.shields.io/badge/license-MIT-f2b01e?style=flat-square&labelColor=08090b)](https://github.com/Vincweb/zeus/blob/main/LICENSE)

</div>

<br>

<div align="center">
<img src="docs/media/fleet.png" alt="The fleet of a parent folder: a sidebar with one entry per GitHub account, the tools, the other git folders and Zeus's terminal; a headline — 7 repos to handle, of 19 followed and 9 cloned on this machine —, six filters with their counts, and the table of repositories, what is to handle first: three clones behind with their update button, two with uncommitted changes, two to push" width="960">
</div>

<div align="center"><sup>Every picture here is taken against an invented fleet.</sup></div>

<br>

```sh
npx @vincweb/zeus            # open the page on your fleet
npx @vincweb/zeus status     # the same state, as a table in the terminal
```

## Why

git guards a repository. Nothing guards the thirty you have: the ones on your own account and the
ones of each organization you belong to, some cloned here, some never, a few weeks behind, one
holding work you forgot to commit. On a new machine it all starts over, from memory.

Zeus asks for one thing — **the parent folder** of your projects — and reads everything else where
it lives: your accounts from `gh`, your repositories from GitHub, your clones from a scan of that
folder. There is nothing to list and nothing to sort, so there is nothing to keep in step.

## What you get

- **The real state of every repository, touching nothing.** Behind GitHub, uncommitted changes,
  commits to push, CI, open pull requests, repositories never cloned, git folders nobody follows —
  one entry per GitHub account, what there is to handle at the top of the table, and each
  repository in full beside it. `⌘K` finds a repository or an action from anywhere.
- **Clone and update, straight ahead.** One repository or the whole fleet: a fetch, then a
  fast-forward wherever nothing stands in the way. Never a merge, a rebase or a stash.
- **Cross-project tools.** code-atlas, Claude Code plugins and your own: where each one is in
  place, and one click to install it — on the machine, in Claude Code, or in a clone.
- **The fleet, handed to Claude Code.** `zeus mcp` answers where the clones are and how they stand,
  so a session asks instead of looping over `git` and `gh`.
- **Local, and without a token.** The page answers this machine only, reads GitHub with your own
  `gh` login, and ships no runtime dependency.

## Quick start

You need Node 20 or newer, `git`, and [`gh`](https://cli.github.com) signed in to your account.
On macOS, with Homebrew:

```sh
brew install node git gh     # the prerequisites
gh auth login                # once per machine — Zeus keeps no token
npx @vincweb/zeus            # in your projects folder, or anywhere: the page guides you
```

Zeus serves `http://127.0.0.1:4900` and opens it in your browser: on your fleet when started in a
followed folder or anywhere beneath it, otherwise on a welcome page that takes you through
choosing one. To keep the `zeus` command around:

```sh
npm install -g @vincweb/zeus
```

An npm scope has one registry per machine. Where `~/.npmrc` sends `@vincweb` somewhere other than
npm — to GitHub Packages, for private packages — the commands above answer 404, and the registry
has to be named:

```sh
npx --@vincweb:registry=https://registry.npmjs.org @vincweb/zeus
```

## Commands

| Command                               | What it does                                                |
| ------------------------------------- | ----------------------------------------------------------- |
| `zeus`                                | opens the page: on your fleet, otherwise on the welcome     |
| `zeus init [dir]`                     | makes a folder the parent folder (`.zeus/`)                 |
| `zeus status [--workspace <account>]` | the state of every repository, as a table                   |
| `zeus status --json [--full]`         | the same as one document — for a script or an agent         |
| `zeus clone <repo> [--into <dir>]`    | clones a followed repository, in the folder of its account  |
| `zeus update <repo>…` / `--all`       | fetch, then fast-forward wherever nothing stands in the way |
| `zeus install <tool> [--repo <repo>]` | installs a cross-project tool                               |
| `zeus mcp`                            | serves the fleet to an agent (MCP, on stdio)                |

The options are in the [command line reference](docs/cli.md).

## With Claude Code

Zeus plugs into Claude Code as an MCP server: a session opened on the parent folder, or in a clone
beneath it, then knows the fleet instead of rebuilding it with `git` and `gh`.

```sh
claude mcp add -s user zeus -- npx -y --@vincweb:registry=https://registry.npmjs.org @vincweb/zeus mcp
```

Zeus says where and in what state; Claude Code opens the conversations. The tools and the way the
two fit together are in [Working with Claude Code](docs/claude-code.md).

## Documentation

| Page                                            | What it covers                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------ |
| [Getting started](docs/getting-started.md)      | prerequisites, first run, a new machine, keeping Zeus at hand, upgrading |
| [The page](docs/the-page.md)                    | the welcome page, the fleet, the detail of a repository, the keyboard    |
| [Command line](docs/cli.md)                     | every command and option                                                 |
| [The model and `.zeus/`](docs/configuration.md) | one parent folder, where each thing is read, the optional config         |
| [Cross-project tools](docs/tools.md)            | install recipes, detection, running a tool, code-atlas scores, versions  |
| [Working with Claude Code](docs/claude-code.md) | the MCP server, its tools, who does what                                 |
| [Updating a clone](docs/updating.md)            | what a click on “Update” does, and what it never does                    |
| [Security](docs/security.md)                    | what the page may do, and to whom it answers                             |
| [Contributing](CONTRIBUTING.md)                 | working on Zeus itself, and [cutting a release](docs/releasing.md)       |

## What Zeus does — and does not

Zeus is an **orchestrator**. The rule that draws the line:

> What can be computed by looking at **one repository** belongs to that repository's own tool
> ([code-atlas](https://github.com/Vincweb/code-atlas) for a TypeScript project).
> What takes **several repositories**, or is not about the code, belongs to Zeus.

So Zeus knows which repositories exist, where their clones are, whether they are behind, what CI
says, which tools are in place. It reads neither lockfiles nor code: a score, outdated
dependencies, an audit — code-atlas computes them, and Zeus gathers them.

## Next

- what is not on GitHub yet: stashes, local branches with no remote, clones with no GitHub remote;
- the services around the repositories: deployments, quotas.

## License

MIT
