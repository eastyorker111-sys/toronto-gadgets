import type { Metadata } from "next";
import Link from "next/link";
import { frMoney } from "../money";
// @ts-ignore plain JS module shared with the Worker
import { CLASSES } from "../../../shop/shipping.mjs";
export const metadata: Metadata = {
  title: { absolute: "Conditions de vente | Toronto Gadgets" },
  description: "Conditions d’achat dans la boutique en ligne Toronto Gadgets : prix, paiement, ramassage, livraison par Postes Canada, état, garantie et retours.",
  alternates: { canonical: "/fr/conditions", languages: { "en-CA": "/terms", "fr-CA": "/fr/conditions", "x-default": "/terms" } },
};
const ROWS: [string, "small" | "computer" | "desktop"][] = [["Accessoires", "small"], ["Ordinateurs portables, tablettes, téléphones", "computer"], ["Ordinateurs de bureau", "desktop"]];
const COLS: [string, "near" | "far" | "north" | "nunavut"][] = [["Ontario et Québec", "near"], ["Autres provinces", "far"], ["Yukon et T.N.-O.", "north"], ["Nunavut", "nunavut"]];
export default function Conditions() {
  return (
    <article className="shell quote-page privacy-copy returns-page">
      <p className="eyebrow">BOUTIQUE EN LIGNE</p>
      <h1>Conditions de vente</h1>
      <p>Ces conditions s’appliquent aux achats dans la boutique en ligne Toronto Gadgets. Toronto Gadgets est un nom commercial d’East Yorker Corp, à Toronto (Ontario), Canada.</p>
      <h2>Prix et paiement</h2>
      <p>Les prix sont en dollars canadiens. La taxe s’ajoute au panier selon la province de livraison : TVH de 13 % en Ontario et pour le ramassage à Toronto, de 14 % en Nouvelle-Écosse, de 15 % au Nouveau-Brunswick, à Terre-Neuve-et-Labrador et à l’Île-du-Prince-Édouard, et TPS de 5 % partout ailleurs. Le paiement se fait sur la page sécurisée de Square; nous ne voyons jamais les données de votre carte. Votre commande est confirmée une fois le paiement terminé. Si un article est épuisé ou si un prix est affiché par erreur, nous communiquons avec vous et remboursons tout paiement en entier.</p>
      <h2>Ramassage et livraison</h2>
      <p>Ramassage gratuit à Toronto, sur rendez-vous. Tout le reste est expédié par Postes Canada, toujours avec suivi : nous vous envoyons le numéro de suivi par courriel au moment de l’expédition, habituellement en 1 jour ouvrable. Une signature peut être demandée pour les ordinateurs, les tablettes et les téléphones. Frais de livraison, plus taxes :</p>
      <table className="ship-rates">
        <thead><tr><th></th>{COLS.map(([l]) => <th key={l}>{l}</th>)}</tr></thead>
        <tbody>{ROWS.map(([l, k]) => <tr key={k}><th>{l}</th>{COLS.map(([, z]) => <td key={z}>{frMoney((CLASSES as Record<string, { rates: Record<string, number> }>)[k].rates[z])}</td>)}</tr>)}</tbody>
      </table>
      <p>Chaque ordinateur portable, tablette, téléphone ou ordinateur de bureau voyage dans sa propre boîte au prix ci-dessus. Les accessoires voyagent sans frais dans la même boîte, ou au prix des accessoires si la commande ne contient pas d’ordinateur.</p>
      <h2>État</h2>
      <p>Chaque annonce indique l’état : neuf (jamais utilisé), boîte ouverte (article inutilisé) ou testé et usagé, catégorie A Excellent, B Bon ou C Passable. Les articles usagés sont vérifiés et testés par nous, et les prix dépendent de l’état. Ce qui est inclus est indiqué dans l’annonce.</p>
      <h2>Photos</h2>
      <p>Certaines photos sont des images du modèle et peuvent montrer un modèle ou une couleur semblable. L’article que vous recevez est le modèle exact, dans l’état décrit dans l’annonce. De vraies photos sont offertes par courriel sur demande.</p>
      <h2>Garantie et retours</h2>
      <p>Chaque article est couvert par la garantie Toronto Gadgets de 15 jours en cas de défaut majeur : réparation, remplacement ou remboursement. Les dommages après l’achat ne sont pas couverts. C’est notre propre garantie, pas celle du fabricant, qui n’est ni incluse ni assurée. Les détails sont sous <Link href="/fr/garantie">Garantie et retours</Link>. Rien dans ces conditions ne limite les droits que vous donnent les lois sur la protection du consommateur.</p>
      <h2>Marques</h2>
      <p>Toronto Gadgets est un revendeur indépendant, non affilié aux marques vendues ni autorisé ou commandité par elles.</p>
      <h2>Nous joindre</h2>
      <p>Écrivez à <a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a> pour toute question sur une commande. Notre <Link href="/privacy">politique de confidentialité</Link> est en anglais.</p>
    </article>
  );
}
