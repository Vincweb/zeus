# Contributing

## Working on Zeus

```sh
pnpm install
pnpm dev --root ..     # API on :4900 with reload, page on :4901
pnpm check             # lint, types, tests, build
pnpm format            # Prettier — CI runs `pnpm format:check`
```

The same skeleton as [claude-context-viewer](https://github.com/Vincweb/claude-context-viewer)
and [code-atlas](https://github.com/Vincweb/code-atlas): Node's own `http` server without a
dependency, a React + Vite + Tailwind page, `tsup` for the CLI, `node:test` for the tests.

`CLAUDE.md` holds the model, the line Zeus does not cross, the layout of `src/` and the rules the
code keeps — worth reading before a first change, with or without an agent.

## Pictures

```sh
pnpm build && pnpm readme:images   # docs/media, from the invented fleet (needs Chrome)
pnpm app:icons                     # the icons the page is installed with (needs Chrome)
```

The pictures come from `scripts/readme-images.ts`: the built Zeus, run for real in a throwaway
home over real git clones, with a stand-in for `gh` that answers from `scripts/demo-fleet.ts` —
no account or repository of that fleet is real, and nothing reaches GitHub. A picture is never
taken against a real fleet.

## Ideas and problems

An idea for later, or a flaw noticed in passing, is a
[GitHub issue](https://github.com/Vincweb/zeus/issues) — not a TODO in the code. The repository is
public: describe the problem with an invented fleet, without the accounts, repositories or figures
of a real one.

## Releasing

`pnpm release patch` — see [Cutting a release](docs/releasing.md).
