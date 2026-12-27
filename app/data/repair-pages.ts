// One page per device people search for, e.g. /repairs/iphone-repair-toronto.
export type RepairPage = {
  slug: string; art: string; title: string; short: string; intro: string; models: string;
  problems: [string, string][]; check: [string, string]; faq: [string, string][];
};

export const REPAIR_PAGES: RepairPage[] = [
  {
    slug: "iphone-repair-toronto", art: "phones", title: "iPhone repair", short: "iPhone repair",
    intro: "iPhone screen repair, battery replacement and charging port repair. Tell us your iPhone model and we'll give you a price first.",
    models: "iPhone SE, Plus, Pro and Pro Max models included. Not sure which one you have? Look in Settings, General, About.",
    problems: [
      ["Cracked or black screen", "Broken glass, lines, dead touch or no picture."],
      ["Battery", "Drains fast, shuts off early or feels swollen."],
      ["Won't charge", "Often it's lint in the port, so we check that first."],
      ["Camera and back glass", "Blurry photos, cracked lens or broken back."],
      ["No sound", "Quiet speaker, or callers can't hear you."],
      ["Water damage", "Turn it off, don't charge it, and message us quickly."],
    ],
    check: ["Check your battery first", "Open Settings, Battery, Battery Health. If maximum capacity is under 80%, a new battery is usually worth it."],
    faq: [
      ["Will my iPhone show a parts message after the repair?", "Newer iPhones can show a message in Settings after a screen or battery is changed. We'll tell you what to expect for your model before you decide."],
      ["Do I need to give you my passcode?", "Only if a test needs it, and we'll ask first. Back up to iCloud or a computer before you bring it in if you can."],
    ],
  },
  {
    slug: "macbook-repair-toronto", art: "apple", title: "MacBook repair", short: "MacBook repair",
    intro: "MacBook Air and MacBook Pro screen repair, battery replacement, keyboards, charging and macOS problems.",
    models: "Intel and Apple silicon (M-series) MacBooks. The model and year are under the Apple menu, About This Mac.",
    problems: [
      ["Screen", "Cracked, dark, flickering or showing lines."],
      ["Battery", "Short battery life, or a Service Recommended message."],
      ["Keyboard and trackpad", "Sticky, repeating or dead keys."],
      ["Won't turn on or charge", "We check the charger, port and battery first."],
      ["Liquid spill", "Turn it off, unplug it and don't try to charge it."],
      ["Slow or stuck macOS", "Clean setup, updates and startup problems."],
    ],
    check: ["Check your battery first", "Open System Settings, Battery, Battery Health. Service Recommended means the battery holds less charge than it should."],
    faq: [
      ["Can you add memory to a MacBook?", "Not on Apple silicon models, because the memory is built into the chip. Some older Intel MacBooks can take a bigger SSD. Send us the model and we'll check."],
      ["Is it worth fixing an older MacBook?", "Often for a battery or a keyboard. For a screen on an older model it depends on the part price, and we'll say so if it isn't worth it."],
    ],
  },
  {
    slug: "imac-repair-toronto", art: "desktops", title: "iMac and Mac desktop repair", short: "iMac & Mac mini repair",
    intro: "Slow iMac, no picture or won't start? We repair and upgrade iMac and Mac mini.",
    models: "21.5, 24 and 27-inch iMac, and Mac mini. The model and year are under the Apple menu, About This Mac.",
    problems: [
      ["Very slow", "Older iMacs with a hard drive speed up a lot with an SSD."],
      ["Won't start", "Stuck on the logo, a folder with a question mark, or no power."],
      ["Screen problems", "Dark, flickering or cracked glass."],
      ["Loud fan or overheating", "Cleaned, checked and tested."],
      ["More memory", "Possible on many Intel models."],
      ["macOS problems", "Updates, clean setup and moving your files."],
    ],
    check: ["Can yours take more memory?", "Most 27-inch Intel iMacs have a small memory door on the back. The 24-inch M-series iMac can't be upgraded after purchase."],
    faq: [
      ["Do I bring the whole iMac?", "Yes, with its power cable. You can keep the keyboard and mouse at home."],
      ["Can you move my files to a new drive?", "If the old drive still reads, yes. If it's failing, tell us before you keep using it."],
    ],
  },
  {
    slug: "ipad-repair-toronto", art: "phones", title: "iPad and tablet repair", short: "iPad repair",
    intro: "iPad screen repair, weak batteries and loose charging ports. iPad, iPad Air, iPad mini, iPad Pro, Samsung and other tablets.",
    models: "All iPad sizes, Samsung Galaxy Tab and Microsoft Surface. The model is in Settings, General, About.",
    problems: [
      ["Cracked glass", "Sharp edges or touch that doesn't respond."],
      ["Broken display", "Lines, dark patches or no picture."],
      ["Battery", "Drains fast or shuts off without warning."],
      ["Won't charge", "Loose, dirty or damaged port."],
      ["Buttons and speakers", "Stuck power button or no sound."],
      ["School tablets", "Several to fix at once? Ask for one price."],
    ],
    check: ["Glass or display?", "On some iPads the glass is a separate part, on others it's joined to the display. That changes the price, so the exact model helps."],
    faq: [
      ["Is it worth fixing an old iPad?", "Sometimes a newer used one makes more sense. We'll give you the repair price so you can compare."],
      ["Do you fix Surface tablets?", "Yes, ask us. Some Surface models are glued shut and harder to open, so we check the exact model first."],
    ],
  },
  {
    slug: "samsung-phone-repair-toronto", art: "phones", title: "Samsung phone repair", short: "Samsung repair",
    intro: "Samsung screen repair, batteries, charging ports and cameras for the Galaxy S, Note, A and Z series.",
    models: "The model number is in Settings, About phone. It starts with SM.",
    problems: [
      ["Cracked or black screen", "Green lines, dark spots or dead touch."],
      ["Battery", "Drains fast, gets hot or feels swollen."],
      ["Won't charge", "Moisture warning, loose cable or dead port."],
      ["Back glass and camera", "Cracked back or broken camera lens."],
      ["No sound or mic", "People can't hear you, or you can't hear them."],
      ["Folding phones", "Ask us first. Parts depend on the model."],
    ],
    check: ["Run a quick test", "Open the Samsung Members app and look for Diagnostics. It tests the battery, touch screen, speakers and cameras."],
    faq: [
      ["Why does a Samsung screen cost more than some others?", "Many Galaxy phones use an OLED screen that is replaced as one piece with the glass. We'll give you the exact price for your model."],
      ["Will I lose my photos?", "A screen or battery change doesn't normally touch your files, but please back up first if the phone still turns on."],
    ],
  },
  {
    slug: "cell-phone-repair-toronto", art: "phones", title: "Cell phone repair", short: "Google Pixel & other phones",
    intro: "Phone screen repair, batteries and charging ports for Google Pixel, Motorola, OnePlus, Xiaomi, LG and more.",
    models: "The model is in Settings, About phone. A photo of the damage helps too.",
    problems: [
      ["Cracked screen", "Glass, touch or picture problems."],
      ["Battery", "Won't last the day or shuts off early."],
      ["Won't charge", "Port cleaning or replacement."],
      ["Camera", "Blurry, black or cracked lens."],
      ["Speaker and mic", "Calls are quiet or crackle."],
      ["Won't turn on", "We check the battery, port and screen."],
    ],
    check: ["Try this first", "If it won't charge, shine a light in the port. Packed lint is common. Turn the phone off and lift it out gently with a wooden toothpick."],
    faq: [
      ["Do you repair every brand?", "We'll look at any brand. Parts are easier to get for some phones than others, and we'll tell you before you travel."],
      ["Do you unlock phones?", "Ask your carrier first. Canadian carriers have to unlock phones for free."],
    ],
  },
  {
    slug: "laptop-repair-toronto", art: "laptops", title: "Laptop repair", short: "Laptop repair",
    intro: "Laptop screen repair, batteries, keyboards and slow laptops. Dell, HP, Lenovo, Acer, ASUS, Microsoft Surface and more.",
    models: "The model is usually on a sticker underneath. A photo of it is perfect.",
    problems: [
      ["Broken screen or hinge", "Cracked, dark, flickering or loose lid."],
      ["Keyboard and trackpad", "Dead keys, spills or a jumping cursor."],
      ["Battery and charging", "Dies fast, or only works when plugged in."],
      ["Very slow", "Usually fixed with an SSD, more memory or a clean setup."],
      ["Won't turn on", "No lights, black screen or restart loop."],
      ["Overheating and noise", "Fan cleaning and fresh thermal paste."],
    ],
    check: ["Check your battery on Windows", "Open Command Prompt and type powercfg /batteryreport. Compare Full Charge Capacity with Design Capacity."],
    faq: [
      ["Is my laptop worth repairing?", "If it's a good business model, often yes. We sell tested used laptops too, so we can show you both prices side by side."],
      ["Can you fix viruses and pop-ups?", "Yes. Sometimes a clean Windows setup is the quickest and safest fix. Back up your files first if you can."],
    ],
  },
  {
    slug: "computer-repair-toronto", art: "desktops", title: "Computer and desktop repair", short: "Computer repair",
    intro: "Home PCs, gaming PCs, office towers and workstations. Dell, HP, Lenovo and custom builds.",
    models: "Tell us the brand and model, or send a photo of the inside for a custom PC.",
    problems: [
      ["Won't turn on", "Power supply, board or memory checks."],
      ["No picture", "Monitor, cable or graphics card."],
      ["Blue screens and crashes", "We find the part or driver behind it."],
      ["Slow PC", "SSD, memory and a clean Windows setup."],
      ["Overheating and noise", "Dust cleaning, fans and thermal paste."],
      ["Part upgrades", "Graphics cards, drives and power supplies."],
    ],
    check: ["Try this first", "Unplug it for a minute, then try another outlet and another monitor cable. It's free, and it solves more than you'd think."],
    faq: [
      ["Should I bring the monitor?", "Just the tower and its power cable, unless the monitor is the problem."],
      ["Can you upgrade an office of older PCs?", "Yes. Send us the models and how many, and we'll give you one quote."],
    ],
  },
  {
    slug: "business-desktop-repair-toronto", art: "desktops", title: "Business desktop repair", short: "Business desktops",
    intro: "Office towers, small form factor PCs and workstations. One machine or a whole office, with one quote.",
    models: "Dell OptiPlex and Precision, HP EliteDesk, ProDesk and Z workstations, Lenovo ThinkCentre and ThinkStation. The model is on a label on the case.",
    problems: [
      ["Won't turn on", "Power supply, board and memory checks."],
      ["Beeps or blinking lights", "Business PCs use these as error codes. Send us a short description."],
      ["Slow office PCs", "SSD, more memory and a clean Windows setup."],
      ["Failing drive", "Files copied to a new drive if the old one still reads."],
      ["Several PCs at once", "Send the models and how many, and get one price."],
      ["Workstation parts", "Graphics cards, memory, drives and power supplies."],
    ],
    check: ["Find the exact model fast", "Look for the Service Tag on a Dell, or the serial number on an HP or Lenovo. A picture of that label tells us which parts fit."],
    faq: [
      ["Is an older business desktop worth fixing?", "Often, yes. They're built to be opened, and parts are easy to find. If it can't run the Windows version you need, we'll tell you first."],
      ["What about the files on our PCs?", "Back up first if you can. Tell us if a drive holds client or patient records, so we can agree on how it's handled before we start."],
    ],
  },
  {
    slug: "data-recovery-toronto", art: "recovery", title: "Data recovery", short: "Data recovery",
    intro: "Lost photos or work files? Stop using the device, send us a picture of it, and we'll tell you what we can try.",
    models: "Hard drives, SSDs, laptops, desktops, Macs, USB sticks and memory cards. Phones depend on the model and the damage.",
    problems: [
      ["Computer won't start", "The files are often fine, even when the computer isn't."],
      ["Drive not showing up", "External, laptop and desktop drives."],
      ["Deleted or formatted", "The less it's used afterwards, the better the chances."],
      ["USB sticks and memory cards", "Photos and documents that won't open."],
      ["Broken phone", "Sometimes a new screen or port is all it takes to reach your photos."],
      ["Office computers", "Files moved from a failed PC to a working one."],
    ],
    check: ["Clicking or grinding? Turn it off", "A drive that clicks, grinds or was dropped can lose more every time it runs. It may need a specialist lab, and we'll say so instead of guessing."],
    faq: [
      ["Can you always get the files back?", "No, and nobody can promise that. We'll tell you what looks possible, and the price, before any work starts."],
      ["Can you recover a locked or encrypted device?", "Only for the owner, and you'll need your password or recovery key. Without it, encrypted files usually can't be read."],
      ["How do I avoid this next time?", "Keep a second copy on an external drive or in the cloud. We can set that up for you."],
    ],
  },
  {
    slug: "ssd-ram-upgrade-toronto", art: "upgrades", title: "SSD and RAM upgrades", short: "SSD & RAM upgrades",
    intro: "Keep the computer you know and make it quicker, with more memory and a faster, bigger drive.",
    models: "Laptops, desktops, workstations and many Intel Macs. Send the model and we'll check what fits.",
    problems: [
      ["Hard drive to SSD", "The biggest difference on an older computer."],
      ["Bigger SSD", "For when the disk is always full."],
      ["More memory", "For lots of tabs, design and video work."],
      ["Files moved over", "Your files and programs on the new drive."],
      ["Fresh Windows setup", "A clean start with your drivers installed."],
      ["Office upgrades", "One quote for all your machines."],
    ],
    check: ["See what you have", "On Windows, press Ctrl + Shift + Esc, open Performance, then Memory. It shows how much you have and often how many slots are used."],
    faq: [
      ["Which laptops can't be upgraded?", "Many thin laptops and all Apple silicon Macs have memory that's built in. The SSD can often still be changed on Windows laptops. We check before you pay."],
      ["Can I bring my own SSD or memory?", "Yes. Send us the part first so we can confirm it fits."],
    ],
  },
];
