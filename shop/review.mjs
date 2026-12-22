// Google review ask. One place for the link and the wording, shared by the site, the owner's
// reminder email (worker/reviews.ts) and the /review-helper page.
// Google's rules: ask every buyer the same way, never offer anything in return, never suggest
// a rating or what to write.
export const REVIEW_URL = 'https://g.page/r/CXzuDPthlbd8EAI/review';

const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();

/** The message a buyer gets. Same text for everyone; only the name and item change. */
export function reviewMessage({ name = '', item = '' } = {}) {
  const first = clean(name).split(' ')[0];
  const thing = clean(item);
  return `Hi${first ? ` ${first}` : ''}, it's Toronto Gadgets. Thanks for buying ${thing ? `the ${thing}` : 'from us'}.\n\n`
    + `If you have a minute, could you share how it went on Google? Good or bad, an honest review helps other buyers: ${REVIEW_URL}\n\n`
    + 'Any question about your device, just reply here.';
}

/** 10-digit Canadian/US number as 1XXXXXXXXXX, or '' if it isn't one. */
export function phoneDigits(phone) {
  const d = String(phone ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return /^[2-9]\d{9}$/.test(d) ? `1${d}` : '';
}

/** Opens WhatsApp with the message typed in; nothing is sent until the sender taps Send. */
export const whatsAppLink = (phone, message) => `https://api.whatsapp.com/send?phone=${phoneDigits(phone)}&text=${encodeURIComponent(message)}`;
export const smsLink = (phone, message) => `sms:+${phoneDigits(phone)}?&body=${encodeURIComponent(message)}`;
export const mailLink = (email, message) => `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent('How did it go? Toronto Gadgets')}&body=${encodeURIComponent(message)}`;
