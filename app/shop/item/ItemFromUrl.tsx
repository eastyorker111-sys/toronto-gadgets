"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductDetail from "../ProductDetail";
import { useLiveShop } from "../../lib/useLiveShop";
export default function ItemFromUrl() {
  const { items, live } = useLiveShop();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(location.search).get("id")), []);
  const p = items.find((i) => i.id === id);
  if (p) return <ProductDetail initial={p} />;
  return <div className="shell shop-missing"><h1>{live || id === "" ? "This item isn’t available" : "Loading…"}</h1><p><Link href="/shop">Back to the shop ↗</Link></p></div>;
}
