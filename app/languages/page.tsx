import type { Metadata } from "next";
import Link from "next/link";
import { LANG_PAGES } from "../data/languages";
import "../magazine.css";
import "../blog/guides.css";
import "./languages.css";

export const metadata: Metadata = {
  title: { absolute: "Toronto Gadgets in your language: repairs and tested laptops | Toronto Gadgets" },
  description: "Phone, laptop, Mac and desktop repairs and tested laptops in Toronto, explained in French, Chinese, Punjabi, Urdu, Hindi, Arabic, Tagalog, Spanish, Italian, Korean and more.",
  alternates: { canonical: "https://torontogadgets.com/languages" },
};

export default function LanguagesIndex() {
  return (
    <div className="mag gd lg">
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
          <h1>Toronto Gadgets in your language</h1>
          <p className="gd-dek">Repairs, upgrades and tested laptops, explained in French and the languages most spoken across Toronto and the GTA. We reply in English, Urdu, Arabic, Hindi and Punjabi.</p>
        </div>
        <div />
      </header>
      <section className="shell lg-index">
        {LANG_PAGES.map((l) => (
          <Link key={l.slug} href={`/languages/${l.slug}`} hrefLang={l.code}>
            <b lang={l.code} dir={l.dir}>{l.name}</b><span>{l.english}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
