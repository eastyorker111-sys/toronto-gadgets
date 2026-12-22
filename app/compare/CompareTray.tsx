"use client";
import Link from "next/link";
import { setCompare, useCompare } from "../lib/compare";
/** Small bar that follows you around the shop once a computer is picked to compare. */
export default function CompareTray() {
  const picked = useCompare();
  if (!picked.length) return null;
  return (
    <div className="cmp-tray" role="region" aria-label="Compare">
      <span>{picked.length === 1 ? "Pick one more to compare" : `${picked.length} picked`}</span>
      <button type="button" className="linkish" onClick={() => setCompare([])}>Clear</button>
      <Link className="tg-btn light" href="/compare">Compare</Link>
    </div>
  );
}
