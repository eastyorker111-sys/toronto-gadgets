"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearCart } from "../../lib/cart";
import Icon from "../../components/Icon";
import { REVIEW_URL } from "../../../shop/review.mjs";

// Google Customer Reviews (free, run by Merchant Center 5938153476): after a paid order, Google shows
// the buyer an opt-in box and later emails them a short survey. Ratings feed the store's stars on Google.
const GCR_MERCHANT_ID = 5938153476;
type Survey = { email: string; country: string; deliveryDate: string; orderId: string };
declare global { interface Window { gapi?: any; renderOptIn?: () => void } }
function showReviewOptIn(s: Survey) {
  window.renderOptIn = () => window.gapi?.load("surveyoptin", () => {
    window.gapi.surveyoptin.render({
      merchant_id: GCR_MERCHANT_ID,
      order_id: s.orderId,
      email: s.email,
      delivery_country: s.country,
      estimated_delivery_date: s.deliveryDate,
      opt_in_style: "CENTER_DIALOG",
    });
  });
  if (document.getElementById("gcr-platform")) return;
  const tag = document.createElement("script");
  tag.id = "gcr-platform";
  tag.src = "https://apis.google.com/js/platform.js?onload=renderOptIn";
  tag.async = true;
  tag.defer = true;
  document.head.appendChild(tag);
}
export default function Thanks() {
  const [number, setNumber] = useState("");
  useEffect(() => {
    clearCart();
    // Square sends buyers back with ?orderId=…; ask the shop for the order number (this also emails the order to us).
    const id = new URLSearchParams(location.search).get("orderId");
    if (id) fetch(`/api/shop/order?orderId=${encodeURIComponent(id)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d?.number) setNumber(d.number); if (d?.paid && d?.survey) showReviewOptIn(d.survey); }).catch(() => {});
  }, []);
  return (
    <div className="shell cart-empty rise">
      <span className="thanks-tick"><Icon name="check" size={34} /></span>
      <h1>Thank you for your order</h1>
      {number && <p className="order-no">Your order number is <strong>#{number}</strong></p>}
      <p>Square has emailed your receipt{number ? " with this order number" : ""}. We’ll text or WhatsApp you shortly to confirm pickup or delivery.</p>
      <p>Questions? Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <p className="spread"><strong>Spread the love</strong>We put real effort into every device, and we’d like that effort to speak for itself. Once you’ve tried yours, tell others how it went: <a href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Review us on Google</a>.</p>
      <Link className="button" href="/shop">Back to the shop</Link>
    </div>
  );
}
