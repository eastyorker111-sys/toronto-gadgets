"use client";
import { useState } from "react";
// @ts-ignore plain JS module
import { phoneDigits, reviewMessage, smsLink, whatsAppLink } from "../../shop/review.mjs";
/** Types the review message for one buyer. Everything stays in this browser; nothing is saved or sent. */
export default function Helper() {
  const [name, setName] = useState("");
  const [item, setItem] = useState("");
  const [phone, setPhone] = useState("");
  const [copied, setCopied] = useState(false);
  const message: string = reviewMessage({ name, item });
  const ok = !!phoneDigits(phone);
  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <div className="mag shell rh">
      <h1>Ask for a review</h1>
      <p className="lead">For anyone who bought in person, on Marketplace or on Kijiji. Send it once they have the device.</p>
      <div className="rh-grid">
        <div className="rh-form">
          <label>First name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
          <label>What they bought<input value={item} onChange={(e) => setItem(e.target.value)} placeholder="ThinkPad T14" autoComplete="off" /></label>
          <label>Phone number<input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="416 555 0123" autoComplete="off" /></label>
          <p className="rh-note">{phone && !ok ? "That number needs 10 digits." : "No number? Copy the message and paste it in the Marketplace or Kijiji chat."}</p>
        </div>
        <div className="rh-out">
          <p className="rh-msg">{message}</p>
          <div className="rh-acts">
            {ok && <a className="mbtn" href={whatsAppLink(phone, message)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            {ok && <a className="mbtn" href={smsLink(phone, message)}>Text message</a>}
            <button type="button" className="mbtn o" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy message"}</button>
          </div>
        </div>
      </div>
      <p className="rh-rule">Google&apos;s rules: ask every buyer, happy or not. Never offer a discount or gift, and never suggest stars or what to write.</p>
    </div>
  );
}
