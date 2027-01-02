// Chinese words for the cart (/zh/hans/cart simplified, /zh/hant/cart traditional). The English text is the
// key and the value is [simplified, traditional]; a line that isn't here yet simply stays in English.
import { conditionBadge, money } from "../lib/shop";
// @ts-ignore plain JS module shared with the build scripts
import { pick, zhCondition, zhName, zhPath } from "../../shop/chinese.mjs";
export type Zh = "hans" | "hant";
/** "32 GB memory" -> "32 GB 内存", "1 TB SSD" -> "1 TB 固态硬盘" */
export const zhUpgrade = (label: string, s: Zh): string => label.replace(/ SSD$/, pick(s, [" 固态硬盘", " 固態硬碟"])).replace(/ memory$/, pick(s, [" 内存", " 記憶體"]));
export const ZH: Record<string, [string, string]> = {
  "Our free gift with your laptop. We’ve added it for you.": ["购买笔记本电脑的赠品，已为您加上。", "購買手提電腦的贈品，已為您加上。"], "Free gift:": ["赠品：", "贈品："],
  "USB-C or Lightning: we’ll email you to ask which one you need.": ["USB-C 或 Lightning：我们会发电邮问您需要哪一种。", "USB-C 或 Lightning：我們會發電郵問您需要哪一種。"],
  "Remove upgrade": ["取消升级", "取消升級"], "The upgrade you picked isn’t offered any more.": ["您选的升级已不再提供。", "您選的升級已不再提供。"], "Continue without it": ["不升级，继续", "不升級，繼續"],
  "You came through a partner’s link. We note that on your order, and your price stays the same.": ["您是通过合作伙伴的链接来的。我们会在订单上注明，价格不变。", "您是經合作夥伴的連結而來。我們會在訂單上註明，價錢不變。"],
  "Leave it off": ["不要注明", "不要註明"],
  "You’re shopping through this group’s link:": ["您正在通过这个团体的链接购物：", "您正在經這個團體的連結購物："], "Delivery is free for you.": ["您可享免费送货。", "您可享免費送貨。"],
  "We note the group on your order. If they ask, we tell them totals only, never who bought what.": ["我们会在订单上注明该团体。如果对方询问，我们只提供总数，绝不透露谁买了什么。", "我們會在訂單上註明該團體。如對方查詢，我們只提供總數，絕不透露誰買了甚麼。"],
  "The delivery price changed. Please check your total and try again.": ["运费有变动。请核对总额后再试一次。", "運費有變動。請核對總額後再試一次。"],
  "Your cart is empty": ["购物车是空的", "購物車是空的"],
  "Browse tested laptops, workstations and tablets in stock in Toronto.": ["看看我们在多伦多现货、检测过的笔记本电脑。", "看看我們在多倫多現貨、檢測過的手提電腦。"],
  "Shop our inventory →": ["查看笔记本电脑 →", "查看手提電腦 →"],
  "Checkout steps": ["结账步骤", "結帳步驟"], Cart: ["购物车", "購物車"], "Your details": ["您的资料", "您的資料"], "Pay with Square": ["用 Square 付款", "用 Square 付款"],
  "Opening secure checkout…": ["正在打开安全付款页面…", "正在開啟安全付款頁面…"], "Checkout securely with Square →": ["用 Square 安全付款 →", "用 Square 安全付款 →"],
  "Your cart": ["您的购物车", "您的購物車"], "One fewer": ["减少一件", "減少一件"], "One more": ["增加一件", "增加一件"], Remove: ["移除", "移除"], Quantity: ["数量", "數量"],
  "This item just sold out. Please remove it.": ["这件商品刚刚售出，请移除。", "這件貨品剛剛售出，請移除。"],
  "← Continue shopping": ["← 继续购物", "← 繼續購物"], "How do you want it?": ["您想怎样收货？", "您想怎樣收貨？"], "Pickup or delivery": ["自取或送货", "自取或送貨"],
  "Pickup in Toronto": ["在多伦多自取", "在多倫多自取"], "We confirm a time by text or WhatsApp.": ["我们用短信或 WhatsApp 跟您确认时间。", "我們用短訊或 WhatsApp 跟您確認時間。"],
  "Canada Post, tracked": ["加拿大邮政，附追踪号码", "加拿大郵政，附追蹤號碼"], "Anywhere in Canada. We email your tracking number when it ships.": ["可寄到加拿大各地。寄出时，我们会把追踪号码发到您的电邮。", "可寄到加拿大各地。寄出時，我們會把追蹤號碼發到您的電郵。"],
  Free: ["免费", "免費"], "from $20": ["$20 起", "$20 起"],
  "All fields are required. We email your receipt and order number, and use your phone to arrange pickup.": ["所有栏目都必须填写。收据和订单号会发到您的电邮，电话用来安排自取。", "所有欄目都必須填寫。收據和訂單編號會發到您的電郵，電話用來安排自取。"],
  "All fields are required. We email your receipt and order number, and use your phone to arrange delivery.": ["所有栏目都必须填写。收据和订单号会发到您的电邮，电话用来安排送货。", "所有欄目都必須填寫。收據和訂單編號會發到您的電郵，電話用來安排送貨。"],
  "First name": ["名", "名"], "Last name": ["姓", "姓"], Email: ["电邮", "電郵"], Phone: ["电话", "電話"], "Street address": ["门牌号和街道（请用英文填写）", "門牌號碼及街道（請用英文填寫）"], "Apartment / suite / unit": ["公寓 / 单元号", "公寓 / 單位號碼"],
  "No unit": ["没有单元号", "沒有單位號碼"], "e.g. 1204": ["例如 1204", "例如 1204"], "No unit (house)": ["没有单元号（独立屋）", "沒有單位號碼（獨立屋）"], City: ["城市", "城市"], Province: ["省份", "省份"], "Postal code": ["邮政编码", "郵政編碼"],
  "Order summary": ["订单摘要", "訂單摘要"], "Ontario & Quebec": ["安大略省和魁北克省", "安大略省及魁北克省"], "Other provinces": ["其他省份", "其他省份"], "Yukon & NWT": ["育空和西北地区", "育空及西北地區"],
  Code: ["优惠码", "優惠碼"], "Discount code": ["优惠码", "優惠碼"], "Checking…": ["正在核对…", "正在核對…"], Apply: ["使用", "使用"], "Have a discount code?": ["有优惠码吗？", "有優惠碼嗎？"], "e.g. SAM25": ["例如 SAM25", "例如 SAM25"],
  Total: ["总计", "總計"], Checkout: ["结账", "結帳"],
  "Card, Apple Pay or Google Pay on Square’s secure page. We never see your card details.": ["在 Square 的安全页面用银行卡、Apple Pay 或 Google Pay 付款。我们看不到您的卡号资料。", "在 Square 的安全頁面用信用卡或扣帳卡、Apple Pay 或 Google Pay 付款。我們看不到您的卡號資料。"],
  "Card not going through?": ["银行卡付不了款？", "付款不成功？"], "Call us": ["打电话给我们", "致電我們"], or: ["或", "或"], "message us on WhatsApp": ["用 WhatsApp 联系我们", "用 WhatsApp 聯絡我們"], "You can pay by e-Transfer instead.": ["也可以用 Interac e-Transfer 转账付款。", "亦可以用 Interac e-Transfer 轉帳付款。"],
  "15-day Toronto Gadgets warranty (our own, not the manufacturer’s).": ["Toronto Gadgets 15 天保修（由我们提供，不是原厂保修）。", "Toronto Gadgets 15 天保養（由我們提供，不是原廠保養）。"], "See what’s covered": ["查看保修范围", "查看保養範圍"],
  "Every device tested by hand": ["每台二手设备都经人工检测", "每部二手機都經人手檢測"], "Questions? WhatsApp or info@torontogadgets.com": ["有问题？WhatsApp 或 info@torontogadgets.com", "有問題？WhatsApp 或 info@torontogadgets.com"],
  "Please fill in the highlighted details.": ["请填写标出的栏目。", "請填寫標示的欄目。"],
  "Enter your first name.": ["请填写名字。", "請填寫名字。"], "Enter your last name.": ["请填写姓氏。", "請填寫姓氏。"],
  "Enter a valid email. Your receipt and order number go here.": ["请填写有效的电邮，收据和订单号会发到这里。", "請填寫有效的電郵，收據和訂單編號會發到這裡。"],
  "Enter a 10-digit phone number, e.g. 416 555 0123.": ["请填写 10 位电话号码，例如 416 555 0123。", "請填寫 10 位電話號碼，例如 416 555 0123。"],
  "Enter your street number and street name.": ["请填写门牌号和街道名称。", "請填寫門牌號碼及街道名稱。"],
  "Enter your apartment, suite or unit number, or tick “No unit (house)”.": ["请填写单元号，或勾选“没有单元号（独立屋）”。", "請填寫單位號碼，或剔選「沒有單位號碼（獨立屋）」。"],
  "Enter your city.": ["请填写城市。", "請填寫城市。"], "Choose your province.": ["请选择省份。", "請選擇省份。"], "Enter a valid postal code, e.g. M4C 1A1.": ["请填写有效的邮政编码，例如 M4C 1A1。", "請填寫有效的郵政編碼，例如 M4C 1A1。"],
  "Checkout didn’t start. Please try again.": ["付款页面没有打开，请再试一次。", "付款頁面未能開啟，請再試一次。"], "Checkout didn’t start. Check your connection and try again.": ["付款页面没有打开。请检查网络后再试一次。", "付款頁面未能開啟。請檢查網絡後再試一次。"],
  "Checkout is temporarily unavailable. Please try again or contact us.": ["暂时无法付款。请稍后再试，或联系我们。", "暫時無法付款。請稍後再試，或聯絡我們。"],
  "Online checkout is being switched on. Message us on WhatsApp or call +1 (437) 237-6895 to buy now.": ["网上付款暂时不可用。请用 WhatsApp 联系我们，或致电 +1 (437) 237-6895 购买。", "網上付款暫時未能使用。請用 WhatsApp 聯絡我們，或致電 +1 (437) 237-6895 購買。"],
  "The free gift just ran out, so it’s off your order. Press checkout again if you’d still like to go ahead.": ["赠品刚刚送完，已从订单中取消。如果仍要购买，请再按一次付款。", "贈品剛剛送完，已從訂單中取消。如仍要購買，請再按一次付款。"],
  "One of these items is no longer in the shop. Please take it out and try again.": ["其中一件商品已下架。请移除后再试一次。", "其中一件貨品已下架。請移除後再試一次。"],
  "Enter a code.": ["请输入优惠码。", "請輸入優惠碼。"], "That code isn’t valid.": ["这个优惠码无效。", "這個優惠碼無效。"], "That code isn’t valid. Check the spelling or ask us.": ["这个优惠码无效。请核对或联系我们。", "這個優惠碼無效。請核對或聯絡我們。"],
  "That code has already been used. Each code works once.": ["这个优惠码已经用过。每个优惠码只能用一次。", "這個優惠碼已經用過。每個優惠碼只可用一次。"], "Codes can’t be checked right now. Please try again.": ["暂时无法核对优惠码，请再试一次。", "暫時無法核對優惠碼，請再試一次。"],
  "Couldn’t check the code. Check your connection and try again.": ["无法核对优惠码。请检查网络后再试一次。", "無法核對優惠碼。請檢查網絡後再試一次。"],
};
/** The same fields as cartText() in ./fr.ts. */
export function zhCart(s: Zh, pageOf: (path: (i: { slug: string }) => string) => (slug: string) => string) {
  const p = (a: string, b: string): string => pick(s, [a, b]);
  return {
    t: (x: string): string => (ZH[x] ? pick(s, ZH[x]) : x),
    /** A message from the server: one we can't say in Chinese becomes a general Chinese one. */
    err: (x: string): string => (ZH[x] ? pick(s, ZH[x]) : x && p("请检查购物车里的商品和数量，再试一次，或联系我们。", "請檢查購物車內的貨品和數量，再試一次，或聯絡我們。")),
    money,
    name: (x: string): string => zhName(x, s),
    badge: (x: string): string => zhCondition(x, s).label || conditionBadge(x),
    tax: (x: string) => x,
    upgrades: (list: { label: string; price: number }[]) => `${p("升级", "升級")}：${list.map((u) => `${zhUpgrade(u.label, s)} (+${money(u.price)})`).join("，")}`,
    quantityOf: (n: string) => `${zhName(n, s)} ${p("数量", "數量")}`,
    left: (n: number) => p(`只剩 ${n} 件，请减少数量。`, `只剩 ${n} 件，請減少數量。`),
    subtotal: (n: number) => p(`小计（${n} 件）`, `小計（${n} 件）`),
    minOrder: (m: string) => p(`适用于 ${m} 或以上的订单。`, `適用於 ${m} 或以上的訂單。`),
    incl: (x: string) => p(`含 ${x}`, `已包括 ${x}`),
    page: pageOf((i) => zhPath(s, i)),
    shop: `/zh/${s}/laptops`,
    warranty: `/zh/${s}/warranty`,
  };
}
