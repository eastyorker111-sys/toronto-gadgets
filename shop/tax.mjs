// Sales tax by province. One source for the cart, the Worker (what Square charges) and the order email.
// CRA place-of-supply rules: goods we ship are taxed at the rate of the province they are delivered to;
// goods picked up in Toronto at Ontario's rate. The delivery charge is taxed like the goods.
// Rates checked with canada.ca on 2026-12-22 (Nova Scotia is 14% since April 2025).
// PST/QST (BC, SK, MB, QC) is not charged: a seller may only collect those once registered with
// that province. After registering, add the provincial tax here.
const HST = (rate) => ({ name: 'HST', rate });
const GST = { name: 'GST', rate: 5 };
export const PICKUP_PROVINCE = 'ON';
export const TAXES = {
  ON: HST(13), NS: HST(14), NB: HST(15), NL: HST(15), PE: HST(15),
  AB: GST, BC: GST, MB: GST, NT: GST, NU: GST, QC: GST, SK: GST, YT: GST,
};

/** Tax for an order: { name, rate (percent), label: "GST (5%)" }. Pickup is always taxed in Ontario. */
export function taxFor(method, province) {
  const t = TAXES[method === 'ship' ? province : PICKUP_PROVINCE] || TAXES[PICKUP_PROVINCE];
  return { ...t, label: `${t.name} (${t.rate}%)` };
}

/** Tax in cents on a taxable total in cents. An exact half cent goes to the even cent, as Square does. */
export function taxCents(taxable, rate) {
  const hundredths = Math.max(0, Math.round(taxable)) * rate;
  const cents = Math.floor(hundredths / 100), rest = hundredths % 100;
  return rest > 50 || (rest === 50 && cents % 2 === 1) ? cents + 1 : cents;
}
