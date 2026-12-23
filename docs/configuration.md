# The model and `.zeus/`

## One parent folder, nothing to sort

| What                        | Where it comes from                                                                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| your **workspaces**         | `gh`: your account, and every organization you belong to                                                        |
| the **repositories** of one | GitHub: the ones that account owns                                                                              |
| the **clones**              | a scan of the parent folder, each clone matched to its repository by its `origin` remote — never by folder name |
| where a **new clone** goes  | `<parent folder>/<account>/<repo>`: GitHub's own organization, mirrored on disk                                 |

So there is no second organization to keep aligned with the first: a repository of `acme` is in
the `acme` workspace, and if it is in the wrong place, that is fixed on GitHub. Existing clones do
not move — Zeus finds them wherever they are under the parent folder.

Clones are fetched over SSH when GitHub knows a key on the machine, over HTTPS otherwise — git
then borrows the login of `gh`. It is a fact of the machine: it is observed, and written in no
config.

## `.zeus/`

`zeus init` (or the page, the first time) puts a `.zeus/` folder at the root of the parent folder.
It **marks** the root: started in any folder beneath it, Zeus walks up to it, the way git walks up
to `.git`. No path is written anywhere, so the same folder works as it is on another machine.

It can stay empty. `.zeus/config.json`, optional, holds only what nobody else can know:

```json
{
  "hiddenOwners": ["a-very-large-org"],
  "followedRepos": { "another-org": ["the-one-project"] },
  "folders": { "ada": "perso" },
  "tools": [
    {
      "id": "my-tool",
      "scope": "repo",
      "run": "npx my-tool",
      "install": { "kind": "dev-dependency", "package": "my-tool" },
      "detect": { "dependency": "my-tool" }
    }
  ]
}
```

| Key               | What it holds                                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hiddenOwners`    | accounts `gh` sees and this folder leaves out. Also set from the page (“Followed accounts…”).                                                                                                      |
| `followedRepos`   | for an account whose repositories are not all followed, the ones that are. An account not named here is followed whole, repositories to come included. Also set from the page (“Followed repos…”). |
| `folders`         | the folder new clones of an account go to, when it is not the account's name.                                                                                                                      |
| `tools`           | cross-project tools on top of the default ones (Claude Code, code-atlas, claude-context-viewer); a tool that reuses the `id` of a default one replaces it. See [Cross-project tools](tools.md).    |
| `scanDepth`       | how many levels of folders the scan for clones goes down under the parent folder — from `1` to `6`, `3` by default.                                                                                |
| `includeArchived` | whether archived repositories that are not cloned are listed with the others — `false` by default: they stay in a folded list under the table.                                                     |
