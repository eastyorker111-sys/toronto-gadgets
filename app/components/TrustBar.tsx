import Icon from "./Icon";
/** The four promises shown near the top of the home, shop and product pages. */
export default function TrustBar({ className = "" }: { className?: string }) {
  return (
    <ul className={`tg-trust ${className}`}>
      <li><Icon name="bench" size={28} /><span><b>Tested by hand</b>Every device, before it’s listed</span></li>
      <li><Icon name="shield" size={28} /><span><b>15-day warranty</b>Our own, on everything</span></li>
      <li><Icon name="pin" size={28} /><span><b>Free Toronto pickup</b>Usually next business day</span></li>
      <li><Icon name="truck" size={28} /><span><b>Canada Post, tracked</b>Tracking number by email</span></li>
    </ul>
  );
}
