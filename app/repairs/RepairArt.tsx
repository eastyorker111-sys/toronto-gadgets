// Pictures for the repair services: shop cut-outs where we have one, drawn art for the rest.
import Image from "next/image";

const PHOTO: Record<string, [string, number, number]> = {
  laptops: ["/repairs/laptop.webp", 720, 466],
  apple: ["/repairs/macbook.webp", 720, 416],
  desktops: ["/tg-float/TG-002.webp", 720, 720],
  business: ["/tg-cut/hub.webp", 720, 560],
};

export function CrackedPhone() {
  return (
    <svg viewBox="0 0 150 290" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="rp-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d7a79" /><stop offset=".55" stopColor="#293b3b" /><stop offset="1" stopColor="#a8703a" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="146" height="286" rx="26" fill="#1c2929" />
      <rect x="9" y="9" width="132" height="272" rx="20" fill="url(#rp-glass)" />
      <rect x="54" y="18" width="42" height="11" rx="5.5" fill="#1c2929" />
      <g fill="none" stroke="#f8efd9" strokeLinejoin="round" strokeLinecap="round">
        <path strokeWidth="1.8" d="M104 84 88 60 92 36 M104 84l22-20 15-4 M104 84l20 22 17 8 M104 84l-6 34 12 30-8 36 M104 84 74 98 48 92 9 112 M104 84 80 72 58 50 30 44" />
        <path strokeWidth="1" opacity=".8" d="m88 60 38 4-2 42-26 12-24-20 6-26Z M92 36l34 28 M124 106l-14 42-36-50 M80 72 48 92 58 50 88 60 M98 118l-50-26 M110 148l31-34" />
      </g>
    </svg>
  );
}

function RamAndSsd() {
  return (
    <svg viewBox="0 0 260 190" aria-hidden="true" focusable="false">
      <g transform="rotate(-9 130 60)">
        <path d="M12 26h236v62H138v-7h-10v7H12Z" fill="#2f5a4a" />
        {[24, 60, 96, 142, 178, 214].map((x) => <rect key={x} x={x} y="37" width="26" height="30" rx="2" fill="#1c2929" />)}
        {Array.from({ length: 26 }, (_, i) => (i === 13 ? null : <rect key={i} x={17 + i * 8.8} y="77" width="5" height="11" fill="#d9a94a" />))}
      </g>
      <g transform="rotate(5 130 150)">
        <rect x="30" y="122" width="200" height="46" rx="4" fill="#293b3b" />
        <rect x="52" y="130" width="50" height="30" rx="2" fill="#0f1717" /><rect x="110" y="130" width="50" height="30" rx="2" fill="#0f1717" />
        <rect x="168" y="134" width="24" height="22" rx="2" fill="#4f605c" />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x="30" y={126 + i * 5.6} width="11" height="3.4" fill="#d9a94a" />)}
        <path d="M230 138a7 7 0 0 0 0 14Z" fill="#f3e6c4" />
      </g>
    </svg>
  );
}

export default function RepairArt({ name, priority }: { name: string; priority?: boolean }) {
  if (name === "phones") return <CrackedPhone />;
  if (name === "upgrades") return <RamAndSsd />;
  const [src, width, height] = PHOTO[name];
  return <Image src={src} alt="" width={width} height={height} priority={priority} sizes="(max-width:760px) 60vw, 300px" />;
}
