import type { Link } from "./links";

const escapeHtml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function renderPage(links: Link[]): string {
  const items = links
    .map(
      (l) =>
        `<li><a href="${escapeHtml(l.url)}">${escapeHtml(l.title)}</a> ${l.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join(" ")}</li>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Linkshelf</title>
<style>body{font-family:system-ui;max-width:40rem;margin:3rem auto;padding:0 1rem}.tag{font-size:.75rem;background:#eee;border-radius:4px;padding:0 .3rem}</style>
</head>
<body>
<h1>Linkshelf</h1>
<ul>
${items || "<li>No links yet.</li>"}
</ul>
</body>
</html>`;
}
