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

// A phone with a picture on its screen: a plug and low battery, or water drops.
function Phone({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 150 290" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="146" height="286" rx="26" fill="#1c2929" />
      <rect x="9" y="9" width="132" height="272" rx="20" fill="#2f5250" />
      <rect x="54" y="18" width="42" height="11" rx="5.5" fill="#1c2929" />
      {children}
    </svg>
  );
}

function ChargingPhone() {
  return (
    <Phone>
      <rect x="38" y="104" width="68" height="36" rx="7" fill="none" stroke="#f3e6c4" strokeWidth="4" />
      <rect x="109" y="115" width="5" height="14" rx="2.5" fill="#f3e6c4" />
      <rect x="44" y="110" width="12" height="24" rx="3" fill="#d9703a" />
      <path d="M80 160 62 190h14l-6 26 20-32H76Z" fill="#d9a94a" />
    </Phone>
  );
}

function WetPhone() {
  return (
    <Phone>
      {[[75, 92, 2.1], [42, 168, 1.2], [108, 186, 1.4], [66, 226, 0.9], [110, 74, 0.8]].map(([x, y, k]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0-20C8-8 13 0 13 8A13 13 0 0 1-13 8C-13 0-8-8 0-20Z" fill="#a9cdd0" />
          <path d="M-7 8A7 7 0 0 0 0 15" fill="none" stroke="#f8efd9" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
    </Phone>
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

function HardDrive() {
  return (
    <svg viewBox="0 0 220 200" aria-hidden="true" focusable="false">
      <g transform="rotate(-8 110 100)">
        <rect x="42" y="10" width="136" height="180" rx="10" fill="#293b3b" />
        <rect x="50" y="18" width="120" height="164" rx="7" fill="#1c2929" />
        <circle cx="110" cy="78" r="54" fill="#c9cfc8" /><circle cx="110" cy="78" r="54" fill="none" stroke="#f8efd9" strokeWidth="2" />
        <path d="M110 78 148 40A54 54 0 0 1 163 86Z" fill="#f8efd9" opacity=".65" />
        <circle cx="110" cy="78" r="17" fill="#4f605c" /><circle cx="110" cy="78" r="7" fill="#1c2929" />
        <path d="M146 158 96 100l7-5 54 50Z" fill="#a8703a" /><circle cx="150" cy="152" r="14" fill="#d9a94a" /><circle cx="150" cy="152" r="5" fill="#1c2929" />
        <rect x="62" y="150" width="52" height="20" rx="3" fill="#2f5a4a" />
        {[[50, 18], [162, 18], [50, 174], [162, 174]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x + 4} cy={y + 4} r="3" fill="#c9cfc8" />)}
      </g>
    </svg>
  );
}

export default function RepairArt({ name, priority }: { name: string; priority?: boolean }) {
  if (name === "phones") return <CrackedPhone />;
  if (name === "charging") return <ChargingPhone />;
  if (name === "water") return <WetPhone />;
  if (name === "upgrades") return <RamAndSsd />;
  if (name === "recovery") return <HardDrive />;
  const [src, width, height] = PHOTO[name];
  return <Image src={src} alt="" width={width} height={height} priority={priority} sizes="(max-width:760px) 60vw, 300px" />;
}
