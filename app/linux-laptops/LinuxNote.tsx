import Link from "next/link";
import type { ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the tests
import { linuxOf } from "../../shop/linux-ready.mjs";
import "./linux.css";

export type LinuxModel = { name: string; ubuntu: string; release: string; tested: string; redhat?: string; note?: string };

/** Short note on a product page, only for models on Ubuntu's certified list. */
export default function LinuxNote({ p }: { p: ShopItem }) {
  const m: LinuxModel | undefined = linuxOf(p);
  if (!m) return null;
  return (
    <section className="lx-note" aria-label="Linux">
      <h2>Thinking of Linux?</h2>
      <p>This model is on <a href={m.ubuntu} rel="noopener" target="_blank">Ubuntu&apos;s certified list</a> for Ubuntu {m.release}{m.redhat && <> and in <a href={m.redhat} rel="noopener" target="_blank">Red Hat&apos;s hardware catalogue</a></>}. Ubuntu tested one with {m.tested}, so parts in this one can differ. {m.note} It comes with Windows. Ask us before you order and we&apos;ll install Linux Mint instead. We don&apos;t give Linux support after that. <Link href="/linux-laptops">See all our Linux-ready laptops →</Link></p>
    </section>
  );
}
