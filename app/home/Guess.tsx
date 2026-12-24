"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { money, photo, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module shared with the tests
import { guessRound, guessScale, judge, torontoDay } from "../../shop/play.mjs";

type Verdict = { close: boolean; title: string; off: number };
const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-CA")}`;
/** Guess the price: five real items a day, the same five for everyone. */
export default function Guess() {
  const { items } = useLiveShop();
  // Starts from a fixed set so the page is the same on the server; the day's five load in the browser.
  const [seed, setSeed] = useState("start");
  const [round, setRound] = useState<ShopItem[]>(() => guessRound(items, "start"));
  const [at, setAt] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [told, setTold] = useState<Verdict | null>(null);
  const [marks, setMarks] = useState<boolean[]>([]);
  useEffect(() => setSeed(torontoDay()), []);
  // New prices or stock may arrive while the page is open: only swap the five before the first answer.
  useEffect(() => { if (!marks.length) setRound(guessRound(items, seed)); }, [items, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  if (round.length < 3) return null;
  const again = () => { setMarks([]); setAt(0); setTold(null); setGuess(null); setRound(guessRound(items, `${seed}-${Math.random()}`)); };
  const good = marks.filter(Boolean).length;
  const done = at >= round.length;
  const p = round[Math.min(at, round.length - 1)];
  const scale = guessScale(p), value = guess ?? scale.start, price = p.price / 100;
  const pct = (n: number) => `${Math.min(100, Math.max(0, ((n - scale.min) / (scale.max - scale.min)) * 100))}%`;
  const answer = () => { const v: Verdict = judge(p, value); setTold(v); setMarks([...marks, v.close]); };
  const next = () => { setAt(at + 1); setTold(null); setGuess(null); };
  return (
    <section className="guess" aria-labelledby="guess-h">
      <div className="shell">
        <div className="gtop">
          <h2 id="guess-h">Guess <em>the price.</em></h2>
          <ol className="dots" aria-label={`${marks.length} of ${round.length} answered`}>{round.map((x, i) => <li key={x.id} className={i < marks.length ? (marks[i] ? "hit" : "miss") : i === at ? "now" : ""} />)}</ol>
        </div>
        {done ? (
          <div className="gend">
            <p className="score" role="status">{good} of {round.length} close.</p>
            <p>{good === round.length ? "You know your tech." : good >= 3 ? "Good eye." : "Our prices surprise people."} Come back tomorrow for five new ones.</p>
            <ul>{round.map((x) => (
              <li key={x.id}><Link href={productHref(x)}><span className="im"><Image src={photo(x).src} width={300} height={300} alt="" sizes="150px" /></span><b>{x.name}</b><strong>{money(x.price)}</strong></Link></li>
            ))}</ul>
            <div className="acts"><button type="button" className="tg-btn light" onClick={again}>Play again</button><Link className="tg-btn line" href="/shop">Shop everything</Link></div>
          </div>
        ) : (
          <div className="gplay" key={p.id}>
            <div className="gpic"><Image src={photo(p).src} width={720} height={720} alt={p.name} sizes="(max-width:760px) 80vw, 460px" /></div>
            <div className="gask">
              <h3>{p.name}</h3>
              <p className="sp">{[p.condition.startsWith("Tested") ? `Tested & used, ${/\((\w+)\)/.exec(p.condition)?.[1] || ""}` : p.condition, ...p.specs.slice(0, 3)].filter(Boolean).join(" · ")}</p>
              <p className="big" aria-hidden="true">{told ? money(p.price) : dollars(value)}</p>
              <div className="slide">
                <input type="range" id="guess-range" aria-label="Your guess" aria-valuetext={dollars(value)} min={scale.min} max={scale.max} step={scale.step} value={value} disabled={!!told} onChange={(e) => setGuess(Number(e.target.value))} style={{ ["--at" as string]: pct(value) }} />
                {told && <span className="ours" style={{ left: pct(price) }} aria-hidden="true" />}
              </div>
              <p className="say" role="status">{told
                ? <><b>{told.title}</b> You said {dollars(value)}. Our price is {money(p.price)}{Math.abs(told.off) > scale.step ? `, ${dollars(Math.abs(told.off))} ${told.off > 0 ? "less" : "more"}` : ""}.</>
                : "What do you think it costs? Move the slider."}</p>
              <div className="acts">{told
                ? <><button type="button" className="tg-btn light" onClick={next}>{at + 1 < round.length ? "Next one" : "See my score"}</button><Link className="tg-btn line" href={productHref(p)}>See this one</Link></>
                : <button type="button" className="tg-btn light" onClick={answer}>Show me the price</button>}</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
