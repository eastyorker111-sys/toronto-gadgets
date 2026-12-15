"use client";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { useLiveShop } from "../lib/useLiveShop";
import { DEPARTMENTS, catLabel, departmentOf, groupByModel } from "../lib/shop";
import Icon from "../components/Icon";
const SORTS = { featured: "Featured", low: "Price: low to high", high: "Price: high to low" } as const;
const CONDITIONS = ["All conditions", "New & open box", "Tested & used"] as const;
export default function ShopGrid() {
  const { items } = useLiveShop();
  const [dept, setDept] = useState("all");
  const [cat, setCat] = useState("All");
  const [cond, setCond] = useState<(typeof CONDITIONS)[number]>("All conditions");
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");
  const [q, setQ] = useState("");
  const depts = DEPARTMENTS.filter((d) => items.some((i) => departmentOf(i) === d.key));
  const current = DEPARTMENTS.find((d) => d.key === dept);
  const chips = current ? current.categories.filter((c) => items.some((i) => catLabel(i.category) === c)) : [];
  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = items.filter((p) =>
      (dept === "all" || departmentOf(p) === dept) &&
      (cat === "All" || catLabel(p.category) === cat) &&
      (cond === "All conditions" || (cond === "Tested & used" ? p.condition.startsWith("Tested") : !p.condition.startsWith("Tested"))) &&
      words.every((w) => `${p.name} ${p.specs.join(" ")} ${catLabel(p.category)}`.toLowerCase().includes(w)));
    const g = groupByModel(list);
    const lead = (x: (typeof g)[0]) => x.items[0];
    const inStockFirst = (a: (typeof g)[0], b: (typeof g)[0]) => Number(!lead(a).stock) - Number(!lead(b).stock);
    const deptOrder = (a: (typeof g)[0], b: (typeof g)[0]) => DEPARTMENTS.findIndex((d) => d.key === departmentOf(lead(a))) - DEPARTMENTS.findIndex((d) => d.key === departmentOf(lead(b)));
    if (sort === "low") return g.sort((a, b) => inStockFirst(a, b) || lead(a).price - lead(b).price);
    if (sort === "high") return g.sort((a, b) => inStockFirst(a, b) || lead(b).price - lead(a).price);
    return g.sort((a, b) => inStockFirst(a, b) || deptOrder(a, b));
  }, [items, dept, cat, cond, sort, q]);
  const pick = (k: string) => { setDept(k); setCat("All"); };
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("dept");
    if (d && DEPARTMENTS.some((x) => x.key === d)) setDept(d);
  }, []);
  return (
    <>
      <div className="shell shop-depts" role="group" aria-label="Department">
        <button type="button" className={dept === "all" ? "on" : ""} aria-pressed={dept === "all"} onClick={() => pick("all")}>Everything</button>
        {depts.map((d) => (
          <button key={d.key} type="button" className={d.key === dept ? "on" : ""} aria-pressed={d.key === dept} onClick={() => pick(d.key)}>{d.label}</button>
        ))}
      </div>
      {current && (
        <div className="shell shop-filters" role="group" aria-label="Category">
          <p className="dept-blurb">{current.blurb}</p>
          {["All", ...chips].map((c) => (
            <button key={c} type="button" className={c === cat ? "on" : ""} aria-pressed={c === cat} onClick={() => setCat(c)}>{c === "All" ? `All ${current.label.toLowerCase()}` : c}</button>
          ))}
        </div>
      )}
      <div className="shell shop-toolbar">
        <label className="shop-search"><Icon name="search" size={16} /><input type="search" placeholder="Search, e.g. ThinkPad, earbuds, USB-C" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" /></label>
        <div className="shop-selects">
          <span aria-live="polite">{groups.length} {groups.length === 1 ? "product" : "products"}</span>
          <select value={cond} onChange={(e) => setCond(e.target.value as typeof cond)} aria-label="Condition">{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort">{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
      </div>
      <section className="shell product-grid" aria-label="Products">
        {groups.map((g, i) => <ProductCard key={g.key} p={g.items[0]} options={g.items} priority={i < 4} />)}
        {!groups.length && <p className="shop-empty">Nothing matches yet. <a href="/contact?mode=custom">Tell us what you need</a> and we’ll find it.</p>}
      </section>
    </>
  );
}
