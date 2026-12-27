"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import { useLiveShop } from "../lib/useLiveShop";
import { DEPARTMENTS, catLabel, departmentOf, grade, groupByModel, money, type ShopItem } from "../lib/shop";
import Icon from "../components/Icon";
import RequestForm from "../request/RequestForm";
// @ts-ignore plain JS module shared with the build scripts
import { brandOf } from "../../shop/google.mjs";

const SORTS = { featured: "Featured", low: "Price: low to high", high: "Price: high to low" } as const;
const GRADES = ["New", "Open box", "Grade A · Excellent", "Grade B · Good", "Grade C · Fair"];
/** Floating cut-outs shown on the department tabs. */
const TAB_ART: Record<string, string> = { computers: "p53", audio: "head2", accessories: "charge", phones: "watch" };
const brandName = (p: ShopItem) => brandOf(p.name) || (p.name.startsWith("MacBook") ? "Apple" : "");

export default function ShopGrid() {
  const { items } = useLiveShop();
  const [dept, setDept] = useState("all");
  const [cat, setCat] = useState("All");
  const [grades, setGrades] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);

  const params = useSearchParams();
  useEffect(() => {
    const d = params.get("dept");
    setDept(d && DEPARTMENTS.some((x) => x.key === d) ? d : "all");
    setCat("All"); setBrands([]); setMaxPrice(null);
    setQ(params.get("q") || "");
  }, [params]);

  const inDept = (p: ShopItem) => dept === "all" || departmentOf(p) === dept;
  const deptItems = items.filter(inDept);
  const current = DEPARTMENTS.find((d) => d.key === dept);
  const chips = current ? current.categories.filter((c) => items.some((i) => catLabel(i.category) === c)) : [];
  const brandCount = (b: string) => deptItems.filter((i) => brandName(i) === b).length;
  const allBrands = [...new Set(deptItems.map(brandName).filter(Boolean))].sort((a, b) => brandCount(b) - brandCount(a) || a.localeCompare(b));
  const [allB, setAllB] = useState(false);
  const shownBrands = allB ? allBrands : allBrands.slice(0, 8).concat(brands.filter((b) => allBrands.indexOf(b) >= 8));
  const top = Math.max(0, ...deptItems.map((i) => i.price));
  const cap = maxPrice ?? top;
  const count = (k: string) => groupByModel(items.filter((i) => k === "all" || departmentOf(i) === k)).length;

  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = items.filter((p) =>
      inDept(p) &&
      (cat === "All" || catLabel(p.category) === cat) &&
      (!grades.length || grades.includes(grade(p.condition).label)) &&
      (!brands.length || brands.includes(brandName(p))) &&
      p.price <= cap &&
      words.every((w) => `${p.name} ${p.specs.join(" ")} ${catLabel(p.category)}`.toLowerCase().includes(w)));
    const g = groupByModel(list);
    const lead = (x: (typeof g)[0]) => x.items[0];
    const inStockFirst = (a: (typeof g)[0], b: (typeof g)[0]) => Number(!lead(a).stock) - Number(!lead(b).stock);
    const deptOrder = (a: (typeof g)[0], b: (typeof g)[0]) => DEPARTMENTS.findIndex((d) => d.key === departmentOf(lead(a))) - DEPARTMENTS.findIndex((d) => d.key === departmentOf(lead(b)));
    if (sort === "low") return g.sort((a, b) => inStockFirst(a, b) || lead(a).price - lead(b).price);
    if (sort === "high") return g.sort((a, b) => inStockFirst(a, b) || lead(b).price - lead(a).price);
    // Featured: computers open with the everyday prices, not the big workstations.
    const cheapFirst = (a: (typeof g)[0], b: (typeof g)[0]) => (departmentOf(lead(a)) === "computers" && departmentOf(lead(b)) === "computers" ? lead(a).price - lead(b).price : 0);
    return g.sort((a, b) => inStockFirst(a, b) || deptOrder(a, b) || cheapFirst(a, b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, dept, cat, grades, brands, cap, sort, q]);

  const pick = (k: string) => {
    setDept(k); setCat("All"); setBrands([]); setMaxPrice(null);
    const url = k === "all" ? "/shop" : `/shop?dept=${k}`;
    history.replaceState(null, "", url);
  };
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const active = grades.length + brands.length + (maxPrice !== null ? 1 : 0) + (cat !== "All" ? 1 : 0);
  const clear = () => { setGrades([]); setBrands([]); setMaxPrice(null); setCat("All"); setQ(""); };

  const filters = (
    <>
      {chips.length > 1 && (
        <fieldset className="fg">
          <legend>Type</legend>
          {["All", ...chips].map((c) => (
            <label key={c}><input type="radio" name="cat" checked={c === cat} onChange={() => setCat(c)} /><span>{c === "All" ? `All ${current!.label.toLowerCase()}` : c}</span></label>
          ))}
        </fieldset>
      )}
      <fieldset className="fg">
        <legend>Condition</legend>
        {GRADES.filter((g) => deptItems.some((i) => grade(i.condition).label === g)).map((g) => (
          <label key={g}><input type="checkbox" checked={grades.includes(g)} onChange={() => toggle(grades, setGrades, g)} /><span>{g}</span></label>
        ))}
      </fieldset>
      {allBrands.length > 1 && (
        <fieldset className="fg">
          <legend>Brand</legend>
          {shownBrands.map((b) => (
            <label key={b}><input type="checkbox" checked={brands.includes(b)} onChange={() => toggle(brands, setBrands, b)} /><span>{b} <small>({brandCount(b)})</small></span></label>
          ))}
          {allBrands.length > 8 && <button type="button" className="more" onClick={() => setAllB(!allB)}>{allB ? "Show fewer" : `Show all ${allBrands.length} brands`}</button>}
        </fieldset>
      )}
      {top > 0 && (
        <fieldset className="fg">
          <legend>Price</legend>
          <label className="range"><span className="sr-only">Highest price</span>
            <input type="range" min={0} max={top} step={500} value={cap} onChange={(e) => setMaxPrice(Number(e.target.value) >= top ? null : Number(e.target.value))} />
          </label>
          <p className="rl"><span>Up to</span><b>{money(cap)}</b></p>
        </fieldset>
      )}
      {active > 0 && <button type="button" className="clear" onClick={clear}>Clear filters</button>}
    </>
  );

  return (
    <>
      <div className="shell tg-dtabs" role="group" aria-label="Department">
        {[{ key: "all", label: "Everything" }, ...DEPARTMENTS.filter((d) => count(d.key))].map((d) => (
          <button key={d.key} type="button" className={d.key === dept ? "on" : ""} aria-pressed={d.key === dept} onClick={() => pick(d.key)}>
            {TAB_ART[d.key] ? <Image src={`/tg-cut/${TAB_ART[d.key]}.webp`} alt="" width={120} height={120} /> : <b aria-hidden="true">All</b>}
            <span>{d.label}</span>
          </button>
        ))}
      </div>
      <div className="shell tg-shopbody">
        <aside className={drawer ? "tg-filters open" : "tg-filters"} aria-label="Filters">
          <div className="dh"><b>Filters</b><button type="button" onClick={() => setDrawer(false)} aria-label="Close filters">×</button></div>
          <label className="fsearch"><Icon name="search" size={16} /><span className="sr-only">Search the shop</span><input type="search" placeholder="Search, e.g. ThinkPad" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {filters}
          <button type="button" className="tg-btn show" onClick={() => setDrawer(false)}>Show results</button>
        </aside>
        <div>
          <div className="tg-bar">
            <span aria-live="polite">{q ? <>Results for “{q}”</> : groups.length ? "" : "No products match these filters."}</span>
            <label className="sort"><span className="sr-only">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
          </div>
          <h2 className="sr-only">Products</h2>
          <section className="tg-grid" aria-label="Products">
            {groups.map((g, i) => <ProductCard key={g.key} p={g.items[0]} options={g.items} priority={i < 3} />)}
            {!groups.length && (
              <div className="rq-none">
                <p>Nothing matches yet. <button type="button" className="linkish" onClick={clear}>Clear filters</button></p>
                <RequestForm model={q.trim().slice(0, 150)} title="Not here today? We’ll look for it." />
              </div>
            )}
          </section>
        </div>
      </div>
      <div className="tg-fbar">
        <button type="button" className="tg-btn ghost" onClick={() => setDrawer(true)}><Icon name="filter" size={18} /> Filter{active ? ` (${active})` : ""}</button>
        <label className="tg-btn ghost"><span className="sr-only">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
      </div>
      {drawer && <div className="tg-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </>
  );
}
