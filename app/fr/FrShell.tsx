"use client";
import Link from "next/link";
import { useEffect } from "react";
import Brand from "../components/Brand";
import Icon from "../components/Icon";
import { useCart } from "../lib/cart";
/** French header. fr.css hides the English header and footer on these pages. */
export default function FrHeader() {
  const count = useCart().reduce((n, l) => n + l.quantity, 0);
  useEffect(() => { document.documentElement.lang = "fr-CA"; return () => { document.documentElement.lang = "en"; }; }, []);
  return (
    <div className="fr-hdr" role="banner">
      <div className="shell">
        <Link href="/languages/french" className="tg-logo" aria-label="Toronto Gadgets, accueil en français"><Brand /></Link>
        <nav aria-label="Navigation principale">
          <Link href="/fr/ordinateurs">Portables</Link>
          <Link href="/languages/french/repair">Réparation</Link>
          <Link href="/fr/garantie">Garantie</Link>
          <Link href="/" hrefLang="en" lang="en">English</Link>
        </nav>
        <Link href="/fr/panier" className="tg-cart" aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}><Icon name="bag" size={19} /><span className="t">Panier</span> <em>{count}</em></Link>
      </div>
    </div>
  );
}
