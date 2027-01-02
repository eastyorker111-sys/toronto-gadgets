import CartView from "../../../cart/CartView";
import type { Zh } from "../../../cart/zh";
type Props = { params: Promise<{ script: string }> };
export async function generateMetadata({ params }: Props) {
  return { title: { absolute: `${(await params).script === "hant" ? "您的購物車" : "您的购物车"} | Toronto Gadgets` }, robots: { index: false } };
}
export default async function Cart({ params }: Props) { return <CartView lang={(await params).script as Zh} />; }
