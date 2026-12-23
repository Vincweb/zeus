# Cross-project tools

<div align="center">
<img src="media/tools.png" alt="The tools of a fleet, opened from the sidebar: each with where it stands on the machine and what a click does with it" width="960">
</div>

Zeus lists the tools that serve several projects, says where each is in place, and installs it in
one click. Three come by default — Claude Code, code-atlas and claude-context-viewer — and
`.zeus/config.json` adds yours (see [The model and `.zeus/`](configuration.md)).

## Install recipes

A tool has a `scope` and, for the click, an `install` recipe:

| Recipe                                                                                   | What a click runs                                                                                                | Where       |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------- |
| `{ "kind": "claude-plugin", "plugin": "name@marketplace", "marketplace": "owner/repo" }` | `claude plugin marketplace add …` then `claude plugin install …`                                                 | Claude Code |
| `{ "kind": "npm-global", "package": "name", "from": "npmjs" }`                           | `npm install -g name` — with `"from": "npmjs"`, from the public registry whatever `~/.npmrc` maps the scope to   | the machine |
| `{ "kind": "dev-dependency", "package": "name" }`                                        | the development dependency, added with the package manager **of the chosen repository** — bun, pnpm, yarn or npm | one clone   |
| `{ "kind": "claude-code" }`                                                              | nothing: its installer is shown to copy — `claude update` brings it up to date                                   | the machine |

`"from": "npmjs"` is for a package published on the public registry while `~/.npmrc` sends its
scope elsewhere — a scope often points at a private registry for other packages; the option holds
for that one command, and nothing is written. Zeus's own tools are declared so.

A recipe only names a package or a plugin, never a command: the forms are fixed, and a name
that is not just a name (`--registry=…`, `a; b`) is refused when the config is read. The page shows
the commands before running them, then what each one answered.

In a clone, the installation is refused when it has modified files — so that the addition stays
readable — and leaves `package.json` and the lockfile modified, to commit in that repository. An
`install` written as a plain string stays a command to copy.

## Detection

`detect` says how Zeus knows a tool is in place: `files` or `dependency` in a clone, `plugin` among
the plugins Claude Code has installed, `command` on the `PATH`.

## Running a tool

**“Run”** starts the tool under Zeus — the `detect.command` of a machine-wide tool, in the
parent folder; `npx <package>` for a project's tool, in a clone that depends on it — and
[Zeus's terminal](the-page.md#zeuss-terminal) shows what it prints, opens the page it serves, and
stops it. On macOS, the terminal icon opens it in Terminal instead.

Claude Code is not launched from its card: “Drive with Claude” opens a session in the app. The
line comes from the recipe — a `run` written in the config is only shown, to copy. Tools started
from the page stop with Zeus.

## The code-atlas score

Where code-atlas is set up, the list of repositories shows the score it **recorded** — its baseline,
`.code-atlas/baseline.json`, accepted on a given day — not a measure taken now. While code-atlas
runs under Zeus (“Run” on its card), that score is a link: it opens the clone in code-atlas's
page, at the address code-atlas announced.

A clone that is an npm project with no score yet gets “Audit” instead: Zeus runs
`code-atlas --update-baseline --skip-commands` there — what code-atlas's own page does at its first
analysis, static rules only — and the score shows once `.code-atlas/baseline.json` is written, a
file to commit. A recorded baseline is never replaced.

## The Claude Code memory badge

Where claude-context-viewer (0.5.0 or later) is installed, a clone whose Claude Code memory does not
add up — a `[[link]]` to a memory never written, a file missing from `MEMORY.md`, a frontmatter that
stops a file working — carries a badge with the count. Zeus asks the tool once per read
(`claude-context-viewer memory --all --json`) and checks nothing itself;
`claude-context-viewer memory <clone>` gives the detail.

## Later releases

For the tools of the machine and of Claude Code, Zeus also says whether a **later release** exists
— npm for a package, the marketplace's catalog on GitHub for a plugin — and updates them on a
click (`npm install -g name@latest`, `claude plugin update …`). A project's tool is left out: its
version is one of that project's dependencies.

Zeus checks its own version the same way — see [Upgrading](getting-started.md#upgrading).
