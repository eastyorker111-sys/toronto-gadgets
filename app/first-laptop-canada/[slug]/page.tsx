import { notFound } from "next/navigation";
import Guide, { guideMetadata } from "../Guide";
import { PAGES } from "../data";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return PAGES.filter((p) => p.slug !== "english").map(({ slug }) => ({ slug })); }
const find = async (params: Props["params"]) => { const { slug } = await params; return PAGES.find((p) => p.slug === slug) ?? notFound(); };
export async function generateMetadata({ params }: Props) { return guideMetadata(await find(params)); }
export default async function Page({ params }: Props) { return <Guide p={await find(params)} />; }
