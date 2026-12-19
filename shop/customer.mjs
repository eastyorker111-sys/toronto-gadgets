// Customer details the cart asks for before Square checkout. Shared by the cart page and the Worker,
// so the same rules run in the browser (instant messages) and on the server (cannot be skipped).
export const PROVINCES = ['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT'];
const s = (v, max = 120) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** Returns { errors: {field: message}, clean } for the chosen method (pickup | gta | ship). */
export function validateCustomer(input, method) {
  const c = input || {};
  const clean = {
    firstName: s(c.firstName, 60), lastName: s(c.lastName, 60),
    email: s(c.email, 120).toLowerCase(), phone: s(c.phone, 30),
    address: s(c.address, 120), unit: s(c.unit, 40), noUnit: !!c.noUnit,
    city: s(c.city, 60), province: s(c.province, 2).toUpperCase(), postal: s(c.postal, 7).toUpperCase(),
  };
  /** @type {Record<string, string>} */
  const errors = {};
  if (!clean.firstName) errors.firstName = 'Enter your first name.';
  if (!clean.lastName) errors.lastName = 'Enter your last name.';
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(clean.email)) errors.email = 'Enter a valid email. Your receipt and order number go here.';
  let digits = clean.phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  if (!/^[2-9]\d{9}$/.test(digits)) errors.phone = 'Enter a 10-digit phone number, e.g. 416 555 0123.';
  else clean.phone = `+1${digits}`;
  if (method !== 'pickup') {
    if (clean.address.length < 5 || !/\d/.test(clean.address)) errors.address = 'Enter your street number and street name.';
    if (!clean.unit && !clean.noUnit) errors.unit = 'Enter your apartment, suite or unit number, or tick “No unit (house)”.';
    if (clean.noUnit) clean.unit = '';
    if (!clean.city) errors.city = 'Enter your city.';
    if (!PROVINCES.includes(clean.province)) errors.province = 'Choose your province.';
    else if (method === 'gta' && clean.province !== 'ON') errors.province = 'GTA delivery is for Ontario addresses. Choose “Ship in Canada” instead.';
    const pc = clean.postal.replace(/\s/g, '');
    if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(pc)) errors.postal = 'Enter a valid postal code, e.g. M4C 1A1.';
    else clean.postal = `${pc.slice(0, 3)} ${pc.slice(3)}`;
  } else {
    clean.address = clean.unit = clean.city = clean.province = clean.postal = ''; clean.noUnit = false;
  }
  return { errors, clean };
}

/** One-line address, e.g. "Unit 1204, 25 Main St, Toronto, ON M4C 1A1". */
export function addressLine(c) {
  if (!c.address) return '';
  return `${c.unit ? `Unit ${c.unit}, ` : ''}${c.address}, ${c.city}, ${c.province} ${c.postal}`;
}

/** Shows +14165550123 as (416) 555-0123. */
export function prettyPhone(p) {
  const d = String(p || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : String(p || '');
}
