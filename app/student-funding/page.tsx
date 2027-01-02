import type { Metadata } from "next";
import Link from "next/link";
import Laptops from "./Laptops";
// @ts-ignore plain JS module shared with the tests
import { quoteHref } from "./eligible.mjs";
import "../magazine.css";
import "../blog/guides.css";
import "./funding.css";

const URL = "https://torontogadgets.com/student-funding";
const FORM = "https://osap.gov.on.ca/prdosapconsum/groups/forms/documents/forms/pocont1_107879.pdf";
const OSAP = "https://osap.gov.on.ca/OSAPPortal/en/A-ZListofAid/POCONT1_098083";
const TMU = "https://www.torontomu.ca/bswd/";
const TMU_QUOTE = "https://www.torontomu.ca/content/dam/accommodations/bswd-supplemental-forms/TMU_BSWD_Tech_Quote_Ex_Fall25.pdf";
const BROCK = "https://brocku.ca/health-wellness-accessibility/sas/bursary-funding/";
const NIPISSING = "https://www.nipissingu.ca/departments/student-development-and-services/accessibility-services/bswd-info";
const WATERLOO = "https://uwaterloo.ca/the-centre/awards-and-financial-aid/bursary-students-disabilities";

export const metadata: Metadata = {
  title: { absolute: "Laptop quotes for student disability funding in Ontario (BSWD) | Toronto Gadgets" },
  description: "Applying for Ontario's Bursary for Students with Disabilities or the Canada Student Grant for equipment? What the rules say about computers, and a written quote for a new laptop.",
  alternates: { canonical: URL },
};

const FAQ: [string, string][] = [
  ["Can I use BSWD for a used or refurbished laptop?", "The 2026-27 form says equipment purchased second-hand is not eligible. It doesn't mention refurbished or open-box computers by name, so ask your accessibility office before you choose one. On this page we only offer laptops we sell as new."],
  ["Will BSWD pay for my laptop?", "We can't tell you that, and a quote from us doesn't mean you'll be approved. Your school's accessibility office looks at your disability-related needs, and your financial aid office or the ministry makes the decision."],
  ["How much can I get?", "For a school year, the bursary (BSWD) goes up to $2,000 and the federal grant (CSG-DSE) goes up to $20,000. Each item can have its own lower limit, and you pay anything above the amount approved for it. Your accessibility office can tell you the limit for a computer."],
  ["Should I buy the laptop before I'm approved?", "It's safer to wait. The form says anything you buy before approval is at your own risk."],
  ["How often can I ask for a computer?", "The 2026-27 form says a request for a desktop, laptop or tablet can only be considered once every four years."],
];

const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export default function StudentFundingPage() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebPage", name: "Laptop quotes for student disability funding in Ontario", url: URL, inLanguage: "en-CA" },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://torontogadgets.com/" },
      { "@type": "ListItem", position: 2, name: "Student funding quotes", item: URL }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd sf">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell gd-head">
        <div className="gd-head-copy">
          <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Student funding quotes</span></nav>
          <h1>Need a laptop quote for disability funding?</h1>
          <p className="gd-dek">If you&apos;re a student in Ontario applying for the Bursary for Students with Disabilities (BSWD) or the Canada Student Grant for equipment (CSG-DSE), you&apos;ll need to show what the laptop costs. We can give you that in writing.</p>
          <div className="sf-acts"><a className="tg-btn" href="#laptops">See new laptops</a><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></div>
        </div>
      </header>

      <div className="shell gd-body">
        <nav className="gd-toc" aria-label="On this page"><strong>On this page</strong><ol>
          <li><a href="#rules">What the rules say</a></li><li><a href="#steps">How to apply</a></li><li><a href="#quote">What goes in the quote</a></li><li><a href="#dates">Winter 2027 dates</a></li><li><a href="#laptops">New laptops</a></li>
        </ol></nav>
        <div className="gd-prose">
          <section id="rules">
            <h2>What the rules say about computers</h2>
            <p>These come from the official <Ext href={FORM}>2026-27 application form</Ext> and the <Ext href={OSAP}>OSAP page</Ext>.</p>
            <ul>
              <li><strong>Used computers don&apos;t qualify.</strong> Equipment bought second-hand, or from a seller that isn&apos;t a registered business, is not eligible. That&apos;s why this page only shows new laptops.</li>
              <li><strong>The computer has to be for a disability-related need.</strong> A computer that every student in the course needs isn&apos;t covered. Your accessibility office will go through this with you.</li>
              <li><strong>One request every four years</strong> for a desktop, laptop or tablet.</li>
              <li><strong>There are limits.</strong> Up to $2,000 from BSWD and up to $20,000 from CSG-DSE in a school year, and each item can have its own limit.</li>
              <li><strong>You also need to qualify for OSAP</strong>, or for a special bursary from your school. The OSAP page has the details.</li>
            </ul>
          </section>
          <section id="steps">
            <h2>How to apply</h2>
            <ol className="gd-steps">
              <li>Talk to your school&apos;s accessibility office first. They&apos;ll tell you whether a computer fits your needs and what it should have.</li>
              <li>Get a written quote for a laptop that matches. You can do that below.</li>
              <li>Send your application and the quote the way your school asks.</li>
              <li>Wait for the decision before you buy. Anything bought before approval is at your own risk.</li>
              <li>Buy the approved laptop and keep the receipt. Your school will ask for it.</li>
            </ol>
          </section>
          <section id="quote">
            <h2>What goes in the quote</h2>
            <p>The form asks for a cost estimate for each item. Schools can ask for more. For example, <Ext href={TMU_QUOTE}>TMU&apos;s sample quote</Ext> asks for:</p>
            <ul>
              <li>a description of the item</li>
              <li>the name of the company selling it</li>
              <li>the total cost in Canadian dollars, with taxes and any shipping</li>
            </ul>
            <p>TMU also says the price on your receipt has to match the approved quote. If your school has its own quote form, send it to <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> and we&apos;ll help you fill in our part. Please don&apos;t send us medical information. We don&apos;t need it.</p>
          </section>
          <section id="dates">
            <h2>Winter 2027 dates</h2>
            <p>The form says your application must arrive at least 60 days before your study period ends. Many schools set an earlier date. These are the ones we checked on January 1, 2027:</p>
            <div className="gd-table fit"><table>
              <thead><tr><th scope="col">School</th><th scope="col">Winter 2027</th></tr></thead>
              <tbody>
                <tr><th scope="row"><Ext href={TMU}>TMU</Ext></th><td>Talk to Academic Accommodation Support by February 9, then apply by February 12, 5 pm</td></tr>
                <tr><th scope="row"><Ext href={BROCK}>Brock</Ext></th><td>Apply by February 8, 5 pm</td></tr>
                <tr><th scope="row"><Ext href={NIPISSING}>Nipissing</Ext></th><td>Apply by February 12</td></tr>
                <tr><th scope="row"><Ext href={WATERLOO}>Waterloo</Ext></th><td>Meet with AccessAbility Services by February 19</td></tr>
              </tbody>
            </table></div>
            <p>At another school? Ask your accessibility office for its date, and check these ones too, since dates can change.</p>
          </section>
        </div>
      </div>

      <section className="shell gd-shop" id="laptops">
        <div className="kick"><span>New laptops in stock</span><a href={quoteHref()}>Start a blank quote →</a></div>
        <p className="sf-note">Pick one and we&apos;ll put the price in writing. We often have just one of each, so if your approval takes a few weeks, check with us before you pay. Every laptop has our <Link href="/returns">15-day warranty</Link>.</p>
        <Laptops />
        <p className="mag-note">Need something else, like a larger screen or more memory? <Link href="/request">Tell us what your accessibility office recommended</Link> and we&apos;ll look for a new one.</p>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Common questions</span><span>{FAQ.length}</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="mag-note">Toronto Gadgets is a trade name of East Yorker Corp, a registered Canadian company. Our registration numbers are on our <Link href="/about">About page</Link>. We&apos;re a shop, not part of OSAP or any school, and we don&apos;t decide who gets funding.</p>
      </section>
    </div>
  );
}
