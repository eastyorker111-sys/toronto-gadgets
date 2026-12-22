import type { Metadata } from "next";
import "../magazine.css";
import "./helper.css";
import Helper from "./Helper";
// Shop tool for sales outside the website (Marketplace, Kijiji, in person). Not linked or indexed.
export const metadata: Metadata = { title: "Review message helper | Toronto Gadgets", robots: { index: false, follow: false } };
export default function Page() { return <Helper />; }
