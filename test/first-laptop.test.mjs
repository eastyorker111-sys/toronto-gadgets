import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pages = JSON.parse(readFileSync("app/data/first-laptop.json", "utf8"));
const langs = [...readFileSync("app/data/languages.ts", "utf8").matchAll(/slug: "([^"]+)", code:/g)].map((m) => m[1]);
const sitemap = readFileSync("public/sitemap.xml", "utf8");

test("every site language has the guide, complete and in the sitemap once", () => {
  assert.deepEqual(pages.map((p) => p.slug).sort(), ["english", ...langs].sort());
  for (const p of pages) {
    assert.equal(p.qa.length, 7, p.slug); assert.equal(p.checks.length, 6, p.slug); assert.equal(p.words.length, 5, p.slug);
    for (const s of [p.title, p.description, p.h1, p.intro, p.checkH, p.wordsH, p.us, ...p.qa.flat(), ...p.checks, ...p.words]) assert.ok(s?.trim(), p.slug);
    const loc = `<loc>https://torontogadgets.com/first-laptop-canada${p.slug === "english" ? "" : `/${p.slug}`}</loc>`;
    assert.equal(sitemap.split(loc).length, 2, p.slug);
  }
});
test("the facts are the same in every language", () => {
  const latin = (s) => s.replace(/[٠-٩۰-۹০-৯]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d) + 1 || "۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 1 || "০১২৩৪৫৬৭৮৯".indexOf(d) + 1).replace(/.*/, (n) => String(n - 1)));
  for (const p of pages) {
    const a = p.qa.map((x) => latin(x[1]));
    assert.match(a[0], /100-240V/, p.slug); assert.match(a[0], /120/, p.slug);
    assert.match(a[1], /16/, p.slug); assert.match(a[1], /Windows 11/, p.slug);
    assert.match(a[3], /13/, p.slug); assert.match(latin(p.us), /15/, p.slug);
  }
});
