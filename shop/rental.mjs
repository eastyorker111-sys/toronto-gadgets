// Laptop rental requests (/rentals): the choices on the form, date checks, and how a request reads in the shop's email.
// It is sent through the contact form's route (worker/contact.ts). No prices or stock promises here: a person answers each one.
export const USES = ["Event or conference", "Training or class", "Exam or test", "Film or TV shoot", "Short-term staff", "Something else"];
export const KINDS = ["Everyday: web, Office, video calls", "Heavier work: design, video, CAD", "Mac", "Not sure, help me pick"];
export const MAX_QTY = 200;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ms = (d) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || "");
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return new Date(t).toISOString().slice(0, 10) === d ? t : NaN;
};
const nice = (d) => `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8)}, ${d.slice(0, 4)}`;
/** Today in Toronto as YYYY-MM-DD. */
export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
/** Calendar days, counting both the first and the last. */
export const rentalDays = (from, to) => Math.round((ms(to) - ms(from)) / 86400_000) + 1;
export const daysLabel = (from, to) => { const n = rentalDays(from, to); return n > 0 ? `${n} day${n === 1 ? "" : "s"}` : ""; };

/** What to tell the customer, or "" when the request is complete. */
export function rentalProblem(r, now = today()) {
  const n = Number(r.qty);
  if (!Number.isInteger(n) || n < 1) return "Please tell us how many laptops you need.";
  if (n > MAX_QTY) return `For more than ${MAX_QTY} laptops, please call us or email info@torontogadgets.com.`;
  if (Number.isNaN(ms(r.from)) || Number.isNaN(ms(r.to))) return "Please pick the first and last day.";
  if (r.from < now) return "The first day has already passed. Please pick another one.";
  if (r.to < r.from) return "The last day is before the first day.";
  return "";
}

/** The topic (the email subject) and the message for worker/contact.ts. */
export function rentalMessage(r) {
  const n = Number(r.qty);
  const rows = [
    ["How many", `${n} laptop${n === 1 ? "" : "s"}`],
    ["First day", nice(r.from)], ["Last day", nice(r.to)], ["Length", daysLabel(r.from, r.to)],
    ["What for", r.use], ["Kind of laptop", r.kind], ["Software or extras", r.software?.trim()],
    ["Getting them", r.delivery ? `Asked about delivery to: ${r.place?.trim() || "no address given"}` : "Pickup in East York"],
    ["Company or group", r.org?.trim()],
  ].filter(([, v]) => v);
  return {
    topic: `Laptop rental: ${n}, from ${nice(r.from)}`,
    message: [...rows.map(([k, v]) => `${k}: ${v}`), ...(r.notes?.trim() ? ["", r.notes.trim()] : [])].join("\n"),
  };
}
