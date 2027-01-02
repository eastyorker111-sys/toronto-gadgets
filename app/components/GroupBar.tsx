"use client";
// "Welcome, <group>" strip for people who came through their group's store link (/g/<code>). Nobody else sees it.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { dropRef, freshRef, REF_EVENT, type Ref } from "../lib/ref";
// @ts-ignore plain JS module shared with the Worker
import { BENEFITS, readBenefit } from "../../shop/groups.mjs";
import "./group-bar.css";

export default function GroupBar() {
  const [group, setGroup] = useState<Ref | null>(null);
  useEffect(() => {
    const show = async () => { const r = await freshRef(); setGroup(r?.kind === "group" && r.name ? r : null); };
    show();
    addEventListener(REF_EVENT, show);
    return () => removeEventListener(REF_EVENT, show);
  }, []);
  const path = usePathname(), fr = path.startsWith("/fr/"), zh = /^\/zh\/(hans|hant)\//.exec(path)?.[1];
  const say = (en: string, french: string, hans: string, hant: string) => (fr ? french : zh ? (zh === "hant" ? hant : hans) : en);
  if (!group) return null;
  const extra = BENEFITS[readBenefit(group.benefit) as keyof typeof BENEFITS];
  return (
    <aside className="tg-group" aria-label="Your group">
      <p><b>{say("Welcome, ", "Bienvenue, ", "欢迎，", "歡迎，")}{group.name}{zh ? "。" : "."}</b> {say(extra.line, extra.fr, extra.zh[0], extra.zh[1])}</p>
      <button type="button" onClick={dropRef}>{say("Not your group?", "Pas votre groupe?", "不是您的团体？", "不是您的團體？")}</button>
    </aside>
  );
}
