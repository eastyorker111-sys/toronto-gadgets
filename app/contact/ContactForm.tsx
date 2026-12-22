"use client";
// Message form for shoppers. Goes to the shop inbox by email (worker/contact.ts); WhatsApp and text stay one tap away.
import { useEffect, useRef, useState } from "react";
import { sendMessage } from "../lib/send-message";

const TOPICS = ["A product", "My order", "Find me something", "Warranty", "Something else"];
const HINTS: Record<string, string> = {
  "A product": "Which one, and what would you like to know?",
  "My order": "Your name on the order, and how we can help.",
  "Find me something": "What it's for, and roughly what you want to spend.",
  Warranty: "What you bought and what's going wrong.",
  "Something else": "Tell us what's on your mind.",
};

export default function ContactForm() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  // "Ask us to find one" links arrive as /contact?find=<model>#message.
  useEffect(() => {
    const find = (new URLSearchParams(window.location.search).get("find") || "").slice(0, 150);
    if (!find) return;
    setTopic("Find me something");
    setMessage(`I'm looking for a ${find}. `);
  }, []);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    const problem = await sendMessage({ topic, name, contact, message, website: hp.current?.value ?? "" });
    if (problem) setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rp-pick ct-form" role="status">
        <h2>Got it. Thank you!</h2>
        <p>We&apos;ll answer you at {contact}.</p>
      </div>
    );
  }
  return (
    <form className="rp-pick ct-form" onSubmit={send} aria-labelledby="ct-form-h">
      <h2 id="ct-form-h">Send us a message</h2>
      <div className="q" role="group" aria-label="What is it about?">
        {TOPICS.map((t) => <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>)}
      </div>
      <label>Your message
        <textarea rows={4} required maxLength={3000} value={message} placeholder={HINTS[topic]} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <div className="go">
        <label>Your name
          <input value={name} maxLength={100} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Your email or phone
          <input value={contact} maxLength={250} required autoComplete="email" placeholder="Where we answer you" onChange={(e) => setContact(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">We only use your contact to answer you. No newsletters.</p>
    </form>
  );
}
