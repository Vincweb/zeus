# The page

`zeus` opens the page in your browser: on your fleet when started in a followed folder or anywhere
beneath it, otherwise on the welcome page. It has three screens.

## Welcome

<div align="center">
<img src="media/welcome.png" alt="The welcome page: what Zeus is, a button that opens ~/Projects with a shortcut to each of its two accounts, a drawing of a fleet around its bolt with repositories up to date, behind, to push and not cloned, and the parent folders already followed on this machine — here ~/Projects, with its two workspaces" width="960">
</div>

What Zeus is, the folders already followed, and how to install it elsewhere. It is also the way
from one fleet to another: open a folder Zeus already follows, name another by its path, or set a
new one up.

The button under the pitch goes straight in. It opens the folder Zeus was started in, otherwise the
one this browser opened last, and so does Enter as long as nothing on the page has the focus. When
that folder holds several accounts, each has its own shortcut beside the button. With no folder to
open yet, the button leads to choosing one.

## Choosing a folder

<div align="center">
<img src="media/setup.png" alt="Choosing a folder: this machine checked — git, the GitHub CLI, the account signed in, clones over SSH — then the parent folder, ~/Work, which will be created, then the accounts found, the user's own and one organization" width="960">
</div>

For a machine that has never seen Zeus: `git`, `gh`, the account signed in, how clones are fetched;
then the parent folder; then the accounts found. Zeus observes and says what to run
(`gh auth login`): it signs nobody in.

## The fleet

<div align="center">
<img src="media/workspace.png" alt="The acme workspace, picked in the sidebar: four clones to handle — two behind with their update button, one with three modified files and a failing CI, one to push —, one up to date, and six repositories not cloned yet, folded behind a “Clone all…” button; underneath, the command that declares Zeus to Claude Code" width="960">
</div>

A sidebar leads around the fleet: one entry per workspace, then what the parent folder holds
besides its repositories — the tools, the other git folders — and Zeus's terminal. On a narrow
window the same entries sit in a band above the page.

At the top of the page: the search that narrows the table, when the fleet was read, “Refresh”, and
a window on driving the fleet from Claude. Then a sentence that says how many clones there are to
handle, six filters with their counts, and the table of repositories.

The table comes in three piles:

| Pile           | What is in it                                                                                                                  | On its line                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| To handle      | the clones that are behind GitHub or have diverged from it, hold uncommitted files or unpushed commits, or whose CI is failing | “Update all”                  |
| Up to date     | the clones with nothing to do                                                                                                  |                               |
| Not cloned yet | what is on GitHub and not on this machine — folded while there are clones to look at                                           | “Clone all…”, for one account |

What one click settles comes first among what is to handle. A row carries a button only where
there is something to do — “Update” on a clone that is behind, “Clone” on a repository that is not
there — and a code-atlas column shows where it is set up. A filter or a search unfolds whatever it
finds, and “Update all” and “Clone all…” act on what the table shows.

Where the table lacks the room — a small window, or the detail of a repository open beside it — it
keeps the name, the state, what GitHub says and the button, and leaves the rest to that detail.

Only a clone is ever “to handle”: there is nothing to do here about a repository that is not on
this machine, whatever its CI says — the “Failing CI” filter still finds it.

Under the table: the command that declares Zeus to Claude Code, until it is declared; then the
archived repositories that are not cloned, folded.

The tools and the other git folders are parts of the fleet of their own, one click away in the
sidebar, each with its own address (`&show=tools`, `&show=folders`). The other git folders are
those found under the root that are not the clone of a followed repository — without a remote,
outside GitHub, from another account, not followed, no longer listed by GitHub — each with its
reason. Zeus never touches them.

A large account is listed at once and detailed afterwards: the CI and pull requests of its
repositories that are not cloned arrive a few seconds later, without holding the page — and
without moving a row from one pile to another.

### The detail of a repository

<div align="center">
<img src="media/detail.png" alt="The storefront repository opened beside the list: behind by three commits, with its update button; then its clone — folder, branch, gap, changes —, what GitHub says — CI, pull requests, issues — and what code-atlas and Claude Code hold on it; the table, narrowed, keeps the name, the state, GitHub and the button" width="960">
</div>

A click on a row opens the repository beside the list, which stays in view and in reach; on a
narrow window it comes over the page. Its address says which one is open (`&repo=owner/name`), so
it can be kept or sent. `Esc` closes it.

At the top, the first thing there is to handle — behind, diverged, uncommitted files, commits to
push, a failing CI, or not cloned — in a sentence, with the button that settles it where there is
one. Then:

| Part       | What it says                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| Clone      | its folder, with a button that copies the path; its branch and what it follows; the gap; the changes |
| GitHub     | the CI and a link to its runs, the open pull requests and issues, the default branch                 |
| code-atlas | the recorded score, family by family — or “Audit”, where there is none yet                           |
| Claude     | whether a `CLAUDE.md` is there, and what claude-context-viewer finds in the memory                   |

“Back to main”, on a clone that is on another branch with nothing uncommitted, is there too. “Open
in Claude” opens a session of the Claude app on the folder of the clone — empty: nothing is
written in it, nothing is sent. Nothing here is asked again of GitHub or of the disk: the detail
is read from what the list already holds.

What “Update” does to a clone, and what it never does, is in [Updating a clone](updating.md). The
tools, the code-atlas score and the Claude Code memory badge are in
[Cross-project tools](tools.md).

## Zeus's terminal

A button at the foot of the sidebar, a panel held at the bottom of the page: the repositories stay
in view and in reach above it. It shows what a tool started from the page prints, opens the page
that tool serves, and stops it.

It also keeps what the server itself did: its own lines, and each clone, update or installation
with the commands it ran and what they answered. It lives in the server's memory; what is over can
be closed.

## The keyboard

<div align="center">
<img src="media/palette.png" alt="The command palette over the fleet, with “store” typed: the storefront repository, behind by three commits, and the actions on it — update, audit, open in Claude, see on GitHub, copy the path of the clone" width="960">
</div>

`⌘K` — `Ctrl+K` off a Mac — or the “Commands” button opens a palette over the page: one field for
a repository to open, an action on it, or something to do with the fleet. With nothing typed, it
offers what there is to handle first, and the actions on the repository the page is on. It does
nothing the page has no button for, and an action shows only where it has something to do.

A few single keys work on the page itself:

| Key     | What it does                                                                                       |
| ------- | -------------------------------------------------------------------------------------------------- |
| `/`     | puts the cursor in the search that narrows the table                                               |
| `J` `K` | next repository, previous repository: a mark moves from row to row — the detail follows, when open |
| `↵`     | opens the detail of the marked repository                                                          |
| `U`     | updates it, when it is behind                                                                      |
| `T`     | opens Zeus's terminal, or puts it away                                                             |
| `R`     | refreshes the fleet                                                                                |
| `Esc`   | closes the detail                                                                                  |
| `?`     | shows this list                                                                                    |

They count outside a field and while no window is open, never with a modifier and never held
down: what is typed in the search stays text.

## Language and theme

The end of the page holds its two settings, and so does the end of the welcome page. Both are
remembered in the browser, and nowhere else.

- **Language**: English or French. Without a choice, the page speaks the browser's language.
- **Theme**: as the system says, dark, or light. Without a choice the page follows the system,
  and changes with it; a chosen theme holds whatever the system says. The palette has it too:
  `⌘K`, then “theme”.
