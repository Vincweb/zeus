# Command line

```sh
zeus [options]                    # opens the page
zeus <command> [arguments] [options]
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

A repository is named `owner/name`, or by its bare name when only one followed repository carries
it.

## Options

| Option               | Default                                       | What it does                                                         |
| -------------------- | --------------------------------------------- | -------------------------------------------------------------------- |
| `-r, --root <dir>`   | `ZEUS_ROOT`, else the folder holding `.zeus/` | the parent folder                                                    |
| `-p, --port <n>`     | `4900`, or the next free one                  | the page's port                                                      |
| `--host <host>`      | `127.0.0.1`                                   | the interface to listen on                                           |
| `--no-open`          |                                               | do not open the browser                                              |
| `--workspace <name>` |                                               | with `status`: one GitHub account only                               |
| `--json`             |                                               | with `status`: the whole document, for a script or an agent          |
| `--full`             |                                               | with `status`: also wait for the CI and pull requests of a large org |
| `--into <dir>`       | the folder of the account                     | with `clone`: another folder under the parent folder                 |
| `--repo <repo>`      |                                               | with `install`: the clone a project's tool goes into                 |
| `-h, --help`         |                                               | the help                                                             |
| `-v, --version`      |                                               | the version                                                          |

## Where the parent folder is found

Without `--root` or `ZEUS_ROOT`, Zeus walks up from the current folder to the one holding `.zeus/`,
the way git walks up to `.git`. A port asked for with `--port` is that port or nothing; the default
steps past a port that is busy.

`zeus mcp` starts from the folder of the Claude Code session (`CLAUDE_PROJECT_DIR`), and starts
even outside a parent folder: its tools then say what is missing, and take a `root` argument. See
[Working with Claude Code](claude-code.md).
