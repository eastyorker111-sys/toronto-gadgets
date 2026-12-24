// Wording of the "deals, updates and offers" sign-up box, shared by the pages and the Worker so the
// saved consent record is exactly what the shopper read. Canada's anti-spam rules (CRTC 2012-548) need
// the shop's name, a mailing address, a contact and "you can unsubscribe" next to the box itself.
// While MAILING_ADDRESS is empty the box is hidden and nothing is collected.
export const MAILING_ADDRESS = '75 Thorncliffe Park Drive, East York, ON M4H 1L4';
export const DEALS_LABEL = 'Email me deals, updates and offers';
export const dealsNote = (address = MAILING_ADDRESS) => `Optional. From Toronto Gadgets, ${address}, info@torontogadgets.com. Unsubscribe any time.`;
