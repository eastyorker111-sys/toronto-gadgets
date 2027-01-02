// Questions and answers about each computer, from checked facts only. The product page shows all of
// them, and Google's product feed gets the product ones as <g:question_and_answer>, so Google and
// shoppers read the same words. Google's rules (support.google.com/merchants/answer/17085211, read
// 2027-01-02, all countries): up to 30 pairs, 1,000 characters per question or answer, 10,000 per
// product, product facts only, no prices or dates. Answers with `google: false` (shipping and
// warranty) stay on the page. A question we have no checked fact for is not asked.
import { isComputer, isLaptop, fitRows, readSpecs, sizeLabel } from "./specs.mjs";
import { LAPTOP_FACTS } from "./laptop-facts.mjs";

const GRADES = {
  Excellent: "Grade A, Excellent, means it's used but looks close to new: no marks you can see at arm's length and a clean screen.",
  Good: "Grade B, Good, means it's used with light wear: small scuffs or light scratches on the lid or bottom, and a clean screen.",
  Fair: "Grade C, Fair, means it's used with visible wear, like clear scratches or shiny keys. It works fully, and it's our lowest-priced grade.",
};
const BATTERY_MIN = { Excellent: 80, Good: 70, Fair: 60 };
const list = (a) => (a.length < 2 ? a.join("") : a.length === 2 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a.at(-1)}`);
const USE = { school: "school and home", office: "office work with many tabs open", creative: "photo and video work", design: "CAD, design and 3D work", carry: "carrying around all day" };
const stop = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);
const lower = (s) => s[0].toLowerCase() + s.slice(1);

/** Checked maker facts for an item: its owner page first, then shop/laptop-facts.mjs. */
export function factsFor(item, guides = []) {
  const text = [item.name, ...item.specs].join(" ");
  const amd = /\bAMD\b|Ryzen/i.test(text);
  const guide = guides.find((g) => g.match.test(item.name) && !(amd && g.name.includes("Intel")));
  return guide || LAPTOP_FACTS.find((f) => f.match.test(item.name) && (!f.chip || f.chip.test(text))) || null;
}

/** [{ q, a, google }] for a computer, [] for anything else. */
export function laptopAnswers(item, guides = []) {
  if (!isComputer(item)) return [];
  const f = factsFor(item, guides) || {};
  const s = readSpecs(item);
  const laptop = isLaptop(item);
  const name = item.name.replace(/^(Lenovo|Microsoft|Apple) /, "").replace(/, 1\d\.\d″.*$/, "");
  const mac = f.brand === "Apple" || /MacBook|iMac/.test(name);
  const grade = /^Tested.*\((\w+)\)/.exec(item.condition || "")?.[1];
  const out = [];
  const ask = (q, a, google = true) => out.push({ q, a, google });

  const fit = fitRows(item);
  const great = fit.filter((r) => r.score >= 80).map((r) => USE[r.key]);
  const good = fit.filter((r) => r.score >= 60 && r.score < 80).map((r) => USE[r.key]);
  const no = fit.filter((r) => r.score < 40).map((r) => USE[r.key]);
  ask(`What is the ${name} good for?`, [
    great.length ? `It's a great fit for ${list(great)}.` : "",
    good.length ? `It's ${great.length ? "also " : ""}good for ${list(good)}.` : "",
    no.length ? `It's not the right pick for ${list(no)}.` : "",
    "That's our own guide, worked out from its listed specs.",
  ].filter(Boolean).join(" "));

  if (f.ramUpgradable) {
    const lead = { yes: "Yes.", no: "No.", depends: "It depends on the version." }[f.ramUpgradable];
    ask(`Can I add more memory to the ${name}?`, [lead, stop(f.ramNote), s.ram ? `This one has ${s.ram} GB.` : ""].filter(Boolean).join(" "));
  }
  if (f.ssd && !mac) {
    const lead = /^2 ×/.test(f.ssd) ? "Yes, both." : /^1 ×/.test(f.ssd) ? "You can swap in a bigger drive, but there's no second SSD slot." : /^1 or 2/.test(f.ssd) ? "You can swap in a bigger drive. A second one depends on the version." : "You can swap in a bigger drive.";
    ask(`Can I put a bigger or second SSD in the ${name}?`, [lead, stop(f.ssdNote), s.storage ? `This one has a ${sizeLabel(s.storage)} SSD.` : ""].filter(Boolean).join(" "));
  }
  if (f.charger && f.battery !== "None") ask(`Which charger does the ${name} use?`, `${stop(f.charger)} ${stop(f.chargerNote)}`);
  if (f.win11) {
    const has = item.specs.find((x) => /^windows 11/i.test(x));
    if (mac) ask(`What is the newest macOS the ${name} can run?`, `${stop(f.win11)} ${stop(f.win11Note)}`);
    else ask(`Can the ${name} run Windows 11?`, has ? `Yes. This one is listed with ${has}.` : `${stop(f.win11)} ${stop(f.win11Note)}`);
  }
  if (f.ports) ask(`What ports does the ${name} have?`, f.ports);
  if (laptop && f.battery && f.battery !== "None") {
    ask(`How big is the battery in the ${name}?`, [
      / or /.test(f.battery) ? `${f.brand} made it with a ${f.battery} battery, depending on the version.` : `${f.brand} lists ${/^up to/i.test(f.battery) ? lower(f.battery) : f.battery}.`,
      grade ? `We check battery health on every used laptop, and this grade means the battery holds at least ${BATTERY_MIN[grade]}% of what it did when new.` : "",
    ].filter(Boolean).join(" "));
  }
  if (f.weight && /\d/.test(f.weight)) ask(`How heavy is the ${name}?`, `${stop(f.weight)} That's ${f.brand}'s own number${/^(from|up to)/i.test(f.weight) ? ", and the exact weight depends on the version" : ""}.`);

  if (grade) {
    ask("What condition is it in?", GRADES[grade]);
    ask("What did you test before selling it?", laptop
      ? "We check it by hand: that it powers on and boots, the screen, the keyboard and trackpad, battery health, ports and charging, Wi-Fi and Bluetooth, and the speakers and mic. Then we clean it and reset it, so it's ready for you to set up."
      : "We check it by hand: that it powers on and boots, the display, ports and connections, Wi-Fi and Bluetooth, and sound. Then we clean it and reset it, so it's ready for you to set up.");
  } else if (item.condition === "Open box") {
    ask("What does open box mean?", "The box was opened, and the laptop is unused or barely used. We check it before it goes to you.");
  }

  ask("What does the 15-day warranty cover?", "It covers major defects: it won't turn on or charge, or the screen, keyboard, trackpad, Wi-Fi, ports, speakers or storage stop working. Contact us within 15 days of delivery or pickup and we'll repair it, replace it or refund you. It doesn't cover drops, spills, normal battery aging, software problems or a change of mind.".replace(laptop ? "" : "keyboard, trackpad, ", ""), false);
  ask("Can you ship it to me?", "Yes, anywhere in Canada by Canada Post, with tracking. You can also pick it up for free in Toronto, by appointment.", false);
  return out;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Adds the answers to a finished Google feed, just before each product's </item>. */
export function addAnswersToFeed(xml, items, guides) {
  const bySku = new Map(items.map((i) => [String(i.sku || i.id), i]));
  return xml.replace(/<item>[\s\S]*?<\/item>/g, (row) => {
    const item = bySku.get(/<g:id>([^<]*)<\/g:id>/.exec(row)?.[1]);
    const tags = (item ? laptopAnswers(item, guides) : []).filter((x) => x.google)
      .map((x) => `    <g:question_and_answer><g:question>${esc(x.q)}</g:question><g:answer>${esc(x.a)}</g:answer></g:question_and_answer>\n`).join("");
    return tags ? row.replace(/[ \t]*<\/item>$/, () => `${tags}  </item>`) : row;
  });
}
