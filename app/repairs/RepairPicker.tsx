"use client";
// "Send a picture, get a quote": device, problem, model and photos go to the shop by email (worker/repair-quote.ts).
// WhatsApp and text stay as one-tap options with the same details written out.
import { useEffect, useRef, useState } from "react";
import { REPAIRS } from "../data/repairs";

const PHONE = "14372376895";
const MAX_PHOTOS = 4;
const WAYS = ["I'll drop it off", "Pick it up from me", "Come to me (house call)"];
type Photo = { blob: Blob; url: string };

/** Shrinks a photo to a 1600px JPEG. Redrawing it also drops the location a phone saves in the file. */
async function shrink(file: File): Promise<Photo> {
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    if (!blob) throw new Error("no picture");
    return { blob, url: URL.createObjectURL(blob) };
  } finally {
    URL.revokeObjectURL(src);
  }
}

/** With `device`, the page already names the device, so only its own problems are offered. */
export default function RepairPicker({ device, problems, way: firstWay = "" }: { device?: string; problems?: string[]; way?: string }) {
  const [key, setKey] = useState("phones");
  const [problem, setProblem] = useState("");
  const [model, setModel] = useState("");
  const [way, setWay] = useState(firstWay);
  const [area, setArea] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const live = useRef<Photo[]>([]);
  const thanks = useRef<HTMLElement>(null);
  // The form is much taller than the thank-you note, so bring the note back into view.
  useEffect(() => { if (state === "done") thanks.current?.scrollIntoView({ block: "center" }); }, [state]);
  useEffect(() => { live.current = photos; }, [photos]);
  useEffect(() => () => live.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const repair = REPAIRS.find((r) => r.key === key)!;
  const name = device ?? repair.name;
  const goesOut = way !== "" && way !== WAYS[0];
  const how = way && `${way}${goesOut && area.trim() ? `, ${area.trim()}` : ""}`;
  const message = `Hi Toronto Gadgets, I need a price. ${name}: ${problem || "not sure what's wrong"}. Model: ${model.trim() || "I'll send it"}. ${how ? `${how}. ` : ""}I'll send a picture too.`;
  const chip = (label: string, on: boolean, pick: () => void) => (
    <button key={label} type="button" aria-pressed={on} onClick={pick}>{label}</button>
  );

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const room = MAX_PHOTOS - photos.length;
    const results = await Promise.allSettled([...files].slice(0, room).map(shrink));
    const ready = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    setPhotos((old) => [...old, ...ready].slice(0, MAX_PHOTOS));
    if (ready.length < results.length) setError("We couldn't open one of those pictures. Try another one, or send it on WhatsApp.");
    else if (files.length > room) setError(`Up to ${MAX_PHOTOS} pictures, so we kept the first ones.`);
  }
  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    setPhotos((old) => old.filter((p) => p !== photo));
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!photos.length) return setError("Add at least one picture first.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Please enter your cell number with area code.");
    setError("");
    setState("sending");
    try {
      const form = new FormData();
      for (const [k, v] of Object.entries({ device: name, problem, model, email, phone, note: how, website: hp.current?.value ?? "" })) form.append(k, v);
      photos.forEach((p, i) => form.append("photo", p.blob, `photo-${i + 1}.jpg`));
      const r = await fetch("/api/repair-quote", { method: "POST", body: form });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      setState("done");
    } catch (err) {
      setError((err instanceof Error && !(err instanceof TypeError) && err.message) || "Your picture did not go through. Please send it on WhatsApp.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <section ref={thanks} className="shell" id="quote"><div className="rp-pick" role="status">
        <h2>Got your picture. Thank you!</h2>
        <p>We&apos;ll look at it and send your price to {email} or {phone}. Nothing starts until you say yes.</p>
      </div></section>
    );
  }
  return (
    <section className="shell" id="quote" aria-labelledby="rp-pick-h"><form className="rp-pick" onSubmit={send}>
      <h2 id="rp-pick-h">Have a picture? Send it for your repair quote</h2>
      {!device && (
        <div className="q" role="group" aria-label="Service">
          {REPAIRS.map((r) => chip(r.name, r.key === key, () => { setKey(r.key); setProblem(""); }))}
        </div>
      )}
      <div className="q" role="group" aria-label="Problem">
        {[...(problems ?? repair.points), "Something else"].map((p) => chip(p, p === problem, () => setProblem(p)))}
      </div>
      <div className="q" role="group" aria-label="Drop-off, pick-up or house call">
        {WAYS.map((w) => chip(w, w === way, () => setWay(w === way ? "" : w)))}
      </div>
      {goesOut && (
        <label className="area">Your area or postal code
          <input value={area} maxLength={60} required autoComplete="postal-code" placeholder="Etobicoke, Markham, M4E…" onChange={(e) => setArea(e.target.value)} />
        </label>
      )}
      <div className="pics">
        {photos.map((p, i) => (
          <span key={p.url} className="pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={`Your picture ${i + 1}`} />
            <button type="button" aria-label={`Remove picture ${i + 1}`} onClick={() => remove(p)}>×</button>
          </span>
        ))}
        {photos.length < MAX_PHOTOS && (
          <label className="add">
            <input type="file" accept="image/*" multiple onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d="M3 7.5h4L8.8 5h6.4L17 7.5h4V19H3Z" /><circle cx="12" cy="13" r="3.6" /></svg>
            <span>{photos.length ? "Add another" : "Add a picture of the problem (needed)"}</span>
          </label>
        )}
      </div>
      <div className="go">
        <label>Model, if you know it
          <input value={model} maxLength={80} placeholder="iPhone 14, OptiPlex 7010…" onChange={(e) => setModel(e.target.value)} />
        </label>
        <label>Your email
          <input type="email" value={email} maxLength={120} required autoComplete="email" placeholder="you@example.com" onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Your cell number
          <input type="tel" value={phone} maxLength={30} required autoComplete="tel" placeholder="416 555 0123" onChange={(e) => setPhone(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Get my quote →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Or send it on <a href={`https://api.whatsapp.com/send?phone=${PHONE}&text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a> or by <a href={`sms:+${PHONE}?&body=${encodeURIComponent(message)}`}>text</a>. We only use your pictures and contact to give you a price.</p>
    </form></section>
  );
}
