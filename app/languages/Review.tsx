import Icon from "../components/Icon";
import { contactLinks } from "../data/contact";
import type { LangPage } from "../data/languages";
import { REVIEW_URL } from "../../shop/review.mjs";

/** The footer's review row in the page's own language; languages.css hides the English one there. */
export default function Review({ l }: { l: LangPage }) {
  const [title, text, button] = l.review;
  return (
    <section className="shell lg-review">
      <p><strong>{title}</strong>{text}</p>
      <a className="mbtn" href={REVIEW_URL} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={20} />{button}</a>
      <a className="see" href={contactLinks.googleMaps} target="_blank" rel="noopener noreferrer" dir="ltr">Google Maps ↗</a>
    </section>
  );
}
