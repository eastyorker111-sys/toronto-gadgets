import Image from "next/image";
// @ts-ignore plain JS module
import { REVIEW_URL } from "../../shop/review.mjs";
/** Home page: past buyers can review us on Google. No rating is shown and none is suggested (Google rules). */
export default function ReviewBand() {
  return (
    <section className="shell review-band" aria-labelledby="review-h">
      <div className="in">
        <div>
          <h2 id="review-h">Bought from us? <em className="it">Tell others how it went.</em></h2>
          <p>Good or bad, an honest Google review helps the next buyer, and helps us do better.</p>
          <a className="mbtn" href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Write a Google review →</a>
        </div>
        <figure><Image src="/brand/review-qr.svg" width={150} height={150} alt="QR code for our Google review page" unoptimized /><figcaption>Or scan with your phone</figcaption></figure>
      </div>
    </section>
  );
}
