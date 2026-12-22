# The page

`zeus` opens the page in your browser: on your fleet when started in a followed folder or anywhere
beneath it, otherwise on the welcome page. It has three screens.

## Welcome

<div align="center">
<img src="media/welcome.png" alt="The welcome page: what Zeus is, a drawing of a fleet around its bolt with repositories up to date, behind, to push and not cloned, and the parent folders already followed on this machine — here ~/Projects, with its two workspaces" width="960">
</div>

What Zeus is, the folders already followed, and how to install it elsewhere. It is also the way
from one fleet to another: open a folder Zeus already follows, name another by its path, or set a
new one up.

## Choosing a folder

<div align="center">
<img src="media/setup.png" alt="Choosing a folder: this machine checked — git, the GitHub CLI, the account signed in, clones over SSH — then the parent folder, ~/Work, which will be created, then the accounts found, the user's own and one organization" width="960">
</div>

For a machine that has never seen Zeus: `git`, `gh`, the account signed in, how clones are fetched;
then the parent folder; then the accounts found. Zeus observes and says what to run
(`gh auth login`): it signs nobody in.

## The fleet

<div align="center">
<img src="media/workspace.png" alt="The acme workspace: five clones — two up to date, one of them with three modified files, one to push, two behind with their update button lit — and six repositories not cloned yet, each with its CI, open pull requests and issues, and a clone button" width="960">
</div>

In the header, Zeus's terminal and a window on driving the fleet from Claude; then one tab per
workspace, six figures that filter, the tools folded beneath them, and the table of repositories
grouped by folder — with “Update all” above it, and a code-atlas column where it is set up.

At the end, two folded lists: the other git folders found under the root — without a remote,
outside GitHub, from another account, not followed, no longer listed by GitHub — each with its
reason, and the archived repositories that are not cloned.

A large account is listed at once and detailed afterwards: the CI and pull requests of its
repositories that are not cloned arrive a few seconds later, without holding the page.

What “Update” does to a clone, and what it never does, is in [Updating a clone](updating.md). The
tools, the code-atlas score and the Claude Code memory badge are in
[Cross-project tools](tools.md).

## Zeus's terminal

A button at the top of the page, a window that comes up from the bottom. It shows what a tool
started from the page prints, opens the page that tool serves, and stops it.

It also keeps what the server itself did: its own lines, and each clone, update or installation
with the commands it ran and what they answered. It lives in the server's memory; what is over can
be closed.
