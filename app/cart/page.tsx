import "../shop/shop.css";
import CartView from "./CartView";
export const metadata = { title: "Your cart | Toronto Gadgets", robots: { index: false } };
export default function Cart() { return <CartView />; }
