import type { Metadata } from "next";
import Link from "next/link";
// @ts-ignore plain JS module shared with the tests
import { AI_CHECKED, AI_MODELS } from "../../shop/work-laptops.mjs";
import AiStock from "./AiStock";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "../models/models.css";
import "../software/software.css";
import "../powerful-laptops/power.css";

const SITE = "https://torontogadgets.com";
const PAGE = `${SITE}/private-ai-laptops`;
const TITLE = "Private AI laptops for accountants and lawyers";
const DESC = "Laptops with the memory to run AI without internet, so client files stay on your computer. See what each AI model needs and which laptops in our Toronto shop fit.";
const LSO = "https://robesideassistance.ca/wp-content/uploads/2025/04/white-paper-on-licensee-use-of-generative-artificial-intelligence-en.pdf";
const CPA = "https://www.cpaontario.ca/members/regulations-guidance/regulatory-publications/the-responsible-use-of-ai";
const OFFLINE = "https://lmstudio.ai/docs/offline";
const LMREQ = "https://lmstudio.ai/docs/app/system-requirements";
const CONTEXT = "https://docs.ollama.com/context-length";
const OLLAMA = "https://docs.ollama.com/faq";

export const metadata: Metadata = {
  title: { absolute: "Private AI Laptops for Accountants & Lawyers | Toronto Gadgets" },
  description: DESC,
  alternates: { canonical: PAGE },
};

const models = AI_MODELS as { name: string; maker: string; needs: string; laptop: string; source: string }[];
const day = new Date(`${AI_CHECKED}T12:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

const FAQ: [string, string][] = [
  ["Can AI really work without internet?", "Yes. You download a program and an AI model once, and after that it can run on the laptop alone. LM Studio, one of these programs, says you can chat and ask about your documents with no internet, and that nothing you type in those chats leaves your device. You need internet again to download new models or updates."],
  ["Is it as good as ChatGPT?", "No. The models that fit on a laptop are smaller than the big online ones. They can summarize, reword and draft, but they make mistakes and can invent facts. Read and check everything before you use it."],
  ["Does this make my office compliant?", "No laptop can do that by itself. Keeping files on the computer removes one big worry, but your regulator's rules still apply to how you use AI, check its work and protect the laptop. Ask your regulator or your privacy advisor if you're unsure."],
  ["Is everything in these programs offline?", "Not always. Some also offer online models, and those send your text to a server. Ollama, for example, has a setting that turns its online models off. Pick a model that's stored on the laptop, and turn off Wi-Fi if you want to be certain."],
  ["Can it read a long contract or a full year of records?", "Not all at once, in many cases. The more text you give it, the more memory it needs. Ollama starts at about 4,000 tokens, roughly 3,000 words, on graphics cards under 24 GB. You can raise that if the laptop has memory to spare, or work through a long file in parts."],
  ["Can your laptops run gpt-oss-120b?", "We don't suggest it. LM Studio lists 65 GB of memory for that model alone, which is more than a 64 GB laptop holds."],
  ["Do you set up the AI for me?", "Ask us before you order and tell us what you'd like to do. The price is for the laptop. AI programs and models aren't included."],
  ["What else should I do to keep files safe?", "Turn on Windows drive encryption, use a strong password, keep Windows updated and back up your files. If someone steals an unlocked laptop, offline AI won't help."],
];

export default function PrivateAiLaptops() {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, description: DESC, url: PAGE, inLanguage: "en-CA", publisher: { "@id": `${SITE}/#organization` } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Powerful laptops", item: `${SITE}/powerful-laptops` },
      { "@type": "ListItem", position: 3, name: TITLE, item: PAGE }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  return (
    <div className="mag gd used mg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/powerful-laptops">Powerful laptops</Link></nav>
        <h1>{TITLE}</h1>
        <p className="gd-dek">Want help from AI, but worried about putting client files online? With enough memory, a laptop can run AI by itself, with no internet.</p>
        <p className="us-help"><a className="tg-btn" href="#stock">See which laptops fit</a><a className="tg-btn ghost" href="tel:+14372376895">Call or text (437) 237-6895</a></p>
      </header>

      <section className="shell"><div className="gd-quick"><h2>The short answer</h2><p>Get 32 GB of memory and a graphics card with 8 GB or more of its own. 32 GB with a 4 GB card works too, just slower. The AI on a laptop is smaller than the online ones, so check its work every time.</p></div></section>

      <AiStock />

      <section className="shell mg-specs mg-vs pw-wrap" id="models">
        <h2>What each AI model needs</h2>
        <div className="gd-table">
          <table>
            <thead><tr><th scope="col">AI model</th><th scope="col">Made by</th><th scope="col">Memory for the model alone</th><th scope="col">Laptop memory we&apos;d pick</th></tr></thead>
            <tbody>{models.map((m) => (
              <tr key={m.name}><th scope="row"><a href={m.source} rel="nofollow noopener" target="_blank">{m.name}</a></th><td data-l="Made by">{m.maker}</td><td data-l="Model alone">{m.needs}</td><td data-l="We'd pick">{m.laptop}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mg-src">Each name links to where the number comes from, checked {day}. Gemma numbers are for the smaller 4-bit version. Windows and your conversation need memory too, so the last column is our own advice, with room to spare. LM Studio <a href={LMREQ} rel="nofollow noopener" target="_blank">recommends</a> at least 16 GB of memory and 4 GB of graphics memory on Windows.</p>
      </section>

      <section className="shell sw-group">
        <h2>What your regulator says</h2>
        <div className="pw-text">
          <p><b>Lawyers and paralegals.</b> The Law Society of Ontario&apos;s 2024 paper says not to put confidential or privileged information into an AI tool unless it has proper security, and to check what the AI gives you. <a href={LSO} rel="nofollow noopener" target="_blank">Read the paper (PDF)</a></p>
          <p><b>Accountants.</b> CPA Ontario&apos;s June 2026 guidance says confidential information must stay out of AI tools unless the setup is confirmed to be secure and to meet privacy and professional duties. Every answer has to be reviewed before you use it. <a href={CPA} rel="nofollow noopener" target="_blank">Read the guidance</a></p>
          <p>Neither one tells you to buy a special laptop. Running AI on your own computer is one way to keep client files from going to an outside company.</p>
        </div>
      </section>

      <section className="shell gd-faq" id="faq">
        <div className="kick"><span>Questions people ask us</span></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p className="mag-note pw-src">Sources: <a href={OFFLINE} rel="nofollow noopener" target="_blank">LM Studio, working offline</a>, <a href={CONTEXT} rel="nofollow noopener" target="_blank">Ollama, text length</a>, <a href={OLLAMA} rel="nofollow noopener" target="_blank">Ollama, privacy questions</a>.</p>
      </section>

      <section className="shell us-more">
        <div className="kick"><span>Buying for your office?</span><Link href="/powerful-laptops">All powerful laptops →</Link></div>
        <p>Tell us what you want the AI to do and how long your files are. We&apos;ll tell you which laptop fits, or if you don&apos;t need one this strong.</p>
        <p className="us-help"><Link className="tg-btn" href="/contact#business">Ask us</Link><Link className="tg-btn ghost" href="/quote">Get a quote</Link></p>
        <p className="mag-note">We matched each listing with the published numbers above. We haven&apos;t timed AI on every laptop, so ask if speed matters to you. This page isn&apos;t legal or professional advice. Toronto Gadgets is an independent reseller, not affiliated with the AI, software or laptop makers named here.</p>
      </section>
    </div>
  );
}
