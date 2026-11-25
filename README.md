# Linkshelf

A tiny bookmarks app on Bun. It's the demo target for Marshal Factory V2: the factory opens pull requests against this repo.

```bash
bun install
bun run dev          # http://localhost:3000
bun test
bun run typecheck
bun run lint
```

API:

- `GET /api/links?tag=x`: list links, newest first
- `POST /api/links` with `{ "url", "title"?, "tags"? }`: add a link
- `DELETE /api/links/:id`: remove a link

Links live in memory and are gone on restart.

## Security

Please report security issues privately to the maintainer rather than opening a public issue.
