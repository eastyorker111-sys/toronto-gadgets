// Doorway under the shop's products: type the device here, finish on /request.
import "./request.css";
export default function RequestStrip() {
  return (
    <section className="find-strip rq-strip" aria-labelledby="rq-strip-h">
      <div><h2 id="rq-strip-h">Don’t see it? <em>We’ll look for it.</em></h2><p>Tell us what you want. We’ll email you when we find one.</p></div>
      <form action="/request" method="get">
        <label><span className="sr-only">Which device do you want?</span><input name="device" required maxLength={150} placeholder="e.g. MacBook Air M2" /></label>
        <button type="submit">Find it for me →</button>
      </form>
    </section>
  );
}
