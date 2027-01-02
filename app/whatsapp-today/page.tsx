import type { Metadata } from "next";
import "../magazine.css";
import "./post.css";
import Post from "./Post";
// Shop tool: today's picture and words, ready for the WhatsApp channel. Not linked or indexed.
export const metadata: Metadata = { title: "Today's WhatsApp post | Toronto Gadgets", robots: { index: false, follow: false } };
export default function Page() { return <Post />; }
