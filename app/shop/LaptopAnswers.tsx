import Link from "next/link";
import "./answers.css";
import { MODEL_GUIDES } from "../data/model-guides";
import type { ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the Google feed
import { laptopAnswers } from "../../shop/laptop-answers.mjs";

/** The same answers Google gets in the product feed (shop/laptop-answers.mjs). */
export default function LaptopAnswers({ item }: { item: ShopItem }) {
  const answers: { q: string; a: string }[] = laptopAnswers(item, MODEL_GUIDES);
  if (!answers.length) return null;
  return (
    <section className="pdp-answers" aria-labelledby="answers-title">
      <div>
        <h2 id="answers-title">Good questions, <em>straight answers.</em></h2>
        <p>Something else on your mind? <Link href="/contact">Ask us</Link>, we’re happy to help.</p>
      </div>
      <div className="faq-section">
        {answers.map((x, i) => <details key={x.q} open={i === 0}><summary>{x.q}</summary><p>{x.a}</p></details>)}
      </div>
    </section>
  );
}
