import type { Metadata } from "next";
import Buying from "./Buying";
import "../magazine.css";
import "../partners/partners.css";
import "./buying.css";
export const metadata: Metadata = { title: { absolute: "What to pay | Toronto Gadgets" }, robots: { index: false, follow: false } };
export default function Page() { return <div className="mag"><Buying /></div>; }
