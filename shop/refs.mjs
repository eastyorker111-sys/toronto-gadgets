// Tagged links (?ref=<code>): rules shared by the browser, the Worker and the tests.
// A code names who sent the shopper (an IT helper, a repair shop, a company's staff page). Nothing about the shopper is in it.
export const REF_DAYS = 30;
export const PARTNER_TYPES = ["IT help", "Repairs", "Tutoring", "Something else"];

/** "Sam Khan IT" -> "sam-khan-it". Codes are 3 to 30 lowercase letters, digits and hyphens; anything else gives "". */
export function normRef(raw) {
  const c = String(raw ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  return c.length >= 3 && c.length <= 30 ? c : "";
}

/** The code saved on a Square order, or "". The payment note is the spare copy when Square refuses the details. */
export function orderRef(order) {
  const note = String(order?.tenders?.[0]?.note || "");
  return normRef(order?.metadata?.tg_ref || (/ \| Ref ([a-z0-9-]{3,30})$/.exec(note) || [])[1]);
}

/** What the items came to after discounts, before tax and shipping, in cents. Shipping is a line with no catalog item. */
export function itemsCents(order) {
  return (order?.line_items || []).filter((l) => l.catalog_object_id)
    .reduce((s, l) => s + Number(l.total_money?.amount || 0) - Number(l.total_tax_money?.amount || 0), 0);
}

/** Counts a sale unless all of it was refunded. */
export const counts = (sale) => !(sale.refunded > 0 && sale.refunded >= sale.total);

/** Thank-you for one sale in cents, or null while the owner has not set an amount. */
export function payCents(pay, sale) {
  if (!pay || !(pay.value > 0)) return null;
  if (!counts(sale)) return 0;
  return pay.kind === "percent" ? Math.round((sale.items * pay.value) / 100) : Math.round(pay.value * 100);
}
