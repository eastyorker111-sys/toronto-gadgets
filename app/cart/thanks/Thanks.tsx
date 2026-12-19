"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearCart } from "../../lib/cart";
import Icon from "../../components/Icon";
export default function Thanks() {
  const [number, setNumber] = useState("");
  useEffect(() => {
    clearCart();
    // Square sends buyers back with ?orderId=…; ask the shop for the order number (this also emails the order to us).
    const id = new URLSearchParams(location.search).get("orderId");
    if (id) fetch(`/api/shop/order?orderId=${encodeURIComponent(id)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d?.number) setNumber(d.number); }).catch(() => {});
  }, []);
  return (
    <div className="shell cart-empty rise">
      <span className="thanks-tick"><Icon name="check" size={34} /></span>
      <h1>Thank you for your order</h1>
      {number && <p className="order-no">Your order number is <strong>#{number}</strong></p>}
      <p>Square has emailed your receipt{number ? " with this order number" : ""}. We’ll text or WhatsApp you shortly to confirm pickup or delivery.</p>
      <p>Questions? Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <Link className="button" href="/shop">Back to the shop</Link>
    </div>
  );
}
