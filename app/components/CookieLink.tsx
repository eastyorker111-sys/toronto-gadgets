"use client";
export default function CookieLink() {
  return <button type="button" className="linkish foot-cookie" onClick={() => window.dispatchEvent(new Event("tg-open-cookies"))}>Cookie choices</button>;
}
