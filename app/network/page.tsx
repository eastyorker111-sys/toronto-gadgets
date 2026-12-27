import type { Metadata } from "next";
import CategoryPage from "../components/CategoryPage";
import catalog from "../data/catalog.json";
const category = catalog.find((c) => c.slug === "network")!;
export const metadata: Metadata = {
  title: "Business Networking Equipment in Toronto & Canada | Toronto Gadgets",
  description:
    "Business networking equipment for offices in Toronto and across Canada: switches, access points and firewalls. Send us your list and get a quote.",
  alternates: { canonical: "https://torontogadgets.com/network" },
};
export default function Page() {
  return <CategoryPage category={category} />;
}
