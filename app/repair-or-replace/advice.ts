// "Repair or replace?" rules. Honest rules of thumb, no prices (the shop gives a price per device
// before any work starts). Shared by the checker and its tests.
export type Device = "laptop" | "macbook" | "desktop" | "phone" | "tablet";
export type Problem = "slow" | "battery" | "screen" | "dead" | "liquid" | "keyboard" | "charging" | "files" | "heat" | "win11";
export type Age = "new" | "mid" | "old";
export type Verdict = "repair" | "quote" | "replace" | "data";

export const DEVICES: [Device, string][] = [["laptop", "Windows laptop"], ["macbook", "MacBook or iMac"], ["desktop", "Desktop PC"], ["phone", "Phone"], ["tablet", "iPad or tablet"]];
export const AGES: [Age, string][] = [["new", "Under 3 years"], ["mid", "3 to 6 years"], ["old", "Over 6 years"]];
export const PROBLEMS: [Problem, string, Device[]][] = [
  ["slow", "It's slow", ["laptop", "macbook", "desktop", "phone", "tablet"]],
  ["battery", "Battery dies fast", ["laptop", "macbook", "phone", "tablet"]],
  ["screen", "Cracked or broken screen", ["laptop", "macbook", "phone", "tablet"]],
  ["dead", "Won't turn on", ["laptop", "macbook", "desktop", "phone", "tablet"]],
  ["liquid", "Liquid spill", ["laptop", "macbook", "phone", "tablet"]],
  ["keyboard", "Keyboard or trackpad problems", ["laptop", "macbook"]],
  ["charging", "Won't charge", ["laptop", "macbook", "phone", "tablet"]],
  ["files", "I need my files back", ["laptop", "macbook", "desktop", "phone", "tablet"]],
  ["heat", "Hot, loud or shuts down", ["laptop", "macbook", "desktop"]],
  ["win11", "Can't get Windows 11", ["laptop", "desktop"]],
];

const REPAIR_PAGE: Record<Device, string> = {
  laptop: "laptop-repair-toronto", macbook: "macbook-repair-toronto", desktop: "computer-repair-toronto",
  phone: "cell-phone-repair-toronto", tablet: "ipad-repair-toronto",
};

export type Advice = { verdict: Verdict; title: string; why: string; next: string; repairSlug: string; shop: boolean };

export function advise(device: Device, problem: Problem, age: Age): Advice {
  const repairSlug = problem === "files" ? "data-recovery-toronto"
    : problem === "slow" && (device === "laptop" || device === "desktop") ? "ssd-ram-upgrade-toronto" : REPAIR_PAGE[device];
  const computer = device === "laptop" || device === "desktop" || device === "macbook";
  const a = (verdict: Verdict, title: string, why: string, next: string, shop = false): Advice => ({ verdict, title, why, next, repairSlug, shop });

  if (problem === "files") return a("data", "Get your files first", "Stop using the device so nothing gets written over the lost files. Whether to repair or replace can wait.", "Send a picture of the device and tell us what happened. We'll tell you what we can try. Drives that click or were dropped may need a specialist lab.");
  if (problem === "liquid") return a("quote", "Act now, then get a quote", "Turn it off, don't charge it and don't try to switch it on. Liquid damage gets worse with time and power.", "Send a picture today. If your files matter, say so and we'll look at those first.");
  if (problem === "dead") return a("quote", "Get a quote first", "Many 'dead' devices are a charger, a battery or a single part. Some are a board fault. We need to look before anyone can say.", "Send a picture and tell us what happened just before it stopped. You get a price before any work starts.", age === "old");
  if (problem === "win11") return age === "old"
    ? a("replace", "Replacing is usually better", "Windows 10 stopped getting security updates in October 2025. Computers over about 6 years old often don't meet Windows 11's processor requirement, and no repair changes that.", "Look at tested laptops that run Windows 11, or send us the model and we'll check it for you.", true)
    : a("quote", "Check it first", "Most computers from 2018 onward can run Windows 11. Sometimes it's a setting (TPM or Secure Boot), not the hardware.", "Send a picture of the model label and we'll tell you if it can be upgraded.");
  if (problem === "slow") {
    if (age === "old" && computer) return a("replace", "Compare before you spend", "An SSD and more RAM can still help, but a computer over 6 years old may also miss Windows 11 and newer apps. A tested newer laptop can cost less than you think.", "Get an upgrade quote and compare it with a laptop in stock.", true);
    if (computer) return a("repair", "Usually worth upgrading", "Slowness is very often an old hard drive or too little RAM. An SSD and more memory make most computers feel new, for much less than a new one.", "Send a picture of the model label. We'll tell you what it can take and the price.");
    return a("quote", "Get a quote first", "A tired battery or a full phone often causes slowness. A battery swap can help a lot.", "Send a picture of the battery health screen.", age === "old");
  }
  if (problem === "battery") return age === "old" && !["phone", "tablet"].includes(device)
    ? a("quote", "Get a quote first", "A new battery is usually worth it, unless the computer is also slow or can't run current software.", "Send a picture of the battery health screen and the model label.", true)
    : a("repair", "Usually worth repairing", "A battery wears out long before the rest of the device. Replacing it is one of the best-value repairs.", "Send a picture of the battery health screen and the model label.");
  if (problem === "screen") return (device === "laptop" || device === "macbook") && age === "old"
    ? a("quote", "Get a quote first", "On an older laptop a new screen can be a large part of what the laptop is worth.", "Send a picture of the screen and the model label, and compare with a tested laptop in stock.", true)
    : a("repair", "Usually worth repairing", "A screen is a single part. If the rest works, replacing it is normally the smart choice.", "Send a picture of the screen and the model.");
  if (problem === "keyboard") return a("repair", "Usually worth repairing", "Keyboards and trackpads are replaceable parts on most laptops.", "Send a picture and the model label.");
  if (problem === "charging") return a("repair", "Usually worth repairing", "It's often the charger, the cable or a worn port, all of which are cheaper than a new device.", "Try another charger if you can, then send a picture of the port and the model.");
  if (problem === "heat") return a("repair", "Usually worth repairing", "Heat and noise usually mean dust, an old fan or dried thermal paste. A clean-out fixes most of it.", "Send a picture of the model label and tell us when it happens.");
  return a("quote", "Get a quote first", "", "Send a picture and the model.");
}
