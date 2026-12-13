"use client";
import Link from "next/link";
import { useEffect } from "react";
import { clearCart } from "../../lib/cart";
import Icon from "../../components/Icon";
export default function Thanks() {
  useEffect(() => clearCart(), []);
  return (
    <div className="shell cart-empty rise">
      <span className="thanks-tick"><Icon name="check" size={34} /></span>
      <h1>Thank you for your order</h1>
      <p>Square has emailed your receipt. We’ll text or WhatsApp you shortly to confirm pickup or delivery.</p>
      <p>Questions? Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <Link className="button" href="/shop">Back to the shop</Link>
    </div>
  );
}
