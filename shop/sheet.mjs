// Reads the first sheet of an Excel file (.xlsx) into plain tab-separated text, in the browser.
// An .xlsx file is a zip of small XML files; this reads only the two it needs.
const u16 = (v, i) => v.getUint16(i, true), u32 = (v, i) => v.getUint32(i, true);
const MAX = 20_000_000;

async function inflate(bytes) {
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const parts = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > MAX) throw new Error("too big"); parts.push(value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
/** { name: () => Promise<string> } for every file in the zip. */
function unzip(buffer) {
  const v = new DataView(buffer), files = {};
  let end = buffer.byteLength - 22;
  while (end >= 0 && u32(v, end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip");
  let p = u32(v, end + 16);
  for (let n = u16(v, end + 10); n > 0 && u32(v, p) === 0x02014b50; n--) {
    const method = u16(v, p + 10), size = u32(v, p + 20), nameLen = u16(v, p + 28), at = u32(v, p + 42);
    const name = new TextDecoder().decode(new Uint8Array(buffer, p + 46, nameLen));
    files[name] = async () => {
      const start = at + 30 + u16(v, at + 26) + u16(v, at + 28), raw = new Uint8Array(buffer, start, size);
      return new TextDecoder().decode(method === 8 ? await inflate(raw) : raw);
    };
    p += 46 + nameLen + u16(v, p + 30) + u16(v, p + 32);
  }
  return files;
}
const plain = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&amp;/g, "&");
const words = (xml) => plain([...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));
const column = (ref) => [...ref.replace(/\d+/g, "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

export async function sheetText(buffer) {
  const files = unzip(buffer), first = Object.keys(files).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.slice(19)) - parseInt(b.slice(19)))[0];
  if (!first) throw new Error("no sheet");
  const shared = files["xl/sharedStrings.xml"] ? [...(await files["xl/sharedStrings.xml"]()).matchAll(/<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g)].map((m) => words(m[1])) : [];
  const lines = [];
  for (const row of (await files[first]()).matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = [];
    for (const c of row[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /\br="([A-Z]+)\d+"/.exec(c[1])?.[1], type = /\bt="(\w+)"/.exec(c[1])?.[1], body = c[2] || "", v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] || "";
      const i = ref ? column(ref) : cells.length;
      if (i < 200) cells[i] = (type === "s" ? shared[Number(v)] || "" : type === "inlineStr" ? words(body) : plain(v)).replace(/[\t\r\n]+/g, " ").trim();
    }
    if (cells.some(Boolean)) lines.push(Array.from(cells, (c) => c || "").join("\t"));
  }
  return lines.join("\n");
}
