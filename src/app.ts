import { DuplicateLink, InvalidLink, LinkShelf, type NewLink } from "./links";
import { renderPage } from "./page";

const json = (body: unknown, status = 200) => Response.json(body, { status });

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePositiveInt(raw: string | null, fallback: number): number | null {
  if (raw === null) return fallback;
  return /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : null;
}

export function createApp(shelf = new LinkShelf()) {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);

    if (url.pathname === "/" && req.method === "GET") {
      return new Response(renderPage(shelf.list()), { headers: { "content-type": "text/html; charset=utf-8" } });
    }

    if (url.pathname === "/api/links" && req.method === "GET") {
      const page = parsePositiveInt(url.searchParams.get("page"), 1);
      const limit = parsePositiveInt(url.searchParams.get("limit"), DEFAULT_LIMIT);
      if (page === null || limit === null || limit > MAX_LIMIT)
        return json({ error: `page and limit must be positive integers; limit <= ${MAX_LIMIT}` }, 400);
      const all = shelf.list(url.searchParams.get("tag") ?? undefined);
      const items = all.slice((page - 1) * limit, page * limit);
      return Response.json(items, { headers: { "X-Total-Count": String(all.length) } });
    }

    if (url.pathname === "/api/links" && req.method === "POST") {
      try {
        const body = (await req.json()) as NewLink;
        return json(shelf.add(body), 201);
      } catch (error) {
        if (error instanceof DuplicateLink) return json({ error: "already saved" }, 409);
        if (error instanceof InvalidLink || error instanceof SyntaxError) return json({ error: error.message }, 400);
        throw error;
      }
    }

    const match = url.pathname.match(/^\/api\/links\/(\d+)$/);
    if (match && req.method === "DELETE") {
      return shelf.remove(Number(match[1])) ? new Response(null, { status: 204 }) : json({ error: "not found" }, 404);
    }

    return json({ error: "not found" }, 404);
  };
}
