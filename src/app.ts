import { DuplicateLink, InvalidLink, LinkShelf, type NewLink } from "./links";
import { renderPage } from "./page";

const json = (body: unknown, status = 200) => Response.json(body, { status });

export function createApp(shelf = new LinkShelf()) {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);

    if (url.pathname === "/" && req.method === "GET") {
      return new Response(renderPage(shelf.list()), { headers: { "content-type": "text/html; charset=utf-8" } });
    }

    if (url.pathname === "/api/links" && req.method === "GET") {
      return json(shelf.list(url.searchParams.get("tag") ?? undefined));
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
