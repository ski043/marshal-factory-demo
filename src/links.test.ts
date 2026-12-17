import { describe, expect, test } from "bun:test";
import { DuplicateLink, InvalidLink, LinkShelf } from "./links";

const fixedClock = () => new Date("2026-01-01T00:00:00Z");

describe("LinkShelf", () => {
  test("adds a link, defaulting the title to the hostname and normalizing tags", () => {
    const shelf = new LinkShelf(fixedClock);
    expect(shelf.add({ url: "https://bun.sh/docs", tags: [" Runtime", "runtime", ""] })).toEqual({
      id: 1,
      url: "https://bun.sh/docs",
      title: "bun.sh",
      tags: ["runtime"],
      createdAt: "2026-01-01T00:00:00.000Z",
    });
  });

  test("rejects anything that is not an http(s) URL", () => {
    const shelf = new LinkShelf();
    expect(() => shelf.add({ url: "not a url" })).toThrow(InvalidLink);
    expect(() => shelf.add({ url: "ftp://example.com" })).toThrow(InvalidLink);
  });

  test("rejects a URL already on the shelf, comparing normalized URLs", () => {
    const shelf = new LinkShelf();
    shelf.add({ url: "https://example.com" });
    expect(() => shelf.add({ url: "https://example.com/" })).toThrow(DuplicateLink);
    expect(() => shelf.add({ url: " https://example.com " })).toThrow(DuplicateLink);
    expect(shelf.list()).toHaveLength(1);
    expect(() => shelf.add({ url: "https://example.com/other" })).not.toThrow();
  });

  test("lists newest first and filters by tag", () => {
    const shelf = new LinkShelf();
    shelf.add({ url: "https://a.example", tags: ["x"] });
    shelf.add({ url: "https://b.example" });
    expect(shelf.list().map((l) => l.title)).toEqual(["b.example", "a.example"]);
    expect(shelf.list("X").map((l) => l.title)).toEqual(["a.example"]);
  });

  test("removes by id and reports whether anything was removed", () => {
    const shelf = new LinkShelf();
    const link = shelf.add({ url: "https://a.example" });
    expect(shelf.remove(link.id)).toBe(true);
    expect(shelf.remove(link.id)).toBe(false);
    expect(shelf.list()).toEqual([]);
  });
});
