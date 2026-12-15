// Toronto Gadgets photo cards kept in the site, keyed by SKU. These take priority over the
// Square photo, so listings never show a picture used by another shop. Old SKUs are listed too
// so the site looks right before and after the Square SKU renumbering.
const c = (f) => `/tg-photos/tgcard-${f}.jpg`;
export const SKU_CARDS = {
  "TG-043": c("surface-laptop-4"), "BB-15621828": c("surface-laptop-4"),
  "TG-045": c("dell-pro-16-plus"),
  "TG-046": c("surface-laptop-4"),
  "TG-047": c("surface-laptop-4"),
  "TG-048": c("surface-laptop-4"),
  "TG-049": c("latitude-7430"),
  "TG-050": c("t14-gen2-touch"),
  "TG-051": c("thinkpad-p53"),
  "TG-052": c("macbook-pro-16"),
  "TG-053": c("macbook-pro-14"),
  "TG-054": c("latitude-7320-2in1"),
  "TG-055": c("surface-pro"),
  "TG-056": c("precision-5560"),
  "TG-057": c("doro-626"),
};
