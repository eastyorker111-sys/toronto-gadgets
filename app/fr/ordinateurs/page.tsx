import type { Metadata } from "next";
import { shopItems } from "../../lib/shop";
// @ts-ignore plain JS module shared with the build scripts
import { frenchItems } from "../../../shop/french.mjs";
import FrList from "./FrList";
export const metadata: Metadata = {
  title: { absolute: "Ordinateurs portables usagés et neufs, livrés partout au Canada | Toronto Gadgets" },
  description: "ThinkPad, Dell, HP et Surface testés à Toronto, garantie de 15 jours. Livraison au Québec et partout au Canada par Postes Canada, avec suivi.",
  alternates: { canonical: "/fr/ordinateurs", languages: { "en-CA": "/shop", "fr-CA": "/fr/ordinateurs", "x-default": "/shop" } },
};
export default function Ordinateurs() {
  return (
    <>
      <header className="shell fr-head">
        <h1>Ordinateurs portables testés, livrés partout au Canada</h1>
        <p>Usagés, à boîte ouverte ou neufs. Chaque appareil usagé est testé à la main et son état est décrit honnêtement. Garantie de 15 jours, livraison par Postes Canada avec suivi.</p>
      </header>
      <FrList ids={frenchItems(shopItems).map((i: { id: string }) => i.id)} />
    </>
  );
}
