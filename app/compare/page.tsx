import "../shop/shop.css";
import "../shop/tools.css";
import Compare from "./Compare";
export const metadata = {
  title: "Compare laptops side by side | Toronto Gadgets",
  description: "Put up to three of our computers side by side: price, condition, processor, memory, storage and screen.",
  alternates: { canonical: "/compare" },
  robots: { index: false, follow: true },
};
export default function Page() { return <Compare />; }
