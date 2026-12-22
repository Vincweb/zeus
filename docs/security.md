# Security

The page can run `git clone` and `git fetch`: it obeys only itself.

- The server listens on `127.0.0.1` and answers only to `localhost` (no DNS rebinding).
- An action is a `POST` of JSON, refused to any origin but the page.
- An action receives only an `owner/name` identifier: the URL and the path come from what the
  server itself read on GitHub and on disk. The destination of a clone is the folder of the
  account, an existing folder, or a few plain names checked one by one — always under the root.
- Leaving out or following an account only names accounts your `gh` listed.
- No shell, no prompt: a command that would ask for a password fails instead of waiting.
- Installing a tool names a tool and, at most, a repository: what runs is the recipe the server
  holds for that tool, in a clone it found itself.
- A tool started from the page runs without a shell or a stdin, in a process group of its own that
  is stopped with the server.
- The one exception to “no shell”: opening a tool in Terminal, in plain sight, on a line built
  from that same recipe; the folder and the words reach it as arguments, quoted by macOS.
- Zeus keeps no token, creates no repository and pushes nothing.
