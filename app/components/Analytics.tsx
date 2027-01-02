"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { measure, privacySignal, setMeasurementConsent } from "../lib/measurement";
const KEY = "tg-analytics-choice-v2";
type Choice = "accepted" | "rejected" | null;
export default function Analytics() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const lastPage = useRef("");
  useEffect(() => {
    const signal = privacySignal();
    setBlocked(signal);
    let saved: Choice = null;
    try { const v = localStorage.getItem(KEY); if (v === "accepted" || v === "rejected") saved = v; } catch { setStorageError(true); }
    const effective = signal ? "rejected" : saved;
    setChoice(effective);
    setOpen(!saved && !signal);
    setReady(true);
    setMeasurementConsent(effective === "accepted");
    const sync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) {
        const next = event.newValue === "accepted" && !privacySignal() ? "accepted" : "rejected";
        setChoice(next); setMeasurementConsent(next === "accepted");
      }
    };
    window.addEventListener("storage", sync);
    const clicks = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.hasAttribute("data-quote-handoff")) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("mailto:")) measure("contact_click", "email");
      else if (href.startsWith("tel:")) measure("contact_click", "phone");
      else if (href.startsWith("https://api.whatsapp.com/") || href.startsWith("https://wa.me/")) measure("contact_click", "whatsapp");
    };
    document.addEventListener("click", clicks);
    return () => { window.removeEventListener("storage", sync); document.removeEventListener("click", clicks); };
  }, []);
  useEffect(() => {
    // The footer "Cookie choices" link reopens the panel once a choice is made.
    const reopen = () => setOpen(true);
    window.addEventListener("tg-open-cookies", reopen);
    return () => window.removeEventListener("tg-open-cookies", reopen);
  }, []);
  useEffect(() => {
    if (ready) setMeasurementConsent(choice === "accepted");
    if (!ready || choice !== "accepted") { lastPage.current = ""; return; }
    if (lastPage.current !== pathname) { measure("page_view"); lastPage.current = pathname; }
  }, [pathname, choice, ready]);
  function choose(next: Exclude<Choice, null>) {
    if (privacySignal()) next = "rejected";
    try { localStorage.setItem(KEY, next); } catch { setStorageError(true); }
    setMeasurementConsent(next === "accepted");
    setChoice(next); setOpen(false);
  }
  if (!ready) return null;
  if (!open) return null;
  if (pathname.startsWith("/fr/") && !blocked && !storageError) return (
    <section className="cookie-bar" aria-label="Choix des témoins">
      <p>Accepter le comptage des visites<span className="long"> avec Google Analytics</span>?<span className="long"> Aucune publicité.</span> <a href="/privacy">Détails (en anglais)</a></p>
      <div><button type="button" onClick={() => choose("rejected")}>Non merci</button><button type="button" onClick={() => choose("accepted")}>Accepter</button></div>
    </section>
  );
  const zh = /^\/zh\/(hans|hant)\//.exec(pathname)?.[1];
  if (zh && !blocked && !storageError) {
    const t = (a: string, b: string) => (zh === "hant" ? b : a);
    return (
      <section className="cookie-bar" aria-label={t("Cookie 选择", "Cookie 選擇")}>
        <p>{t("可以统计访问次数吗？", "可以統計瀏覽次數嗎？")}<span className="long">{t("使用 Google Analytics，没有广告。", "使用 Google Analytics，沒有廣告。")}</span> <a href="/privacy">{t("详情（英文）", "詳情（英文）")}</a></p>
        <div><button type="button" onClick={() => choose("rejected")}>{t("不用了", "不用了")}</button><button type="button" onClick={() => choose("accepted")}>{t("可以", "可以")}</button></div>
      </section>
    );
  }
  return (
    <section className="cookie-bar" aria-label="Cookie choices">
      <p>
        {blocked ? "Your browser asks sites not to track, so visit counting stays off." : <>OK to count visits<span className="long"> with Google Analytics</span>?<span className="long"> No ads.</span>{choice && ` It’s ${choice === "accepted" ? "on" : "off"} now.`}</>}
        {storageError && " Your browser can’t save this choice, so we may ask again."} <a href="/privacy">Details</a>
      </p>
      <div>
        {blocked
          ? <button type="button" onClick={() => setOpen(false)}>Close</button>
          : <><button type="button" onClick={() => choose("rejected")}>No thanks</button><button type="button" onClick={() => choose("accepted")}>OK</button></>}
      </div>
    </section>
  );
}
