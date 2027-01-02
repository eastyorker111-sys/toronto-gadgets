// Laptop requirements that Ontario schools publish, one entry per program page (/school-laptops/<slug>).
// RULES: every `need` was read from the school's own page in `source` on the date in `read`. Don't add a
// program or change a number without opening that page. Never say or hint that a school recommends us.
// `need` is explained in shop/school-fit.mjs. `mac`: "yes" | "no" | "advised" (allowed, not advised) | null (page doesn't say).
// `also`: other things on the school's list that we can't check from a listing.

export const SCHOOLS = {
  conestoga: { name: "Conestoga College", short: "Conestoga" },
  uoft: { name: "University of Toronto", short: "U of T" },
  tmu: { name: "Toronto Metropolitan University", short: "TMU" },
  waterloo: { name: "University of Waterloo", short: "Waterloo" },
  centennial: { name: "Centennial College", short: "Centennial" },
  "george-brown": { name: "George Brown Polytechnic", short: "George Brown" },
  seneca: { name: "Seneca Polytechnic", short: "Seneca" },
  durham: { name: "Durham College", short: "Durham College" },
  "ontario-tech": { name: "Ontario Tech University", short: "Ontario Tech" },
};

const CON = (code) => `https://www.conestogac.on.ca/program-technology-requirements/program-device-requirements/requirements?ProgramCode=${code}`;
const CON_ALSO = ["Webcam, speakers and a headset with a microphone", "Virus protection", "A 1920 x 1080 screen is recommended"];
const PORTS = ["usb-a", "usb-c"];
// Conestoga uses a few standard lists. Each program below was still read on its own page.
const light = { intel: { tier: 3 }, ram: 8, storage: 128, screen: 13, ports: PORTS, mac: true };
const business = { intel: { tier: 5, gen: 10 }, ram: 16, storage: 256, screen: 13, ports: PORTS, mac: true };
const coding = { intel: { tier: 5, gen: 10 }, ram: 16, storage: 512, screen: 13, ports: PORTS, mac: true };
const LIGHT_NOTE = "The school recommends 256 GB or more of storage, so that’s the size we’d look for first.";
const con = (code, slug, program, need, mac, tip, extra = {}) => ({ slug: `conestoga-${slug}`, school: "conestoga", program, need, mac, tip, also: CON_ALSO, source: CON(code), read: "2027-01-01", ...extra });
const OT = (path) => `https://itsc.ontariotechu.ca/tele/${path}.php`;
const OT_ALSO = ["Webcam, and a headset or working microphone", "Up-to-date antivirus on Windows", "An Ethernet port or adapter", "Windows 11 Pro is preferred, and Windows 11 S is not supported"];
const ot = (path, slug, program, need, mac, tip) => ({ slug: `ontario-tech-${slug}`, school: "ontario-tech", program, need, mac, tip, also: OT_ALSO, source: OT(path), read: "2027-01-01", year: "2026-27" });

export const PROGRAMS = [
  con("1009", "computer-programming", "Computer Programming", coding, "yes", "You’ll run code editors, browsers and test tools side by side. 32 GB of memory is a nice extra here, not a must.", { note: "On a Mac, some courses may need a Windows virtual machine." }),
  con("0057", "computer-programming-and-analysis", "Computer Programming and Analysis", coding, "yes", "It’s a longer program than Computer Programming, so a newer chip or more memory gives you room to grow.", { note: "On a Mac, some courses may need a Windows virtual machine." }),
  con("1097", "computer-systems-technician", "Computer Systems Technician – IT Infrastructure and Services", coding, "yes", "Virtual machines use a lot of memory. If two laptops both fit, take the one with 32 GB.", { note: "On a Mac, some courses may need a Windows virtual machine." }),
  con("1536", "web-development", "Web Development", { intel: { tier: 5, gen: 11 }, ram: 32, storage: 512, gpu: { vram: 4 }, ports: PORTS, mac: true }, "yes", "This list asks for more than most coding programs: 32 GB of memory and a separate graphics card.", { note: "The list mentions a 15-inch screen, but also says no particular size is needed, so we don’t check it." }),
  con("1566", "it-project-management", "Information Technology Project Management", { intel: { tier: 5, gen: 11 }, ram: 32, storage: 512, gpu: { vram: 4 }, screen: 15, ports: PORTS, windows: "11" }, "no", "A graphics card for a management program is a surprise to many students. It’s on the school’s list, so we look at workstation laptops.", { read: "2026-11-19" }),
  con("1498", "predictive-analytics", "Predictive Analytics", { intel: { tier: 5, gen: 11 }, ram: 32, storage: 512, gpu: { vram: 4 }, screen: 15, ports: PORTS, windows: "11" }, "no", "Big data sets live in memory, so don’t go under 32 GB."),
  con("1474", "wireless-network-infrastructure", "Wireless Network Infrastructure", { ...business, mac: false, windows: "11" }, "no", "A regular business laptop is enough here. You don’t need a workstation."),
  con("0062", "business", "Business", business, "advised", "Email, Office and video calls. A 14-inch business laptop is light in a bag and comfortable to type on."),
  con("0055", "business-administration-management", "Business Administration – Management", business, "advised", "Spreadsheets with many tabs open like memory. 16 GB meets the list, and 32 GB keeps it quick for longer."),
  con("1298", "project-management", "Project Management", { ...business, mac: false, windows: "11" }, "no", "This one is Windows only, so a Mac from home won’t do."),
  con("1573", "nursing-bscn", "Bachelor of Science – Nursing", light, "yes", "You’ll carry it between classes and placements, so weight and battery matter more than power.", { note: LIGHT_NOTE }),
  con("1077", "practical-nursing", "Practical Nursing", light, "yes", "You don’t need to spend much. Put the money into a light laptop in good condition.", { note: LIGHT_NOTE }),
  con("0003", "early-childhood-education", "Early Childhood Education", light, "yes", "A simple, sturdy laptop is plenty. A touch screen is handy but not on the list.", { note: LIGHT_NOTE }),
  con("0009", "social-service-worker", "Social Service Worker", light, "yes", "Writing and video calls are the main jobs, so look for a good keyboard.", { note: LIGHT_NOTE }),
  con("0973", "police-foundations", "Police Foundations", light, "yes", "Reports and online classes don’t need much power. Any laptop below will feel quick.", { note: LIGHT_NOTE }),
  con("0024", "civil-engineering-technology", "Civil Engineering Technology", { intel: { tier: 7, gen: 12 }, ram: 64, storage: 1000, gpu: { vram: 12 }, screen: 15, ports: PORTS, windows: "11" }, "no", "This is one of the heaviest lists we’ve read: 64 GB of memory and a 12 GB graphics card."),
  con("0025", "architecture-construction-engineering", "Architecture – Construction Engineering Technology", { intel: { tier: 7, gen: 12 }, ram: 64, storage: 1000, gpu: { vram: 12 }, screen: 15, ports: PORTS, windows: "11" }, "no", "Very few laptops of any age carry a 12 GB graphics card. If ours are gone, tell us and we’ll look for one."),
  con("0073", "mechanical-engineering-design", "Mechanical Engineering Technology – Design and Analysis", { intel: { tier: 7, gen: 11 }, ram: 32, storage: 1000, gpu: { vram: 8 }, screen: 15, ports: PORTS, windows: "11" }, "no", "3D design leans on the graphics card, and it can’t be changed later. Start there.", { read: "2026-11-25" }),

  { slug: "uoft-daniels-architecture", school: "uoft", program: "Architecture (Daniels)", need: { ram: 16, storage: 512, gpu: { vram: 8 }, mac: true }, mac: "advised",
    tip: "The graphics card can’t be changed after you buy, so get that right first. Memory and storage can often be made bigger later.",
    note: "The school prefers 32 GB of memory or more. Its page names NVIDIA GeForce and AMD Radeon cards, and lists the ThinkPad P Series among its example models. ThinkPad P laptops usually have NVIDIA’s workstation cards instead of GeForce.",
    also: ["A longer warranty is suggested: 3 years, with accident cover. Ours is 15 days", "Some software and plug-ins don’t run on a Mac"],
    source: "https://www.daniels.utoronto.ca/info/current-students/undergraduate/it-support/your-laptop-software", read: "2026-12-30", year: "Fall 2026" },
  { slug: "uoft-scarborough", school: "uoft", program: "U of T Scarborough, any program", need: { ram: 8, storage: 256, mac: true }, mac: "yes",
    tip: "These are the campus basics. Your own department may ask for more, so look for its page too.",
    also: ["Windows 10 or later, or macOS 12 or later", "A USB memory stick, 8 GB or more"], source: "https://www.utsc.utoronto.ca/iits/student-computing-recommendations", read: "2027-01-01" },
  { slug: "tmu-interior-design", school: "tmu", program: "Interior Design", need: { intel: { tier: 7 }, cores: 20, ram: 32, storage: 1000, gpu: { vram: 8 }, screen: 15, windows: "11 Pro" }, mac: "advised",
    tip: "The 20-core processor is the hard part. Very few laptops reach it, and most of them are new.",
    note: "The school calls this its recommended minimum. It also suggests 64 GB of memory, 2 TB of storage and 12 GB of graphics memory.",
    also: ["An external hard drive, 8 TB", "An external monitor for home", "A 3-year on-site warranty. Ours is 15 days"], source: "https://www.torontomu.ca/sid/current-students/computer-recommendations/", read: "2026-12-26" },
  { slug: "tmu-online-learning", school: "tmu", program: "TMU basics for online learning", need: { intel: { tier: 5 }, ram: 8, mac: true }, mac: "yes",
    tip: "This is the floor for using TMU’s online tools. Your program may ask for more, so check with it before you buy.",
    also: ["20 GB of free storage after your programs are installed", "A webcam"], source: "https://www.torontomu.ca/ccs/browser-tips-and-minimum-technology-requirements/", read: "2026-12-24" },
  { slug: "waterloo-engineering", school: "waterloo", program: "Engineering, most programs", need: { ram: 16, storage: 240, mac: true }, mac: "yes",
    tip: "Most Waterloo engineering programs say a laptop is useful, not required. Civil, environmental, geological and architectural engineering have their own lists.",
    note: "This is the school’s advice for a new purchase. For a laptop you already own, it says 8 GB is enough.",
    also: ["Windows is the most common choice among its engineering students"], source: "https://uwaterloo.ca/engineering/undergraduate-students/supplies-and-laptop-recommendations", read: "2027-01-01" },
  { slug: "waterloo-civil-engineering", school: "waterloo", program: "Civil Engineering", need: { intel: { tier: 7 }, cores: 6, ram: 16, storage: 256, gpu: { vram: 4 }, windows: "10 or newer" }, mac: "no",
    tip: "Look for a mobile workstation. That’s the kind of laptop with six or more cores and its own graphics card.",
    note: "The school says some newer built-in graphics (Intel Arc, AMD 760M and 780M) may also do. We only count separate cards. The list is from July 2024.",
    also: ["Wi-Fi 6", "An Ethernet port or adapter", "A 15-inch touch screen is a plus"], source: "https://uwaterloo.ca/civil-environmental-engineering-information-technology/sites/default/files/uploads/documents/civil-laptop-specs.pdf", read: "2026-12-28" },
  { slug: "waterloo-environmental-geological-engineering", school: "waterloo", program: "Environmental and Geological Engineering", need: { intel: { tier: 7 }, cores: 6, ram: 16, storage: 256, gpu: { vram: 4 }, windows: "10 or newer" }, mac: "no",
    tip: "Mapping software such as ArcGIS is why this list asks for a separate graphics card.",
    note: "The school says some newer built-in graphics (Intel Arc, AMD 760M and 780M) may also do. We only count separate cards. The list is from July 2024.",
    also: ["Wi-Fi 6", "An Ethernet port or adapter", "A 15-inch touch screen is a plus"], source: "https://uwaterloo.ca/civil-environmental-engineering-information-technology/sites/default/files/uploads/documents/envgeo-laptop-specs.pdf", read: "2027-01-01" },
  { slug: "waterloo-pharmacy", school: "waterloo", program: "Pharmacy", need: { intel: { tier: 5 }, ram: 8, storage: 256, mac: true }, mac: "yes",
    tip: "Exams run on your own laptop, so you need full admin rights on it. A work laptop managed by an employer may not allow that.",
    note: "The school’s preferred setup is a Core i7, 16 GB of memory and 1 TB of storage.",
    also: ["Windows 11 (64-bit), or macOS 14 or higher on an Apple M chip", "An HDMI port or adapter", "Admin rights for online exams"], source: "https://uwaterloo.ca/pharmacy/about-school-pharmacy/laptop-recommendations", read: "2027-01-01", year: "July 2026" },

  { slug: "centennial-cybersecurity", school: "centennial", program: "Cybersecurity", need: { intel: { tier: 7, gen: 6 }, ram: 16, storage: 512, screen: 13, windows: "10 or newer" }, mac: "no",
    tip: "The list accepts older Core i7 chips, but Windows 11 isn’t made for the oldest ones. An 8th gen chip or newer is the safer pick.",
    also: ["USB and HDMI ports", "Built-in Ethernet and a headset are recommended", "3 hours of battery or better", "Chromebooks are not accepted"], source: "https://www.centennialcollege.ca/programs-courses/full-time/cybersecurity", read: "2026-12-31" },
  { slug: "centennial-networking-technician", school: "centennial", program: "Computer Systems Technician – Networking", need: { intel: { tier: 7, gen: 6 }, ram: 16, storage: 512, screen: 13, windows: "10 or newer" }, mac: "no",
    tip: "You’ll plug into network gear, and thin laptops often skip the Ethernet port. A small USB adapter solves it.",
    also: ["USB and HDMI ports", "A built-in Ethernet port", "Camera, microphone and speaker", "Chromebooks are not accepted"], source: "https://www.centennialcollege.ca/programs-courses/full-time/networking-computer-systems-technician", read: "2027-01-01" },
  { slug: "centennial-office-administration-executive", school: "centennial", program: "Office Administration – Executive", need: { intel: { tier: 5 }, ram: 8, storage: 256, windows: "10 or newer" }, mac: "no",
    tip: "Comfort counts when you type all day. ThinkPad and Latitude keyboards are good places to start.",
    also: ["A USB port", "Built-in Ethernet and a headset are recommended", "Chromebooks are not accepted"], source: "https://www.centennialcollege.ca/programs-courses/full-time/office-administration-executive", read: "2027-01-01" },

  { slug: "george-brown-construction-civil", school: "george-brown", program: "Construction and Civil Engineering Technology", need: { intel: { tier: 7, current: true }, ram: 32, storage: 1000, gpu: { vram: 6 }, screen: 15.6, windows: "11 Pro" }, mac: "advised",
    tip: "The Fall 2027 list asks for a “current generation” processor. A used laptop is a year or more behind, so ask the school if the one you like is new enough.",
    note: "This is the Fall 2027 list for Construction Engineering Technology (T105), Civil Engineering Technology (T164) and the Construction Management degree (T312). The Fall 2026 lists are different, and some ask for less.",
    also: ["Wi-Fi 6 or better", "An NVIDIA RTX graphics card", "A full-HD anti-glare screen"], source: "https://www.georgebrown.ca/programs/construction-engineering-technology-program-t105", read: "2027-01-01", year: "Fall 2027",
    more: [["Civil Engineering Technology (T164)", "https://www.georgebrown.ca/programs/civil-engineering-technology-program-t164"], ["Construction Management (T312)", "https://www.georgebrown.ca/programs/honours-bachelor-of-technology-program-construction-management-t312"]] },

  { slug: "seneca-computer-programming", school: "seneca", program: "Computer Programming, and Programming & Analysis", need: { intel: { tier: 5 }, ram: 16, storage: 512, mac: true }, mac: "advised",
    tip: "Windows is the easy choice here, because the C and C++ tools in Visual Studio only come with the Windows version.",
    note: "The school would rather see a Core i7 and 1 TB of storage. Linux is fine too.",
    also: ["On a Mac you’d use Xcode or Visual Studio Code instead"], source: "https://www.senecapolytechnic.ca/school/computer-programming-and-analysis.html", read: "2027-01-01" },

  { slug: "durham-college-computer-programming", school: "durham", program: "Computer Programming", need: { intel: { tier: 7 }, ram: 16, storage: 1000, windows: "10 or 11 Pro" }, mac: null,
    tip: "The 1 TB drive is what most laptops miss. Everything else on the list is easy to find.",
    also: ["A chip that supports virtualization", "An Ethernet port or USB adapter", "A USB 3.0 port, two preferred", "Webcam and microphone"], source: "https://durhamcollege.ca/programs/computer-programming-two-year", read: "2027-01-01" },
  { slug: "durham-college-computer-systems-technology", school: "durham", program: "Computer Systems Technology", need: { intel: { tier: 7 }, ram: 16, storage: 1000, windows: "11 Pro" }, mac: null,
    tip: "You’ll keep several virtual machines on the drive, which is why it asks for 1 TB.",
    also: ["A chip that supports virtualization", "An Ethernet port or USB adapter", "A USB 3.0 port, two preferred", "Webcam and microphone"], source: "https://durhamcollege.ca/programs/computer-systems-technology-three-year", read: "2027-01-01" },
  { slug: "durham-college-business-fundamentals", school: "durham", program: "Business Fundamentals", need: { intel: { tier: 5 }, ram: 4, storage: 250, windows: "10 Pro or newer" }, mac: "advised",
    tip: "The list allows 4 GB of memory but prefers 8 GB. We’d go for 16 GB, so it stays quick until you graduate.",
    also: ["Two USB ports", "Webcam and microphone", "A 3-year warranty is on the list. Ours is 15 days"], source: "https://durhamcollege.ca/programs/business-fundamentals-2", read: "2026-12-30" },
  { slug: "durham-college-project-management", school: "durham", program: "Project Management (graduate certificate)", need: { intel: { tier: 5 }, ram: 4, storage: 250, windows: "10 Pro or newer" }, mac: "advised",
    tip: "Some of the software isn’t made for Mac, so Windows saves you from buying extras.",
    also: ["Two USB ports", "Webcam and microphone", "A 3-year warranty is on the list. Ours is 15 days"], source: "https://durhamcollege.ca/programs/project-management-graduate-certificate-weekend-delivery", read: "2027-01-01" },

  ot("engineering-and-applied-sciences/feas-specs", "engineering", "Engineering and Applied Science", { intel: { tier: 5 }, ram: 16, storage: 500, gpu: { pro: true }, windows: "11" }, "no", "The school asks for a workstation graphics card and says gaming cards are not suitable. ThinkPad P, Precision and ZBook laptops are made for this."),
  ot("science/science-specs-computer-sci", "computer-science", "Computer Science", { intel: { tier: 5 }, ram: 16, storage: 250, mac: true }, "yes", "Your laptop should be able to run Linux next to Windows, so a bigger drive helps."),
  ot("business-and-it/fbit-specs_networking-and-it-security", "networking-it-security", "Networking and IT Security", { intel: { tier: 5 }, ram: 16, storage: 250, windows: "11" }, "no", "An Ethernet port or adapter is required for this one, not only preferred. 500 GB of storage is recommended."),
  ot("business-and-it/fbit-specs-commerce-technology-management", "commerce-technology-management", "Commerce – Technology Management", { intel: { tier: 5 }, ram: 16, storage: 250, windows: "11" }, "no", "Macs are not accepted here, even with Windows installed."),
  ot("health/health-specs", "health-sciences", "Health Sciences", { intel: { tier: 5 }, ram: 16, storage: 250, mac: true }, "yes", "A 13 or 14-inch laptop is the easy one to carry between campus and placements."),
  ot("social-science-humanities/ssh-specs", "social-science-humanities", "Social Science and Humanities", { intel: { tier: 5 }, ram: 16, storage: 250, mac: true }, "yes", "Mostly reading, writing and research, so pick the screen and keyboard you like best."),
];
export const programBySlug = (slug) => PROGRAMS.find((p) => p.slug === slug);

/** The school's list as plain rows for the page: [what, needed]. */
export function needRows({ need, mac }) {
  const n = need, rows = [];
  const size = (g) => (g >= 1000 ? `${g / 1000} TB` : `${g} GB`);
  rows.push(["System", n.windows ? `Windows ${n.windows}` : "Windows or macOS"]);
  if (n.intel) {
    const { tier, gen, current } = n.intel;
    rows.push(["Processor", `${current ? "Current generation " : gen ? `${gen}th gen ` : ""}Intel Core i${tier}${current ? "/Core Ultra 7" : ""} or the AMD Ryzen match, or better${n.cores ? `, ${n.cores} cores or more` : ""}`]);
  }
  if (n.ram) rows.push(["Memory", `${n.ram} GB or more`]);
  if (n.storage) rows.push(["Storage", `${size(n.storage)} or more, SSD`]);
  if (n.gpu) rows.push(["Graphics", `${n.gpu.pro ? "A workstation graphics card" : "A separate graphics card"}${n.gpu.vram ? ` with ${n.gpu.vram} GB or more` : ""}`]);
  else rows.push(["Graphics", "No separate card on the list"]);
  if (n.screen) rows.push(["Screen", `${n.screen} inches or larger`]);
  if (n.ports) rows.push(["Ports", "One full-size USB-A and one USB-C"]);
  rows.push(["Mac", { yes: "Allowed", no: "Not accepted or not recommended", advised: "Possible, but Windows is the safer choice" }[mac] ?? "The page doesn’t say"]);
  return rows;
}
