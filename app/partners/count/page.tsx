import type { Metadata } from "next";
import Count from "./Count";
import "../../magazine.css";
import "../partners.css";
export const metadata: Metadata = { title: { absolute: "Partner sales | Toronto Gadgets" }, robots: { index: false, follow: false } };
export default function Page() { return <div className="mag"><Count /></div>; }
