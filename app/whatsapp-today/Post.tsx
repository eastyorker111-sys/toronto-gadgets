"use client";
import { useEffect, useState } from "react";
import { hasChannel } from "../components/WhatsAppFollow";
import { contactLinks } from "../data/contact";
import { laptopMedia, pick, useToday } from "../lib/daily";
import { shopItems } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
// @ts-ignore plain JS module
import { CHANNEL_ABOUT, CHANNEL_NAME, channelPost } from "../../shop/whatsapp.mjs";

function Copy({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setSaid("Copied"); } catch { setSaid("Hold the words to copy"); }
    setTimeout(() => setSaid(""), 2500);
  };
  return <button type="button" className="mbtn o" onClick={copy} aria-live="polite">{said || label}</button>;
}

export default function Post() {
  const { items, live } = useLiveShop();
  const day = useToday("");
  const [slow, setSlow] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  useEffect(() => { const t = setTimeout(() => setSlow(true), 8000); return () => clearTimeout(t); }, []);

  // Only today's live price and stock are good enough to post.
  const p = live && day ? pick(day, items) : null;
  const saved = p && shopItems.find((i) => i.sku === p.sku);
  // The price is drawn on the picture, so a picture made before a change is not offered.
  const current = !!p && !!saved && saved.price === p.price && saved.condition === p.condition && saved.specs.join() === p.specs.join();
  const card = current ? laptopMedia[p.sku]?.card : undefined;
  const text: string = p ? channelPost(p) : "";
  const name = `laptop-of-the-day-${day}.jpg`;

  // The picture is fetched ahead, because phones only open the share list right after a tap.
  useEffect(() => {
    setFile(null);
    if (!card) return;
    let on = true;
    fetch(card).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (on && b) setFile(new File([b], name, { type: "image/jpeg" })); }).catch(() => {});
    return () => { on = false; };
  }, [card, name]);

  const share = async () => {
    setNote("");
    const copied = navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false);
    const data: ShareData = file ? { files: [file], text } : { text };
    if (!navigator.share || (file && !navigator.canShare?.(data))) { setNote("This phone or computer can't open WhatsApp from here. Use the two buttons below."); return; }
    try { await navigator.share(data); } catch (e) { if ((e as Error).name !== "AbortError") setNote("That didn't open. Use the two buttons below."); return; }
    if (await copied) setNote("If the words didn't come along, hold the caption box and tap Paste. They're already copied.");
  };

  const date = day && new Date(`${day}T12:00:00Z`).toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <div className="mag shell wt">
      <h1>Today&apos;s WhatsApp post</h1>
      <p className="lead">{date || "\u00a0"}</p>
      {!p && <p className="wt-wait" role="status">{live ? "No laptop is in stock to post today." : slow ? <>Today&apos;s price didn&apos;t load. <button type="button" onClick={() => location.reload()}>Try again</button></> : "Checking today's price and stock…"}</p>}
      {p && (
        <div className="wt-grid">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {card ? <img className="wt-pic" src={card} width={1080} height={1080} alt={`${p.name}, today's picture`} /> : <p className="wt-wait">This laptop just changed, so its picture isn&apos;t ready yet. Post the words alone, or come back in a few hours.</p>}
          <div>
            <button type="button" className="mbtn wt-go" onClick={share} disabled={!!card && !file}>{card && !file ? "Getting the picture…" : "Post to WhatsApp"}</button>
            <p className="wt-note" role="status">{note || "Pick WhatsApp, then your channel, then Send."}</p>
            <p className="wt-msg">{text}</p>
            <div className="wt-acts">
              <Copy text={text} label="Copy the words" />
              {card && <a className="mbtn o" href={card} download={name}>Save the picture</a>}
              {hasChannel && <a className="mbtn o" href={contactLinks.whatsAppChannel} target="_blank" rel="noopener noreferrer">Open the channel</a>}
            </div>
            <p className="wt-note">Channel not in the list? Save the picture, open your channel in WhatsApp, add the picture and paste the words.</p>
          </div>
        </div>
      )}
      {!hasChannel && (
        <section className="wt-setup">
          <h2>First time: open the channel</h2>
          <ol>
            <li>Update WhatsApp, then open it on the phone that will post.</li>
            <li>Tap <b>Updates</b>, then the <b>+</b> beside Channels, then <b>Create channel</b>.</li>
            <li>Name it <b>{CHANNEL_NAME}</b>.</li>
            <li>Paste this description: <span className="wt-msg">{CHANNEL_ABOUT}</span> <Copy text={CHANNEL_ABOUT} label="Copy the description" /></li>
            <li>Add our logo: <a className="mbtn o" href="/brand/whatsapp-channel.png" download="toronto-gadgets-channel.png">Save the logo</a></li>
            <li>Tap <b>Create channel</b>, then make the first post with the button above.</li>
            <li>Tap the channel&apos;s name, then <b>Copy link</b>, and send that link to Claude. &ldquo;Follow us on WhatsApp&rdquo; then goes on the website.</li>
          </ol>
          <p className="wt-note">Followers never see your number, and they can&apos;t write in the channel. Each post has our chat link, so they can ask us there.</p>
        </section>
      )}
    </div>
  );
}
