"use client";
// Ask for a store link: one email to the shop inbox (worker/contact.ts). Nothing is stored on the website.
import { useEffect, useRef, useState } from "react";
import { sendMessage } from "../lib/send-message";

const KINDS = ["Company", "Association", "Alumni group", "Union", "Club or community", "Something else"];

export default function GroupForm() {
  const [kind, setKind] = useState(KINDS[0]);
  const [f, setF] = useState({ group: "", people: "", name: "", email: "", note: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((o) => ({ ...o, [k]: e.target.value }));
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    const message = [`Group: ${f.group}`, `Type: ${kind}`, `People: ${f.people || "Not given"}`, "", f.note || "No note."].join("\n");
    const problem = await sendMessage({ topic: "Group store link", name: f.name, contact: f.email.trim(), message, website: hp.current?.value ?? "" });
    setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rp-pick ct-form" role="status">
        <h2>Got it. Thank you!</h2>
        <p>We&apos;ll write to you at {f.email} about the link for {f.group}.</p>
      </div>
    );
  }
  return (
    <form className="rp-pick ct-form" onSubmit={send} aria-labelledby="gs-form-h">
      <h2 id="gs-form-h">Ask for your link</h2>
      <div className="q" role="group" aria-label="What kind of group is it?">
        {KINDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
      </div>
      <div className="go">
        <label>Name of your group
          <input value={f.group} required maxLength={60} autoComplete="organization" placeholder="As your people should see it" onChange={set("group")} />
        </label>
        <label>How many people, roughly? (optional)
          <input value={f.people} maxLength={30} inputMode="numeric" placeholder="e.g. 40" onChange={set("people")} />
        </label>
      </div>
      <div className="go">
        <label>Your name
          <input value={f.name} required maxLength={100} autoComplete="name" onChange={set("name")} />
        </label>
        <label>Your email
          <input type="email" value={f.email} required maxLength={120} autoComplete="email" placeholder="Where we answer you" onChange={set("email")} />
        </label>
      </div>
      <label className="gs-note">Anything we should know? (optional)
        <textarea rows={3} maxLength={1500} value={f.note} placeholder="What your people usually need, or a question for us." onChange={set("note")} />
      </label>
      <div className="go">
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Ask for a link →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Free to ask. We only use your email to answer you. No newsletters.</p>
    </form>
  );
}
