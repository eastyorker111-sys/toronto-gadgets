import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <section className="shell lost">
      <h1>We can’t find that page.</h1>
      <p>It may have moved, or the item is gone.</p>
      <div><Link className="tg-btn" href="/shop">Shop now</Link><Link className="tg-btn ghost" href="/contact">Ask us</Link></div>
    </section>
  );
}
