/** Emails a message to the shop (worker/contact.ts). Returns "" when sent, or what to tell the customer. */
export async function sendMessage(body: { topic: string; name: string; contact: string; message: string; website?: string }): Promise<string> {
  const failed = "Your message did not go through. Please send it on WhatsApp or email info@torontogadgets.com.";
  try {
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) return "";
    const d = await r.json().catch(() => ({}));
    return d.error || failed;
  } catch {
    return failed;
  }
}
