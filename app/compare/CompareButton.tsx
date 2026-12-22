"use client";
import Icon from "../components/Icon";
import { MAX_COMPARE, toggleCompare, useCompare } from "../lib/compare";
/** Adds or removes a computer from the side-by-side page. */
export default function CompareButton({ slug, name, className }: { slug: string; name: string; className: string }) {
  const picked = useCompare();
  const on = picked.includes(slug);
  const full = !on && picked.length >= MAX_COMPARE;
  return (
    <button type="button" className={on ? `${className} on` : className} aria-pressed={on} aria-label={`Compare ${name}`} disabled={full} title={full ? "You can compare three at a time" : undefined} onClick={() => toggleCompare(slug)}>
      {on && <Icon name="check" size={16} />}{on ? "Comparing" : "Compare"}
    </button>
  );
}
