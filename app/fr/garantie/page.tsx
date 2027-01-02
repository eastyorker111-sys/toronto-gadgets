import type { Metadata } from "next";
import Link from "next/link";
import Icon from "../../components/Icon";
export const metadata: Metadata = {
  title: { absolute: "Garantie et retours | Toronto Gadgets" },
  description: "Chaque article est vérifié avant la vente et couvert par la garantie Toronto Gadgets de 15 jours. Écrivez-nous pour organiser un retour.",
  alternates: { canonical: "/fr/garantie", languages: { "en-CA": "/returns", "fr-CA": "/fr/garantie", "x-default": "/returns" } },
};
const YES = ["Tout appareil : il ne s’allume pas ou ne se recharge pas.", "Ordinateurs portables, tablettes, téléphones et ordinateurs de bureau : l’écran, le clavier, le pavé tactile, le Wi-Fi, les ports, les haut-parleurs ou le stockage cessent de fonctionner.", "Écouteurs, chargeurs, câbles et autres accessoires : l’article ne fait plus son travail, par exemple aucun son, aucune recharge ou aucune connexion."];
const NO = ["Chutes, liquides ou autres dommages après l’achat, comme un écran brisé ou un dégât d’eau.", "L’usure visible qui correspond à la catégorie d’état de l’article.", "Le vieillissement normal de la batterie.", "Les problèmes de logiciels ou les virus.", "Un changement d’avis."];
export default function Garantie() {
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">BOUTIQUE EN LIGNE</p>
      <h1>Garantie et retours</h1>
      <h2>Vérifié avant la vente</h2>
      <p>Chaque ordinateur est inspecté et testé par notre équipe avant d’être mis en vente. Les accessoires neufs sont vendus scellés ou inutilisés. Chaque annonce indique l’état réel : neuf, boîte ouverte, ou testé et usagé (catégorie A Excellent, B Bon ou C Passable).</p>
      <h2>Notre garantie de 15 jours</h2>
      <p>Chaque article est couvert par la <strong>garantie Toronto Gadgets de 15 jours</strong>. S’il a un défaut majeur, écrivez-nous dans les <strong>15 jours</strong> suivant la livraison ou le ramassage, et nous le réparons, le remplaçons ou vous remboursons.</p>
      <div className="wty">
        <section className="wty-yes"><h3>Couvert</h3><ul>{YES.map((t) => <li key={t}><Icon name="check" size={16} /><span>{t}</span></li>)}</ul></section>
        <section className="wty-no"><h3>Non couvert</h3><ul>{NO.map((t) => <li key={t}><Icon name="minus" size={16} /><span>{t}</span></li>)}</ul></section>
      </div>
      <p>Cette garantie est la nôtre, pas celle du fabricant. Elle ne limite pas les droits que vous donnent les lois sur la protection du consommateur.</p>
      <h2>Comment organiser un retour</h2>
      <p>Écrivez à <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> avec les détails de votre commande, et nous organiserons le retour avec vous. Gardez votre reçu Square (envoyé par courriel au moment du paiement) et tout ce qui accompagnait l’appareil.</p>
      <h2>Voir l’appareil avant d’acheter</h2>
      <p>Les prix dépendent de l’état de chaque appareil, et certaines photos sont des images du modèle. Écrivez-nous et nous vous enverrons de vraies photos de l’appareil.</p>
      <h2>Des questions?</h2>
      <p>Appelez-nous ou écrivez-nous sur WhatsApp au <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <p><Link href="/fr/ordinateurs" className="text-link">Retour aux ordinateurs →</Link></p>
    </article>
  );
}
