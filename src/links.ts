export type Link = { id: number; url: string; title: string; tags: string[]; createdAt: string };

export type NewLink = { url: string; title?: string; tags?: string[] };

export class InvalidLink extends Error {}

export class DuplicateLink extends Error {}

const normalizeTags = (tags: string[]) => [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))];

export function parseUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new InvalidLink(`not a URL: ${raw}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    throw new InvalidLink(`unsupported protocol: ${url.protocol}`);
  return url;
}

export class LinkShelf {
  private links: Link[] = [];
  private nextId = 1;

  constructor(private now: () => Date = () => new Date()) {}

  add(input: NewLink): Link {
    const url = parseUrl(input.url);
    if (this.links.some((l) => l.url === url.toString())) throw new DuplicateLink("already saved");
    const link: Link = {
      id: this.nextId++,
      url: url.toString(),
      title: input.title?.trim() || url.hostname,
      tags: normalizeTags(input.tags ?? []),
      createdAt: this.now().toISOString(),
    };
    this.links.push(link);
    return link;
  }

  list(tag?: string): Link[] {
    const newestFirst = [...this.links].reverse();
    return tag ? newestFirst.filter((l) => l.tags.includes(tag.toLowerCase())) : newestFirst;
  }

  remove(id: number): boolean {
    const before = this.links.length;
    this.links = this.links.filter((l) => l.id !== id);
    return this.links.length < before;
  }
}
