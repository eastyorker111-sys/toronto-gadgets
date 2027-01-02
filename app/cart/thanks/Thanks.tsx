"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clearCart } from "../../lib/cart";
import Icon from "../../components/Icon";
import WhatsAppFollow from "../../components/WhatsAppFollow";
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
  const [lang, setLang] = useState(""); // "fr", "hans" or "hant": set by that cart just before paying
  useEffect(() => {
    clearCart();
    try { setLang(sessionStorage.getItem("tg-lang") || ""); sessionStorage.removeItem("tg-lang"); } catch {}
    // Square sends buyers back with ?orderId=…; ask the shop for the order number (this also emails the order to us).
    const id = new URLSearchParams(location.search).get("orderId");
    if (id) fetch(`/api/shop/order?orderId=${encodeURIComponent(id)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d?.number) setNumber(d.number); if (d?.paid && d?.survey) showReviewOptIn(d.survey); }).catch(() => {});
  }, []);
  if (lang === "hans" || lang === "hant") {
    const t = (a: string, b: string) => (lang === "hant" ? b : a);
    return (
      <div className="shell cart-empty rise" lang={`zh-${lang === "hant" ? "Hant" : "Hans"}`}>
        <span className="thanks-tick"><Icon name="check" size={34} /></span>
        <h1>{t("感谢您的订单", "多謝您的訂單")}</h1>
        {number && <p className="order-no">{t("您的订单号是", "您的訂單編號是")} <strong>#{number}</strong></p>}
        <p>{t("Square 已把收据发到您的电邮。我们很快会用短信或 WhatsApp 跟您确认自取或送货。", "Square 已把收據發到您的電郵。我們很快會用短訊或 WhatsApp 跟您確認自取或送貨。")}</p>
        <p>{t("有问题？请致电或用 WhatsApp 联系：", "有問題？請致電或用 WhatsApp 聯絡：")}<a href="tel:+14372376895">+1 (437) 237-6895</a></p>
        <p className="spread"><strong>{t("把好意传下去", "把好意傳開去")}</strong>{t("我们用心对待每一台设备。试用之后，告诉大家您的体验：", "我們用心對待每一部機。試用之後，告訴大家您的體驗：")}<a href={REVIEW_URL} target="_blank" rel="noopener noreferrer">{t("在 Google 上评价我们", "在 Google 上評價我們")}</a></p>
        <Link className="button" href={`/zh/${lang}/laptops`}>{t("返回笔记本电脑", "返回手提電腦")}</Link>
      </div>
    );
  }
  if (lang === "fr") return (
    <div className="shell cart-empty rise" lang="fr-CA">
      <span className="thanks-tick"><Icon name="check" size={34} /></span>
      <h1>Merci pour votre commande</h1>
      {number && <p className="order-no">Votre numéro de commande est <strong>#{number}</strong></p>}
      <p>Square vous a envoyé votre reçu par courriel. Nous vous écrirons sous peu par texto ou WhatsApp pour confirmer le ramassage ou la livraison.</p>
      <p>Des questions? Appelez-nous ou écrivez-nous sur WhatsApp au <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <p className="spread"><strong>Passez le mot</strong>Nous mettons de vrais efforts dans chaque appareil. Une fois le vôtre essayé, racontez aux autres comment ça s’est passé : <a href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Laissez un avis sur Google</a>.</p>
      <Link className="button" href="/fr/ordinateurs">Retour aux ordinateurs</Link>
    </div>
  );
  return (
    <div className="shell cart-empty rise">
      <span className="thanks-tick"><Icon name="check" size={34} /></span>
      <h1>Thank you for your order</h1>
      {number && <p className="order-no">Your order number is <strong>#{number}</strong></p>}
      <p>Square has emailed your receipt{number ? " with this order number" : ""}. We’ll text or WhatsApp you shortly to confirm pickup or delivery.</p>
      <p>Questions? Call or WhatsApp <a href="tel:+14372376895">+1 (437) 237-6895</a>.</p>
      <p className="spread"><strong>Spread the love</strong>We put real effort into every device, and we’d like that effort to speak for itself. Once you’ve tried yours, tell others how it went: <a href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Review us on Google</a>.</p>
      <WhatsAppFollow />
      <Link className="button" href="/shop">Back to the shop</Link>
    </div>
  );
}
