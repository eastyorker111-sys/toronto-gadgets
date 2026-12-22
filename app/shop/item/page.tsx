// Products added in Square after the last site build open here (/shop/item?id=...) until the next build.
import "../shop.css";
import "../tools.css";
import "../product.css";
import ItemFromUrl from "./ItemFromUrl";
export const metadata = { title: "Shop | Toronto Gadgets", robots: { index: false } };
export default function Item() { return <ItemFromUrl />; }
