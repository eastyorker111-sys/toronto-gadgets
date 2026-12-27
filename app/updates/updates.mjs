// The rules for app/data/updates.json, and everything that is made from it outside the pages.
// Used by scripts/build-updates.mjs (every build) and test/updates.test.mjs.
export const SITE = "https://torontogadgets.com";
export const newestFirst = (list) => [...list].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export function checkUpdates(list, hasFile = () => true) {
  const bad = [];
  const seen = new Set();
  if (!Array.isArray(list) || !list.length) return ["updates.json needs at least one post"];
  list.forEach((u, i) => {
    const say = (m) => bad.push(`post ${i + 1} (${u.slug || "no slug"}): ${m}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u.slug || "")) say("slug must be lowercase words joined by hyphens");
    if (seen.has(u.slug)) say("slug is used twice");
    seen.add(u.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(u.date || "") || Number.isNaN(Date.parse(u.date))) say("date must look like 2026-12-27");
    if (u.updated && (Number.isNaN(Date.parse(u.updated)) || u.updated < u.date)) say("updated must be a date on or after date");
    if (!u.title) say("title is missing");
    if (!u.seoTitle || u.seoTitle.length > 60) say("seoTitle must be 1 to 60 characters");
    if (!u.description || u.description.length < 50 || u.description.length > 160) say("description must be 50 to 160 characters");
    if (!/^\/updates\/[a-z0-9-]+\.(jpg|png)$/.test(u.image || "")) say("image must be a jpg or png in /updates/");
    else if (!hasFile(u.image)) say(`picture not found: public${u.image}`);
    if (!u.alt || u.alt.length < 20) say("alt must say what the picture shows");
    if (!Array.isArray(u.text) || !u.text.length || u.text.some((p) => typeof p !== "string" || !p.trim())) say("text needs at least one paragraph");
    if (!u.link?.label || !/^\/[^/]/.test(u.link?.href || "")) say("link needs a label and a path on this site");
  });
  return bad;
}

const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const updateUrl = (u) => `${SITE}/updates/${u.slug}`;
export const changed = (u) => u.updated || u.date;

export function feedXml(list, sizes = {}) {
  const items = newestFirst(list).map((u) => `  <item>
    <title>${xml(u.title)}</title>
    <link>${u.url || updateUrl(u)}</link>
    <guid isPermaLink="true">${u.url || updateUrl(u)}</guid>
    <pubDate>${new Date(`${u.date}T12:00:00Z`).toUTCString()}</pubDate>
    <description>${xml(u.text.join(" "))}</description>
    <enclosure url="${SITE}${u.image}" length="${sizes[u.image] || 0}" type="image/${u.image.endsWith("png") ? "png" : "jpeg"}"/>
  </item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>Toronto Gadgets updates</title>
  <link>${SITE}/updates</link>
  <description>News and how-to guides from TG Toronto Gadgets: repairs, house calls and tested laptops in Toronto.</description>
  <language>en-ca</language>
  <atom:link href="${SITE}/updates.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>
`;
}

// Replaces the /updates lines in the sitemap and leaves every other line alone.
export function sitemapWithUpdates(sitemap, list) {
  const lines = sitemap.split("\n").filter((l) => !l.includes(`${SITE}/updates`));
  const end = lines.findIndex((l) => l.includes("</urlset>"));
  if (end < 0) throw new Error("sitemap.xml has no </urlset> line");
  const posts = newestFirst(list);
  const last = posts.map(changed).sort().at(-1);
  const line = (loc, date, freq, pri) => `  <url><loc>${loc}</loc><lastmod>${date}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
  lines.splice(end, 0, line(`${SITE}/updates`, last, "weekly", "0.7"), ...posts.map((u) => line(updateUrl(u), changed(u), "monthly", "0.7")));
  return lines.join("\n");
}

// Guides in app/data/guides.json go in the same feed (Pinterest and feed readers follow one address)
// and get their own sitemap lines, plus a line for each video page.
export const guideFeedItems = (guides) => guides.filter((g) => g.video).map((g) => ({ slug: g.slug, url: `${SITE}/blog/${g.slug}`, date: g.date, title: g.title, text: [g.description], image: `/guides/${g.slug}.jpg` }));
export function checkGuides(guides, hasFile = () => true) {
  const bad = [];
  const seen = new Set();
  for (const g of guides) {
    const say = (m) => bad.push(`guide ${g.slug || "no slug"}: ${m}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug || "")) say("slug must be lowercase words joined by hyphens");
    if (seen.has(g.slug)) say("slug is used twice");
    seen.add(g.slug);
    if (Number.isNaN(Date.parse(g.date))) say("date must look like 2026-12-27");
    if (!g.title || !g.quick || !g.sections?.length) say("title, quick and sections are needed");
    if (!g.seoTitle || g.seoTitle.length > 60) say("seoTitle must be 1 to 60 characters");
    if (!g.description || g.description.length < 50 || g.description.length > 160) say("description must be 50 to 160 characters");
    if (!hasFile(`/tg-cut/${g.cut}.webp`)) say(`picture not found: public/tg-cut/${g.cut}.webp`);
    if (g.video) for (const f of [`/guides/${g.slug}.jpg`, `/videos/${g.slug}.mp4`, `/videos/${g.slug}.jpg`]) if (!hasFile(f)) say(`missing public${f}: run node scripts/guide-media.mjs ${g.slug}`);
  }
  return bad;
}
// Language pages from app/data/language-guides.json: the language itself, its repair page (with the video) and its used laptop page.
export function sitemapWithLanguages(sitemap, langs) {
  const pages = langs.flatMap((l) => ["", "/repair", "/used-laptop"].map((p) => ({ l, p, loc: `${SITE}/languages/${l.slug}${p}` })));
  const mine = new Set(pages.map((x) => x.loc));
  const lines = sitemap.split("\n").filter((s) => !mine.has(s.match(/<loc>([^<]+)</)?.[1]));
  const video = (l) => `<video:video><video:thumbnail_loc>${SITE}/videos/repair-${l.slug}.jpg</video:thumbnail_loc><video:title>${xml(l.video.title)}</video:title><video:description>${xml(l.video.steps.join(". "))}</video:description><video:content_loc>${SITE}/videos/repair-${l.slug}.mp4</video:content_loc><video:publication_date>${l.date}</video:publication_date></video:video>`;
  lines.splice(lines.findIndex((s) => s.includes("</urlset>")), 0, ...pages.map(({ l, p, loc }) => `  <url><loc>${loc}</loc><lastmod>${l.updated || l.date}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>${p === "/repair" ? video(l) : ""}</url>`));
  return lines.join("\n");
}
export function sitemapWithGuides(sitemap, guides) {
  const mine = new Set([`${SITE}/videos`, ...guides.flatMap((g) => [`${SITE}/blog/${g.slug}`, `${SITE}/videos/${g.slug}`])]);
  const lines = sitemap.split("\n").filter((l) => !mine.has(l.match(/<loc>([^<]+)</)?.[1]));
  const end = lines.findIndex((l) => l.includes("</urlset>"));
  const line = (loc, date, extra = "") => `  <url><loc>${loc}</loc><lastmod>${date}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>${extra}</url>`;
  // Google's video sitemap tags: what the video is, where its picture and file are.
  const videoTags = (g) => `<video:video><video:thumbnail_loc>${SITE}/videos/${g.slug}.jpg</video:thumbnail_loc><video:title>${xml(g.video.title)}</video:title><video:description>${xml(`${g.topic ? `${g.topic}: ` : ""}${g.video.steps.join(". ")}.`)}</video:description><video:content_loc>${SITE}/videos/${g.slug}.mp4</video:content_loc><video:publication_date>${g.date}</video:publication_date></video:video>`;
  const vids = guides.filter((g) => g.video);
  lines.splice(end, 0, ...guides.map((g) => line(`${SITE}/blog/${g.slug}`, g.updated || g.date)),
    ...(vids.length ? [line(`${SITE}/videos`, vids.map((g) => g.date).sort().at(-1))] : []), ...vids.map((g) => line(`${SITE}/videos/${g.slug}`, g.updated || g.date, videoTags(g))));
  return lines.join("\n").replace(/<urlset(?![^>]*xmlns:video)/, '<urlset xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"');
}
