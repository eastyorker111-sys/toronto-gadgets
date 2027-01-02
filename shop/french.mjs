// The laptop shop in Canadian French (/fr). Shared by the pages, the French Google feed and the tests.
// Google only accepts a French product list when the product page, cart and policies are in French too.
// Covers laptops, workstations and 2-in-1s. Words come from the listing's own facts, never guessed: a spec
// that can't be put in French is left out, and the English description isn't shown.
import { isLaptop, readSpecs } from "./specs.mjs";

export const SITE = "https://torontogadgets.com";
export const frenchItems = (items) => items.filter((i) => isLaptop(i) && i.price > 0);
export const frPath = (item) => `/fr/ordinateurs/${item.slug}`;

const decimals = (s) => s.replace(/(\d)\.(\d)(?=\d*″)/g, "$1,$2");
export const frName = (name) => decimals(name).replace(/\b2-in-1\b/gi, "2 en 1").replace(/(\d+)-inch\b/gi, "$1 po")
  .replace(/\((\d+)(?:st|nd|rd|th) Gen\)/gi, "($1e gén.)").replace(/\bPlatinum\b/g, "platine");

const WORDS = { black: "noir", platinum: "platine", silver: "argent", blue: "bleu", sandstone: "grès", "space grey": "gris cosmique", "with mouse": "souris incluse", "with keyboard": "clavier inclus", "intel graphics": "graphiques Intel", touch: "écran tactile" };
const ENGLISH = /\b(with|touch|black|white|cores|screen|gen|graphics|battery|keyboard|mouse|new|and|included|charger|free|box|setup|storage|memory|of|for)\b/i;
/** One spec in French, or "" when it isn't one we know how to say. */
export function frSpec(spec) {
  const known = WORDS[spec.toLowerCase()];
  if (known) return known;
  const s = decimals(spec)
    .replace(/(\d+) ?GB RAM\b/i, "$1 Go de RAM").replace(/(\d+) ?GB SSD\b/i, "SSD de $1 Go").replace(/(\d+) ?TB SSD\b/i, "SSD de $1 To")
    .replace(/(\d+) ?GB\b/g, "$1 Go").replace(/(\d+) ?TB\b/g, "$1 To")
    .replace(/\((\d+)(?:st|nd|rd|th) gen\)/i, "($1e gén.)").replace(/(\d+)(?:st|nd|rd|th) gen\b/i, "$1e gén.")
    .replace(/convertible touch\b/i, "tactile convertible").replace(/\btouch\b/i, "tactile").replace(/^model /i, "modèle ").replace(/ (\d+) x (\d+)/, " $1 × $2");
  return ENGLISH.test(s) ? "" : s;
}
export const frSpecs = (item) => item.specs.map(frSpec).filter(Boolean);

const GRADES = { Excellent: ["A", "Excellent", "Usagé, aspect proche du neuf. Aucune marque visible à bout de bras, écran propre, batterie à 80 % ou plus."], Good: ["B", "Bon", "Usagé, légères traces. Petites éraflures sur le couvercle ou le dessous, écran propre, batterie à 70 % ou plus."], Fair: ["C", "Passable", "Usagé, traces visibles, prix le plus bas. Rayures nettes ou touches lustrées, fonctionne à 100 %, batterie à 60 % ou plus."] };
/** Condition in French: { label, text, tested }. */
export function frCondition(condition) {
  const g = condition?.startsWith("Tested") && GRADES[/\((\w+)\)\s*$/.exec(condition)?.[1]];
  if (g) return { label: `Catégorie ${g[0]} · ${g[1]}`, text: `${g[2]} Entièrement testé. Le prix dépend de l’état.`, tested: true };
  if (condition === "Open box") return { label: "Boîte ouverte", text: "Boîte ouverte, appareil inutilisé ou à peine utilisé.", tested: false };
  return { label: "Neuf", text: "Scellé, jamais utilisé.", tested: false };
}

const KIND = { Workstations: "Station de travail portable", "2-in-1 & tablets": "Ordinateur 2 en 1" };
export const frKind = (item) => KIND[item.category] || "Ordinateur portable";
const USE = {
  Workstations: "Une station de travail portable pour la conception, la CAO, la 3D et les projets exigeants.",
  "2-in-1 & tablets": "Un ordinateur 2 en 1 à écran tactile, pour les études, le travail et les déplacements.",
};
export const frUse = (item) => USE[item.category] || "Un ordinateur portable professionnel pour les études, le bureau et la maison.";

/** Facts for the tiles and for Google: [label, value]. */
export function frFacts(item) {
  const s = readSpecs(item);
  const size = (n) => (n >= 1024 ? `${n / 1024} To` : `${n} Go`);
  return [
    ["Processeur", s.cpu ? frSpec(s.cpu) : ""],
    ["Mémoire", s.ram ? `${s.ram} Go de RAM` : ""],
    ["Stockage", s.storage ? `SSD de ${size(s.storage)}` : ""],
    ["Graphiques", s.graphics === "Built into the chip" ? "Intégrés à la puce" : s.graphics ? frSpec(s.graphics) : ""],
    ["Écran", s.screen ? `${String(s.screen).replace(".", ",")} po${s.touch ? ", tactile" : ""}` : ""],
  ].filter(([, v]) => v);
}
export function frTitle(item) {
  const c = frCondition(item.condition);
  const specs = frSpecs(item).slice(0, 3).join(", ");
  return [`${frKind(item)}${c.tested ? " usagé" + (frKind(item).startsWith("Station") ? "e" : "") : ""} ${frName(item.name)}`, specs, c.label].filter(Boolean).join(", ").slice(0, 150);
}
export const frNote = (item) => (item.photoNote ? "Photo à titre indicatif : elle montre un modèle semblable. Demandez-nous de vraies photos de cet appareil." : "");
export const frWarranty = "Garantie Toronto Gadgets de 15 jours : réparation, remplacement ou remboursement en cas de défaut majeur.";
export function frDescription(item) {
  const c = frCondition(item.condition);
  const specs = frSpecs(item);
  return [
    `${frName(item.name)}. ${frUse(item)}`, specs.length ? `Caractéristiques : ${specs.join(", ")}.` : "",
    `État : ${c.label}. ${c.text}`, frNote(item), frWarranty,
    "Livraison partout au Canada par Postes Canada, avec suivi, ou ramassage gratuit à Toronto.",
    "Vendu par Toronto Gadgets, un revendeur indépendant, non affilié à la marque.",
  ].filter(Boolean).join(" ").slice(0, 5000);
}
export const frHighlights = (item) => [
  frCondition(item.condition).tested ? "Testé à la main à Toronto avant d’être mis en vente" : "Vérifié par nous avant l’expédition",
  "Garantie Toronto Gadgets de 15 jours en cas de défaut majeur",
  "Livraison partout au Canada par Postes Canada, avec suivi",
  frSpecs(item).slice(0, 4).join(", "),
].filter(Boolean).map((h) => h.slice(0, 150));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** The French Google feed, made from the finished English one so that prices, stock, shipping and product
 * codes are always the same. Only the words and the link change. */
export function frenchFeed(xml, items) {
  const bySku = new Map(frenchItems(items).map((i) => [esc(i.sku || i.id), i]));
  const head = xml.slice(0, xml.indexOf("  <item>"))
    .replace(/<title>[^<]*<\/title>/, "<title>Toronto Gadgets, ordinateurs portables</title>")
    .replace(/<link>[^<]*<\/link>/, `<link>${SITE}/fr/ordinateurs</link>`)
    .replace(/<description>[^<]*<\/description>/, "<description>Ordinateurs portables usagés testés et neufs de Toronto Gadgets.</description>");
  const rows = (xml.match(/ {2}<item>[\s\S]*?<\/item>/g) || []).flatMap((row) => {
    const i = bySku.get(/<g:id>([^<]*)</.exec(row)?.[1]);
    if (!i) return [];
    const put = (tag, text) => (s) => s.replace(new RegExp(`<${tag}>[^<]*</${tag}>`), () => `<${tag}>${esc(text)}</${tag}>`);
    const facts = frFacts(i).map(([k, v]) => `    <g:product_detail><g:section_name>Caractéristiques</g:section_name><g:attribute_name>${k}</g:attribute_name><g:attribute_value>${esc(v)}</g:attribute_value></g:product_detail>\n`);
    const points = frHighlights(i).map((h) => `    <g:product_highlight>${esc(h)}</g:product_highlight>\n`);
    // English-only lines go out; French ones go in front of the shipping lines.
    const bare = row.replace(/ *<g:product_detail>[\s\S]*?<\/g:product_detail>\n?/g, "").replace(/ *<g:(product_highlight|promotion_id|short_title|custom_label_\d|structured_title|structured_description|color|question_and_answer)>[\s\S]*?<\/g:\1>\n?/g, "");
    return [[put("title", frTitle(i)), put("description", frDescription(i)), put("link", SITE + frPath(i)), put("g:product_type", "Ordinateurs portables")]
      .reduce((s, f) => f(s), bare)
      .replaceAll("<g:service>Canada Post tracked</g:service>", "<g:service>Postes Canada avec suivi</g:service>")
      .replace(/(<\/g:product_type>\n)/, (m) => m + facts.join("") + points.join(""))];
  });
  return `${head}${rows.join("\n")}\n</channel>\n</rss>\n`;
}

/** Keeps the French shop pages in the sitemap, one line each. */
export function sitemapWithFrench(sitemap, items, day) {
  const lines = sitemap.split("\n").filter((l) => !l.includes(`${SITE}/fr/`));
  const line = (path, pri) => `  <url><loc>${SITE}${path}</loc><lastmod>${day}</lastmod><changefreq>daily</changefreq><priority>${pri}</priority></url>`;
  lines.splice(lines.findIndex((l) => l.includes("</urlset>")), 0, line("/fr/ordinateurs", "0.8"), line("/fr/garantie", "0.3"), line("/fr/conditions", "0.3"), ...frenchItems(items).map((i) => line(frPath(i), "0.6")));
  return lines.join("\n");
}
