import "../shop/shop.css";
import "../shop/tools.css";
import Finder from "./Finder";
export const metadata = {
  title: "Find your laptop in three taps | Toronto Gadgets",
  description: "Tell us what it’s for, your budget and what matters most. We show the tested laptops in Toronto that fit, with a price and a plain reason for each.",
  alternates: { canonical: "/find" },
};
export default function Page() { return <Finder />; }
