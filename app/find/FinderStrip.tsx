import Link from "next/link";
// @ts-ignore plain JS module shared with the tests
import { QUESTIONS } from "../../shop/specs.mjs";
/** Doorway to the laptop finder: answer the first question here, finish on /find. */
export default function FinderStrip() {
  return (
    <section className="find-strip" aria-labelledby="find-strip-h">
      <div><h2 id="find-strip-h">Find <em>your</em> laptop.</h2><p>Three taps to the ones that fit. What’s it for?</p></div>
      <nav aria-label="Find a laptop for">
        {(QUESTIONS.for.options as [string, string][]).map(([v, label]) => <Link key={v} href={`/find?for=${v}`}>{label}</Link>)}
      </nav>
    </section>
  );
}
