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

- `GET /api/links?tag=x&page=1&limit=20`: list links, newest first. `page` starts at 1, `limit` defaults to 20 (max 100). The `X-Total-Count` header holds the total number of matching links. Bad values get a 400.
- `POST /api/links` with `{ "url", "title"?, "tags"? }`: add a link
- `DELETE /api/links/:id`: remove a link

Links live in memory only, so they are lost on restart.
