# Cutting a release

A release is a `v<version>` tag on `main`. Pushing it is the whole gesture: GitHub Actions builds,
creates the GitHub Release and publishes to npm.

## In one command

From a clean `main`, level with GitHub:

```sh
pnpm release patch            # 0.4.0 → 0.4.1 — or minor, major, or an exact 0.5.0
pnpm release patch --dry-run  # the same steps, shown instead of run
```

`pnpm release`:

1. refuses anything but a clean `main` level with `origin/main`, and a tag that already exists;
2. runs `pnpm check` and `pnpm format:check` (`--no-check` skips them: the workflow runs them
   again anyway);
3. writes the version in `package.json` and commits it as `chore(release): v<version>`;
4. tags that commit and pushes the commit and the tag together — both, or neither.

With no version asked (`pnpm release`), the one `package.json` already carries is tagged: for a
bump that came with a pull request.

Then follow the run in the
[Actions tab](https://github.com/Vincweb/zeus/actions/workflows/release.yml). The last releases
took about a minute to reach npm.

## What the tag starts

`.github/workflows/release.yml`, on any `v*` tag:

1. checks that the tag names the version in `package.json` — a tag pushed by hand under another
   number stops here, before anything is built;
2. runs `pnpm check`;
3. points the pictures and the links of the README at the tag's own files
   (`scripts/package-readme.sh`), in the tarball only: a package page does not resolve relative
   paths. CI runs the same script on a copy, so a path it would leave behind fails on the pull
   request;
4. packs the tarball and creates the GitHub Release with it, notes generated from the pull requests
   merged since the last one;
5. publishes to npm without a token (trusted publishing), with provenance.

The tarball attached to each release also runs without a registry: `npx <URL of the tarball>`.

## When it fails

- **The push is refused** (the network, a `main` that moved meanwhile): the commit and the tag
  exist on this machine only, and nothing is published. Once `main` is level again, send both:
  `git push --atomic origin main v<version>`.
- **Before the GitHub Release** (the tag check, `pnpm check`): nothing is published. Fix it on
  `main`, delete the tag (`git push origin :v<version>`, `git tag -d v<version>`), then run
  `pnpm release` with no argument: the version is already in `package.json`, and `patch` would
  skip a number.
- **At the npm step**: the GitHub Release exists, npm has nothing. Run the workflow again from the
  Actions tab — the release is left as it is, and the publication is retried.
- **After npm accepted it**: a published number is kept for good. The fix is the next patch.

## What it rests on

The package keeps the name `@vincweb/zeus`, on public npm. As that scope also serves private
packages on GitHub Packages, `publishConfig` pins the registry of the scope: without it,
`npm publish` and `pnpm publish` would send Zeus to the registry `~/.npmrc` gives `@vincweb`.

Trusted publishing is declared on npmjs.com, in the package settings, for user `Vincweb`,
repository `zeus` and workflow `release.yml`, with `npm publish` allowed — renaming any of the
three breaks it. Without that permission, npm only accepts `npm stage publish` from the workflow,
each version then waiting for an approval.

0.1.0 was published by hand; from 0.1.1 on, tags publish on their own.

## By hand

`npm login` — without `--scope`, which would rewrite the registry of `@vincweb` in `~/.npmrc` —
then `npm publish`. The workflow rewrites the relative paths of the README before packing; a
publication by hand has to do the same first (`scripts/package-readme.sh README.md Vincweb/zeus
v<version>`, not to be committed), or the package page shows no picture.
