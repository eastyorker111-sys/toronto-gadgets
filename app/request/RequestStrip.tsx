// Doorway under the shop's products: tap the kind of device here, finish on /request.
import Link from "next/link";
// @ts-ignore plain JS module shared with the Worker
import { PICKS } from "../../shop/wanted.mjs";
export default function RequestStrip() {
  return (
    <section className="find-strip rq-strip" aria-labelledby="rq-strip-h">
      <div><h2 id="rq-strip-h">Don’t see it? <em>We’ll look for it.</em></h2><p>Pick the specs. We’ll email you when we find one.</p></div>
      <nav aria-label="Find it for me">
        {(PICKS.kind as [string, string][]).map(([v, label]) => <Link key={v} href={`/request?kind=${v}`}>{label}</Link>)}
      </nav>
    </section>
  );
}
