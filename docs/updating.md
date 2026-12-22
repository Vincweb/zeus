# Updating a clone

Updating runs `git fetch --prune`, then a fast-forward to the branch being followed — and only a
fast-forward. Never a merge, a rebase or a stash:

| The clone                         | What happens                          |
| --------------------------------- | ------------------------------------- |
| clean, behind                     | moved up to the remote branch         |
| tracked files modified            | fetched, the branch left where it was |
| local commits **and** remote ones | fetched, reported as diverged         |
| a branch that follows nothing     | fetched, nothing else                 |

Untracked files do not stand in the way: git itself refuses the fast-forward if they were about to
be overwritten.

## Back to the default branch

A clone that is not on its default branch shows “Back to main” under its branch: a fetch,
`git switch` to the branch GitHub names as default (or `origin/HEAD` until GitHub has said), then the
same fast-forward. It is only offered on a clone with nothing uncommitted, untracked files included,
and the branch it leaves keeps its commits.

## Reading writes nothing

Looking at a fleet fetches nothing and writes nothing. “Behind” is judged on the head commit of the
default branch as GitHub announces it, compared with what the clone already holds.
