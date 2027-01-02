"use client";
import { useEffect, useState } from "react";
import { money, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { MAX_PCS, USD_CAD, cleanCount, esuPerPc, quoteHref, replacements } from "../../shop/win10.mjs";

const usd = (n: number) => `US$${n.toLocaleString("en-CA")}`;
const cad = (usdAmount: number) => money(Math.round(usdAmount * USD_CAD.rate) * 100);

export default function Calculator({ hasQuotePage }: { hasQuotePage: boolean }) {
  const { items } = useLiveShop();
  const [typed, setTyped] = useState("10");
  const [through, setThrough] = useState(3);
  const [paid, setPaid] = useState(false);
  // /windows-10-cost?pcs=25 opens with that number.
  useEffect(() => {
    const n = new URLSearchParams(location.search).get("pcs");
    if (n) setTyped(String(cleanCount(n)));
  }, []);
  const count: number = cleanCount(typed);
  const pcs = `${count} PC${count === 1 ? "" : "s"}`;
  const until = through === 2 ? "October 2027" : "October 2028";
  const perPc: number = esuPerPc(through, paid);
  const keep = perPc * count;
  const { enough, from, total, picks } = replacements(items, count) as { enough: boolean; from: number | null; total: number; picks: { item: ShopItem; qty: number }[] };
  const gap = total - Math.round(keep * USD_CAD.rate) * 100;

  return (
    <div className="w10">
      <form className="w10-ask" onSubmit={(e) => e.preventDefault()}>
        <div className="w10-q">
          <label htmlFor="w10-n">How many Windows 10 PCs?</label>
          <div className="w10-step">
            <button type="button" aria-label="One less" disabled={count <= 1} onClick={() => setTyped(String(cleanCount(count - 1)))}>−</button>
            <input id="w10-n" type="number" inputMode="numeric" min={1} max={MAX_PCS} value={typed} onChange={(e) => setTyped(e.target.value)} onBlur={() => setTyped(String(count))} />
            <button type="button" aria-label="One more" disabled={count >= MAX_PCS} onClick={() => setTyped(String(cleanCount(count + 1)))}>+</button>
          </div>
        </div>
        <fieldset className="w10-q"><legend>Keep them safe until</legend>
          {([[2, "October 2027"], [3, "October 2028"]] as const).map(([v, l]) => <label key={v} className="w10-pill"><input type="radio" name="through" checked={through === v} onChange={() => setThrough(v)} /><span>{l}</span></label>)}
        </fieldset>
        <fieldset className="w10-q"><legend>Already paid Microsoft for year one?</legend>
          {([[false, "No"], [true, "Yes"]] as const).map(([v, l]) => <label key={l} className="w10-pill"><input type="radio" name="paid" checked={paid === v} onChange={() => setPaid(v)} /><span>{l}</span></label>)}
        </fieldset>
      </form>

      <div className="w10-two" aria-live="polite">
        <section className="w10-card">
          <h2>Keep Windows 10</h2>
          <p className="w10-sum">about {cad(keep)}</p>
          <p>{usd(keep)} to Microsoft for updates on {pcs} until {until}. That is {usd(perPc)} each.</p>
          <p>{through === 2 ? "After that, one more paid year is possible, at double the price." : "After that there are no more updates to buy, so you would still need new computers."}</p>
        </section>
        <section className="w10-card new">
          <h2>Replace them</h2>
          {enough ? <>
            <p className="w10-sum">{money(total)}</p>
            <p>{count === 1 ? "A Windows 11 laptop" : `${count} Windows 11 laptops`} we have in stock today with 16 GB memory or more{count > 1 && <>, {money(Math.round(total / count / 100) * 100)} each on average</>}.</p>
            <p>{count > 1 ? "This is our lowest-priced mix of models. Want them all the same? Say so in the quote and we’ll see what we can find." : "Tested by us, with a 15-day warranty."}</p>
          </> : <>
            <p className="w10-sum">{from ? <>from {money(from)} each</> : "Ask us"}</p>
            <p>{count === 1 ? "We don’t have one on the shelf today" : `${count} laptops is more than our shelf holds today`}, so we won’t guess a total. Send us the number and we’ll price it properly.</p>
          </>}
          <a className="mbtn c" href={quoteHref(count, enough ? picks : [], hasQuotePage)}>Get a quote for {count} →</a>
        </section>
      </div>

      {enough && <p className="w10-say">
        {gap > 0
          ? <>Until {until}, paying Microsoft costs about <b>{money(gap)} less</b>. {through === 2 ? "It buys you time, and the computers stay the same age." : "But you would have the same old computers at the end of it, and still need to replace them."}</>
          : <>Until {until}, new-to-you laptops cost about <b>{money(-gap)} less</b> than paying Microsoft, and you keep the laptops.</>}
      </p>}
      <p className="w10-fine">Before tax. Canadian dollars at the Bank of Canada rate for {USD_CAD.date} ({USD_CAD.rate}). Your Microsoft reseller sets the exact price in Canada.</p>
    </div>
  );
}
