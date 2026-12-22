# Getting started

## What you need

- Node 20 or newer;
- `git`;
- [`gh`](https://cli.github.com), GitHub's command line, signed in to your account
  (`gh auth login`).

Zeus has no runtime dependency and keeps no token: it sees exactly what your `gh` login may see.

On macOS, with Homebrew, three commands take a machine from nothing to your fleet:

```sh
brew install node git gh     # the prerequisites
gh auth login                # once per machine
npx @vincweb/zeus            # in your projects folder, or anywhere: the page guides you
```

Elsewhere, the prerequisites are at [nodejs.org](https://nodejs.org),
[git-scm.com](https://git-scm.com) and [cli.github.com](https://cli.github.com).

## Run it

```sh
npx @vincweb/zeus                  # run it once
npm install -g @vincweb/zeus       # or keep the `zeus` command around
```

Zeus serves `http://127.0.0.1:4900` and opens it in your browser: on your fleet when started in a
followed folder or anywhere beneath it, otherwise on a welcome page that takes you through choosing
one.

### When the command answers 404

An npm scope has one registry per machine. Where `~/.npmrc` sends `@vincweb` somewhere other than
npm — to GitHub Packages, for private packages — the commands above answer 404, and the registry
has to be named:

```sh
npx --@vincweb:registry=https://registry.npmjs.org @vincweb/zeus
```

## Choose the parent folder

Zeus asks for one thing: the folder your projects live in, or will. The page takes you through it
— this machine checked (`git`, `gh`, the account signed in, how clones are fetched), then the
parent folder, then the accounts found — and creates nothing before the last button. From a
terminal, `zeus init [dir]` does the same.

Either way the folder gets a `.zeus/` folder and nothing else: existing clones do not move, and
Zeus finds them wherever they are beneath it. What `.zeus/` is, and what its optional config may
hold, is in [The model and `.zeus/`](configuration.md).

## A new machine

Nothing to carry over: your repositories are on GitHub, and Zeus keeps nothing else. Install the
prerequisites, sign in with `gh`, start Zeus in the folder your projects will live in, and all that
is left is to clone — one repository at a time, or a whole account.

## Keep it at hand

Installed with `npm install -g @vincweb/zeus`, the `zeus` command opens your fleet from any folder
beneath the parent folder.

## The language

The page speaks English and French — a switch at the bottom of the page, remembered by the
browser, which follows the browser's language at first. The command line and the MCP server speak
English.

## Upgrading

Zeus checks its own version. When a later release is on npm, the page says so and shows the command
that takes it — `npm install -g @vincweb/zeus@latest` when npm installed it, the same `npx` asked
for `@latest` when npx fetched it. Zeus never replaces itself: the server keeps the version it
started with, so stop it and start it again. Run from a clone, it is that clone you update.
