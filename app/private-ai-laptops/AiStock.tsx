"use client";
// Laptops in stock that can run AI models on their own, grouped by memory and graphics memory.
import Link from "next/link";
import { useLiveShop } from "../lib/useLiveShop";
import { Group, type Fit } from "../software/SoftwareStock";
// @ts-ignore plain JS module shared with the tests
import { aiGroups } from "../../shop/work-laptops.mjs";

export default function AiStock() {
  const { items } = useLiveShop();
  const g = aiGroups(items) as Record<"strong" | "mid" | "small" | "slow" | "ask", Fit[]>;
  const ready = g.strong.length + g.mid.length + g.small.length + g.slow.length;
  return (
    <div id="stock">
      <Group title="Our first choice for private AI" list={g.strong} note="32 GB of memory or more, and a graphics card with at least 8 GB of its own. Models that fit on the card answer much faster than on the processor." />
      <Group title="Good for medium models" list={g.mid} note="32 GB or more, with a 4 GB graphics card. Medium models fit in memory. The card helps with part of the work and the processor does the rest, so expect to wait longer for answers." />
      <Group title="For small models" list={g.small} note="16 GB with a graphics card. Fine for short letters and summaries with a small model. Small models also make more mistakes." />
      <Group title="Enough memory, but slower" list={g.slow} note="These have 32 GB and no separate graphics card. Medium models can load, but the processor does all the work. Good for trying it out, not for long files all day." closed={ready > g.slow.length} />
      <Group title="Ask us about these" list={g.ask} note="They have the memory, but the listing doesn't name the graphics card or its size. Ask and we'll look at the laptop itself." closed={ready > 0} />
      {ready + g.ask.length === 0 && <p className="shell us-empty">Nothing here fits today. <Link href="/request?kind=laptop">Tell us what you need</Link> and we&apos;ll look for it.</p>}
    </div>
  );
}
