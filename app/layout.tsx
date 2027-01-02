import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Analytics from "./components/Analytics";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import RefCapture from "./components/RefCapture";
import GroupBar from "./components/GroupBar";
import { contactLinks } from "./data/contact";
import { hasChannel } from "./components/WhatsAppFollow";
import { REPAIRS } from "./data/repairs";
import { HOME_SERVICES, SERVICE_AREAS } from "./data/service-areas";
import "./globals.css";
import "./brand.css";
import "./motion.css";
import "./tg-look.css";

const plex = localFont({ src: "./fonts/IBMPlexSans-latin.woff2", weight: "100 700", display: "swap" });
const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/fraunces-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/fraunces-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/fraunces-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
});

/* ─── METADATA ─── */
export const metadata: Metadata = {
  title: "Toronto Gadgets | Tech Store in Toronto: Laptops, Gadgets & Repairs",
  description:
    "Your online tech store in Toronto. Used laptops tested by hand, new gadgets, and phone, laptop and Mac repairs. 15-day warranty, free pickup in East York.",
  keywords:
    "tech store Toronto, laptops for sale Toronto, used laptops Toronto, used ThinkPad, used Dell Latitude, used Surface Pro, laptop repair Toronto, business laptops Toronto, IT hardware Toronto",
  authors: [{ name: "Toronto Gadgets", url: "https://torontogadgets.com" }],
  creator: "Toronto Gadgets",
  publisher: "East Yorker Corp",
  robots: { index: true, follow: true, "max-image-preview": "large" },
  metadataBase: new URL("https://torontogadgets.com"),
  alternates: { canonical: "https://torontogadgets.com" },
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: "https://torontogadgets.com",
    siteName: "Toronto Gadgets",
    title: "Toronto Gadgets | Laptops & Tech for Home and Business in Toronto",
    description:
      "Shop tested laptops and tech in Toronto, or get a business quote for any model.",
    images: [
      {
        url: "https://torontogadgets.com/opengraph-image?v=20261220-shop",
        width: 1200,
        height: 630,
        alt: "Toronto Gadgets: tech for home and business in Toronto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Toronto Gadgets | Laptops, Gadgets & Repairs in Toronto",
    description:
      "Shop tested laptops and tech in Toronto, or get a business quote for any model.",
    images: ["https://torontogadgets.com/opengraph-image?v=20261220-shop"],
  },
  icons: {
    icon: [{ url: "/favicon-96.png?v=20261030-teal-brand", sizes: "96x96", type: "image/png" }],
    shortcut: "/favicon.ico?v=20261030-teal-brand",
    apple: { url: "/apple-touch-icon.png?v=20261030-teal-brand", sizes: "180x180", type: "image/png" },
  },
  verification: {
    google: "googleea6943a147d163fe",
    other: { "p:domain_verify": "398a9ef61ec3f42403b2ff7dda34ce43" },
  },
  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ecd8a8",
};

/* ─── STRUCTURED DATA ─── */
// Pickup is in East York; repairs, setup and delivery cover the whole GTA, and products ship across Canada.
const GTA_AREAS = ["Toronto", "East York", "North York", "Scarborough", "Etobicoke", "York", "Mississauga", "Brampton", "Vaughan", "Markham", "Thornhill", "Richmond Hill", "Pickering", "Ajax", "Whitby", "Oshawa", "Oakville", "Burlington", "Milton", "Newmarket", "Aurora"];
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://torontogadgets.com/#organization",
  name: "Toronto Gadgets",
  legalName: "East Yorker Corp",
  url: "https://torontogadgets.com",
  logo: "https://torontogadgets.com/brand/tg-symbol.png",
  description:
    "Toronto-based technology seller and sourcing provider. Online shop with fixed prices for individuals; quotes for businesses.",
  foundingDate: "2021",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Toronto",
    addressRegion: "ON",
    postalCode: "M4H 1L4",
    addressCountry: "CA",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+1-437-237-6895",
    contactType: "sales",
    email: "info@torontogadgets.com",
    availableLanguage: ["English", "Urdu", "Arabic", "Hindi", "Punjabi"],
  },
  sameAs: [
    contactLinks.googleMaps,
    contactLinks.linkedIn,
    contactLinks.instagram,
    contactLinks.facebook,
    contactLinks.yelp,
    contactLinks.pinterest,
    contactLinks.youtube,
  ],
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["ComputerStore", "ElectronicsStore"],
  "@id": "https://torontogadgets.com/#localbusiness",
  parentOrganization: { "@id": "https://torontogadgets.com/#organization" },
  sameAs: [contactLinks.googleMaps, contactLinks.yelp, contactLinks.facebook, contactLinks.instagram, contactLinks.pinterest, contactLinks.youtube, contactLinks.linkedIn, ...(hasChannel ? [contactLinks.whatsAppChannel] : [])],
  knowsAbout: ["Used business laptops", "Laptop repair", "Phone repair", "MacBook repair", "iMac repair", "Data recovery", "SSD and RAM upgrades", "House call computer repair", "Computer, phone and tablet repair and setup for seniors at home", "IT setup for offices, clinics, hospitals and schools", "Business IT storage"],
  hasMap: contactLinks.googleMaps,
  name: "Toronto Gadgets",
  url: "https://torontogadgets.com",
  image: "https://torontogadgets.com/opengraph-image",
  telephone: "+1-437-237-6895",
  email: "info@torontogadgets.com",
  description:
    "Toronto tech store for tested used laptops and new tech, with phone, laptop, Mac and desktop repairs, house calls, help for seniors at home, repair pick-up and drop-off, data recovery, upgrades, and IT setup for businesses.",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Repairs, upgrades and IT setup",
    url: "https://torontogadgets.com/repairs",
    itemListElement: [
      ...REPAIRS.map((r) => ({ name: r.name, text: r.text, path: r.page ?? `/repairs#${r.key}` })),
      ...HOME_SERVICES,
    ].map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, description: s.text, url: `https://torontogadgets.com${s.path}` },
    })),
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Toronto",
    addressRegion: "ON",
    postalCode: "M4H 1L4",
    addressCountry: "CA",
  },
  areaServed: [
    ...GTA_AREAS.map((name) => ({ "@type": "City", name: `${name}, ON` })),
    ...SERVICE_AREAS.flatMap((a) => a.places).filter((name) => !GTA_AREAS.includes(name)).map((name) => ({ "@type": "Place", name: `${name}, ON` })),
    { "@type": "Country", name: "Canada" },
    { "@type": "Country", name: "United States" },
    { "@type": "AdministrativeArea", name: "GCC" },
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://torontogadgets.com/#website",
  name: "Toronto Gadgets",
  url: "https://torontogadgets.com",
  publisher: { "@id": "https://torontogadgets.com/#organization" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={`${plex.className} ${fraunces.variable}`}>
        <Analytics />
        <RefCapture />

        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <GroupBar />
        <Navigation />
        <main id="main-content" className="min-h-screen">
          {children}
        </main>
        <Footer />

        {/* WhatsApp FAB — Global */}
        <a
          href={contactLinks.whatsApp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="whatsapp-link"
        >
          <span className="whatsapp-icon">
            <svg
              fill="currentColor"
              viewBox="0 0 24 24"
              className="w-7 h-7 text-white"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </span>
        </a>
      </body>
    </html>
  );
}
