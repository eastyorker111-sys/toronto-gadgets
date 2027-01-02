// A small line under an email field: follow us for deals. No email list, so nothing is collected.
import { contactLinks } from "../data/contact";
import { hasChannel } from "./WhatsAppFollow";
import "./follow.css";

export default function FollowUs() {
  return (
    <p className="follow">
      Follow us on <a href={contactLinks.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>{hasChannel ? ", " : " and "}
      <a href={contactLinks.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
      {hasChannel && <> and <a href={contactLinks.whatsAppChannel} target="_blank" rel="noopener noreferrer">WhatsApp</a></>} for deals
    </p>
  );
}
