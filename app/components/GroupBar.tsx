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
  const fr = usePathname().startsWith("/fr/");
  if (!group) return null;
  const extra = BENEFITS[readBenefit(group.benefit) as keyof typeof BENEFITS];
  return (
    <aside className="tg-group" aria-label="Your group">
      <p><b>{fr ? "Bienvenue" : "Welcome"}, {group.name}.</b> {fr ? extra.fr : extra.line}</p>
      <button type="button" onClick={dropRef}>{fr ? "Pas votre groupe?" : "Not your group?"}</button>
    </aside>
  );
}
