import Link from "next/link";
import FrHeader from "./FrShell";
import "../shop/shop.css";
import "../shop/tools.css";
import "../shop/product.css";
import "./fr.css";
export default function FrLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fr-site" lang="fr-CA">
      <FrHeader />
      {children}
      <div className="fr-foot" role="contentinfo">
        <div className="shell">
          <p><b>Toronto Gadgets</b>Ordinateurs portables testés à Toronto, livrés partout au Canada par Postes Canada. Vous pouvez nous écrire en français; nous répondons en anglais simple.</p>
          <p><a href="tel:+14372376895">+1 (437) 237-6895</a><a href="mailto:info@torontogadgets.com">info@torontogadgets.com</a></p>
          <p><Link href="/fr/garantie">Garantie et retours</Link><Link href="/fr/conditions">Conditions de vente</Link><Link href="/privacy" hrefLang="en">Confidentialité (en anglais)</Link><Link href="/languages">Autres langues</Link></p>
          <p className="fine">Toronto Gadgets est un revendeur indépendant, non affilié aux marques vendues ni autorisé ou commandité par elles. Les noms de marques et de produits appartiennent à leurs propriétaires et servent uniquement à décrire les produits. © {new Date().getFullYear()} Toronto Gadgets, nom commercial d’East Yorker Corp, Toronto (Ontario), Canada.</p>
        </div>
      </div>
    </div>
  );
}
