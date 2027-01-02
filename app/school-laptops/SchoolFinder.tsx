"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProgramFits from "./ProgramFits";
// @ts-ignore plain JS module shared with the tests
import { PROGRAMS, SCHOOLS, needRows } from "../../shop/school-programs.mjs";

type P = { slug: string; school: string; program: string; need: { storage?: number }; mac: string | null; tip: string };
const ALL = PROGRAMS as P[];
const SCHOOL = SCHOOLS as Record<string, { name: string; short: string }>;

export default function SchoolFinder() {
  const [slug, setSlug] = useState(ALL[0].slug);
  // Links like /school-laptops?program=<slug> open on that program.
  useEffect(() => {
    const want = new URLSearchParams(location.search).get("program");
    if (ALL.some((p) => p.slug === want)) setSlug(want!);
  }, []);
  const pick = (s: string) => { setSlug(s); history.replaceState(null, "", `/school-laptops?program=${s}`); };
  const p = ALL.find((x) => x.slug === slug)!;
  return (
    <div className="shell find-page">
      <section className="find-panel">
        <h1>A laptop that fits <em>your</em> program.</h1>
        <p className="lead">Many Ontario schools publish what your laptop needs. Pick yours and we’ll check our shelf against the list.</p>
        <fieldset>
          <legend>Your school</legend>
          {Object.entries(SCHOOL).map(([k, s]) => (
            <label key={k}><input type="radio" name="school" value={k} checked={p.school === k} onChange={() => pick(ALL.find((x) => x.school === k)!.slug)} /><span>{s.short}</span></label>
          ))}
        </fieldset>
        <div className="sl-pick">
          <label htmlFor="sl-program">Your program</label>
          <select id="sl-program" value={slug} onChange={(e) => pick(e.target.value)}>
            {ALL.filter((x) => x.school === p.school).map((x) => <option key={x.slug} value={x.slug}>{x.program}</option>)}
          </select>
        </div>
      </section>
      <section className="sl-list" aria-live="polite">
        <h2 className="sl-h">What {SCHOOL[p.school].short} asks for</h2>
        <p className="sl-sub">{p.program}. <Link href={`/school-laptops/${p.slug}`}>See the full list and where we read it</Link></p>
        <dl className="sl-need">{(needRows(p) as [string, string][]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <ProgramFits key={slug} need={p.need} />
    </div>
  );
}
