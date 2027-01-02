import CartView from "../../cart/CartView";
export const metadata = { title: { absolute: "Votre panier | Toronto Gadgets" }, robots: { index: false } };
export default function Panier() { return <CartView lang="fr" />; }
