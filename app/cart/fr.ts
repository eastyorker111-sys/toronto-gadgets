// French words for the cart (/fr/panier). The English text is the key, so a line that isn't here yet
// simply stays in English. `cartText(undefined)` gives the English cart.
import { conditionBadge, money, shopItems } from "../lib/shop";
import { zhCart, type Zh } from "./zh";
import { frMoney } from "../fr/money";
// @ts-ignore plain JS module shared with the build scripts
import { frCondition, frName, frPath } from "../../shop/french.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { isLaptop } from "../../shop/specs.mjs";
/** "32 GB memory" -> "32 Go de mémoire", "1 TB SSD" -> "SSD de 1 To" */
export const frUpgrade = (label: string) => label.replace(/^(.+) SSD$/, "SSD de $1").replace(/ memory$/, " de mémoire").replace(/\bGB\b/g, "Go").replace(/\bTB\b/g, "To");
const FR: Record<string, string> = {
  "Our free gift with your laptop. We’ve added it for you.": "Notre cadeau avec votre ordinateur portable. Nous l’avons ajouté pour vous.", "Free gift:": "Cadeau :",
  "USB-C or Lightning: we’ll email you to ask which one you need.": "USB-C ou Lightning : nous vous écrirons pour savoir lequel il vous faut.",
  "Remove upgrade": "Retirer l’ajout", "The upgrade you picked isn’t offered any more.": "L’ajout choisi n’est plus offert.", "Continue without it": "Continuer sans",
  "You came through a partner’s link. We note that on your order, and your price stays the same.": "Vous êtes arrivé par le lien d’un partenaire. Nous le notons sur votre commande, et votre prix reste le même.",
  "Leave it off": "Ne pas le noter",
  "You’re shopping through this group’s link:": "Vous achetez par le lien de ce groupe :", "Delivery is free for you.": "La livraison est gratuite pour vous.",
  "We note the group on your order. If they ask, we tell them totals only, never who bought what.": "Nous notons le groupe sur votre commande. S’il le demande, nous lui donnons seulement des totaux, jamais qui a acheté quoi.",
  "The delivery price changed. Please check your total and try again.": "Le prix de la livraison a changé. Vérifiez votre total et réessayez.",
  "Your cart is empty": "Votre panier est vide",
  "Browse tested laptops, workstations and tablets in stock in Toronto.": "Voyez nos ordinateurs portables testés, en stock à Toronto.",
  "Shop our inventory →": "Voir les ordinateurs portables →",
  "Checkout steps": "Étapes du paiement", Cart: "Panier", "Your details": "Vos coordonnées", "Pay with Square": "Paiement avec Square",
  "Opening secure checkout…": "Ouverture du paiement sécurisé…", "Checkout securely with Square →": "Payer en toute sécurité avec Square →",
  "Your cart": "Votre panier", "One fewer": "Un de moins", "One more": "Un de plus", Remove: "Retirer", Quantity: "Quantité",
  "This item just sold out. Please remove it.": "Cet article vient d’être vendu. Veuillez le retirer.",
  "← Continue shopping": "← Continuer mes achats", "How do you want it?": "Comment voulez-vous le recevoir?", "Pickup or delivery": "Ramassage ou livraison",
  "Pickup in Toronto": "Ramassage à Toronto", "We confirm a time by text or WhatsApp.": "Nous confirmons l’heure par texto ou WhatsApp.",
  "Canada Post, tracked": "Postes Canada, avec suivi", "Anywhere in Canada. We email your tracking number when it ships.": "Partout au Canada. Nous envoyons le numéro de suivi par courriel à l’expédition.",
  Free: "Gratuit", "from $20": "dès 20 $",
  "All fields are required. We email your receipt and order number, and use your phone to arrange pickup.": "Tous les champs sont obligatoires. Votre reçu et votre numéro de commande arrivent par courriel, et votre téléphone sert à organiser le ramassage.",
  "All fields are required. We email your receipt and order number, and use your phone to arrange delivery.": "Tous les champs sont obligatoires. Votre reçu et votre numéro de commande arrivent par courriel, et votre téléphone sert à organiser la livraison.",
  "First name": "Prénom", "Last name": "Nom", Email: "Courriel", Phone: "Téléphone", "Street address": "Adresse", "Apartment / suite / unit": "Appartement / bureau / unité",
  "No unit": "Aucune unité", "e.g. 1204": "p. ex. 1204", "No unit (house)": "Aucune unité (maison)", City: "Ville", Province: "Province", "Postal code": "Code postal",
  "Order summary": "Sommaire de la commande", "Ontario & Quebec": "Ontario et Québec", "Other provinces": "autres provinces", "Yukon & NWT": "Yukon et T.N.-O.",
  "Discount code": "Code de réduction", "Checking…": "Vérification…", Apply: "Appliquer", "Have a discount code?": "Vous avez un code de réduction?", "e.g. SAM25": "p. ex. SAM25",
  Total: "Total", Checkout: "Payer",
  "Card, Apple Pay or Google Pay on Square’s secure page. We never see your card details.": "Carte, Apple Pay ou Google Pay sur la page sécurisée de Square. Nous ne voyons jamais les données de votre carte.",
  "Card not going through?": "Votre carte ne passe pas?", "Call us": "Appelez-nous", or: "ou", "message us on WhatsApp": "écrivez-nous sur WhatsApp", "You can pay by e-Transfer instead.": "Vous pouvez payer par virement Interac.",
  "15-day Toronto Gadgets warranty (our own, not the manufacturer’s).": "Garantie Toronto Gadgets de 15 jours (la nôtre, pas celle du fabricant).", "See what’s covered": "Voir ce qui est couvert",
  "Every device tested by hand": "Chaque appareil usagé est testé à la main", "Questions? WhatsApp or info@torontogadgets.com": "Des questions? WhatsApp ou info@torontogadgets.com",
  "Please fill in the highlighted details.": "Veuillez remplir les champs indiqués.",
  "Enter your first name.": "Entrez votre prénom.", "Enter your last name.": "Entrez votre nom.",
  "Enter a valid email. Your receipt and order number go here.": "Entrez un courriel valide. Votre reçu et votre numéro de commande y seront envoyés.",
  "Enter a 10-digit phone number, e.g. 416 555 0123.": "Entrez un numéro de téléphone à 10 chiffres, p. ex. 514 555 0123.",
  "Enter your street number and street name.": "Entrez le numéro et le nom de la rue.",
  "Enter your apartment, suite or unit number, or tick “No unit (house)”.": "Entrez votre numéro d’appartement ou d’unité, ou cochez « Aucune unité (maison) ».",
  "Enter your city.": "Entrez votre ville.", "Choose your province.": "Choisissez votre province.", "Enter a valid postal code, e.g. M4C 1A1.": "Entrez un code postal valide, p. ex. H2X 1Y4.",
  "Checkout didn’t start. Please try again.": "Le paiement n’a pas démarré. Veuillez réessayer.", "Checkout didn’t start. Check your connection and try again.": "Le paiement n’a pas démarré. Vérifiez votre connexion et réessayez.",
  "Checkout is temporarily unavailable. Please try again or contact us.": "Le paiement est temporairement indisponible. Veuillez réessayer ou nous joindre.",
  "Online checkout is being switched on. Message us on WhatsApp or call +1 (437) 237-6895 to buy now.": "Le paiement en ligne est indisponible. Écrivez-nous sur WhatsApp ou appelez le +1 (437) 237-6895 pour acheter.",
  "Enter a code.": "Entrez un code.", "That code isn’t valid.": "Ce code n’est pas valide.", "That code isn’t valid. Check the spelling or ask us.": "Ce code n’est pas valide. Vérifiez-le ou écrivez-nous.",
  "That code has already been used. Each code works once.": "Ce code a déjà été utilisé. Chaque code sert une seule fois.", "Codes can’t be checked right now. Please try again.": "Impossible de vérifier les codes pour le moment. Veuillez réessayer.",
  "Couldn’t check the code. Check your connection and try again.": "Impossible de vérifier le code. Vérifiez votre connexion et réessayez.",
};
export type CartLang = "fr" | Zh | undefined;
/** The product page in the shopper's language; only laptops have one. */
const pageOf = (path: (i: { slug: string }) => string) => (slug: string): string => (shopItems.some((i) => i.slug === slug && isLaptop(i)) ? path({ slug }) : `/shop/${slug}`);
/** Every word of the cart. Chinese lives in ./zh.ts with the same fields. */
export function cartText(lang: CartLang) {
  if (lang && lang !== "fr") return zhCart(lang, pageOf);
  const fr = lang === "fr";
  return {
    t: (s: string) => (fr && FR[s]) || s,
    /** A message from the server: one we can't say in French becomes a general French one. */
    err: (s: string) => (!fr ? s : FR[s] || (s ? "Vérifiez les articles et les quantités de votre panier, puis réessayez ou écrivez-nous." : "")),
    money: fr ? frMoney : money,
    name: (s: string): string => (fr ? frName(s) : s),
    badge: (s: string): string => (fr ? frCondition(s).label : conditionBadge(s)),
    tax: (s: string) => (fr ? s.replace("GST", "TPS").replace("HST", "TVH").replace(/\((\d+)%\)/, "($1 %)") : s),
    upgrades: (list: { label: string; price: number }[]) => `${fr ? "Avec " : "With "}${list.map((u) => `${fr ? frUpgrade(u.label) : u.label} (+${(fr ? frMoney : money)(u.price)})`).join(fr ? " et " : " and ")}`,
    quantityOf: (n: string) => (fr ? `Quantité de ${frName(n)}` : `Quantity of ${n}`),
    left: (n: number) => (fr ? `Il en reste ${n}. Veuillez réduire la quantité.` : `Only ${n} left. Please lower the quantity.`),
    subtotal: (n: number) => (fr ? `Sous-total (${n} art.)` : `Subtotal (${n} ${n === 1 ? "item" : "items"})`),
    minOrder: (m: string) => (fr ? `sert pour les commandes de ${m} ou plus.` : `works on orders of ${m} or more.`),
    incl: (s: string) => `incl. ${s}`,
    page: fr ? pageOf(frPath) : (slug: string) => `/shop/${slug}`,
    shop: fr ? "/fr/ordinateurs" : "/shop",
    warranty: fr ? "/fr/garantie" : "/returns#warranty",
  };
}
