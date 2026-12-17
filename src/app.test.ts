import { expect, test } from "bun:test";
import { createApp } from "./app";

const call = (app: ReturnType<typeof createApp>, path: string, init?: RequestInit) =>
  app(new Request(`http://local${path}`, init));

test("POST then GET round-trips a link, and the page escapes titles", async () => {
  const app = createApp();
  const created = await call(app, "/api/links", {
    method: "POST",
    body: JSON.stringify({ url: "https://example.com", title: "<b>hi</b>" }),
  });
  expect(created.status).toBe(201);

  const list = await (await call(app, "/api/links")).json();
  expect(list).toHaveLength(1);

  const page = await (await call(app, "/")).text();
  expect(page).toContain("&lt;b&gt;hi&lt;/b&gt;");
  expect(page).not.toContain("<b>hi</b>");
});

test("bad input is a 400, unknown ids are a 404", async () => {
  const app = createApp();
  expect((await call(app, "/api/links", { method: "POST", body: JSON.stringify({ url: "nope" }) })).status).toBe(400);
  expect((await call(app, "/api/links", { method: "POST", body: "{" })).status).toBe(400);
  expect((await call(app, "/api/links/99", { method: "DELETE" })).status).toBe(404);
});

test("saving a URL twice is a 409, even when only the trailing slash differs", async () => {
  const app = createApp();
  const post = (url: string) => call(app, "/api/links", { method: "POST", body: JSON.stringify({ url }) });
  expect((await post("https://example.com")).status).toBe(201);
  const dup = await post("https://example.com/");
  expect(dup.status).toBe(409);
  expect(await dup.json()).toEqual({ error: "already saved" });
  expect(await (await call(app, "/api/links")).json()).toHaveLength(1);
});
