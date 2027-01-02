// The programs on /software. Every number comes from the maker's own page (source.url), read on the
// date in `checked`. `min` and `rec` are what shop/requirements.mjs tests; `table` is what the page shows.
// When a maker updates its page, change the numbers, the table and `checked` together.
const ADOBE = "https://helpx.adobe.com/";
const AUTODESK = "https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/";
const SPEED = "Processor speed";

export const PROGRAMS = [
  {
    slug: "autocad", name: "AutoCAD", version: "AutoCAD 2027", maker: "Autodesk", kind: "CAD and engineering", tiers: ["Basic", "Recommended"],
    source: { url: `${AUTODESK}System-requirements-for-AutoCAD-2027-including-Specialized-Toolsets.html`, updated: "October 27, 2026" }, checked: "2027-01-01",
    min: { ram: 16, vram: 2, threads: 8, base: 2.5 }, rec: { ram: 32, vram: 8, base: 3 },
    table: [["Memory", "16 GB", "32 GB"], ["Graphics card", "2 GB, DirectX 11", "8 GB, DirectX 12"], [SPEED, "2.5 to 2.9 GHz base, 8 logical cores", "3 GHz base, 4 GHz turbo"], ["Windows", "Windows 11, 64-bit", "Windows 11, 64-bit"]],
    quick: "Look for 16 GB of memory and a separate graphics card. If you work with big drawings or 3D, go for 32 GB and a card with 8 GB.",
    near: "These have the memory and graphics Autodesk asks for. Their chips start below Autodesk's 2.5 GHz base speed and speed up when you work, which is normal for laptop chips.",
    faq: [["Is 16 GB enough for AutoCAD?", "16 GB is Autodesk's basic level for AutoCAD 2027. It recommends 32 GB."], ["Do I need a graphics card for AutoCAD?", "Autodesk asks for graphics with 2 GB of memory at the basic level, and 8 GB at the recommended level."], ["Does AutoCAD 2027 run on Windows 10?", "No. Autodesk's page for AutoCAD 2027 lists 64-bit Windows 11."]],
  },
  {
    slug: "revit", name: "Revit", version: "Revit 2027", maker: "Autodesk", kind: "CAD and engineering", tiers: ["Entry level", "Value (Autodesk's middle level)"],
    source: { url: `${AUTODESK}System-requirements-for-Revit-2027-products.html` }, checked: "2027-01-01",
    min: { ram: 16, vram: 4, base: 2 }, rec: { ram: 32, vram: 6, base: 2 },
    table: [["Memory", "16 GB", "32 GB or more"], ["Graphics card", "DirectX 11, 4 GB recommended", "DirectX 11, 6 GB"], [SPEED, "2 GHz base or higher", "2 GHz base or higher"], ["Windows", "Windows 11, 64-bit", "Windows 11, 64-bit"]],
    quick: "16 GB of memory is enough for models up to about 300 MB, by Autodesk's own estimate. For models up to about 600 MB, get 32 GB and a 6 GB graphics card.",
    extra: "For very large models, Autodesk's top level is 64 GB of memory and an 8 GB graphics card.",
    faq: [["How much memory do I need for Revit?", "Autodesk says 16 GB for models up to about 300 MB, 32 GB for about 600 MB and 64 GB for about 1 GB."], ["What graphics card do I need for Revit?", "Autodesk recommends 4 GB of graphics memory to start, 6 GB for its middle level and 8 GB for large models."], ["Does Revit 2027 run on a Mac?", "Not by itself. Autodesk only lists it on a Mac through Parallels Desktop, which runs Windows inside macOS."]],
  },
  {
    slug: "solidworks", name: "SolidWorks", version: "SolidWorks 2025 to 2027", maker: "SolidWorks", kind: "CAD and engineering", tiers: ["Standard", "Recommended"],
    source: { url: "https://www.solidworks.com/support/system-requirements" }, checked: "2027-01-01",
    min: { ram: 16, card: true, certified: [[/ThinkPad P16 Gen 2/i, /RTX 2000 Ada/i]] }, rec: { ram: 32, card: true, certified: [[/ThinkPad P16 Gen 2/i, /RTX 2000 Ada/i]] },
    table: [["Memory", "16 GB", "32 GB"], ["Graphics card", "On SolidWorks' certified list", "On SolidWorks' certified list"], ["Storage", "SSD recommended", "SSD recommended"], ["Windows", "Windows 11, 64-bit. Home isn't supported", "Windows 11, 64-bit. Home isn't supported"]],
    quick: "Get 32 GB of memory if you can, and check that the laptop and its graphics card are on SolidWorks' certified list. That's the part people miss.",
    extra: "SolidWorks doesn't support Windows Home, so ask us which Windows is on the laptop before you buy.",
    near: "These have the memory and a separate graphics card. We couldn't find them on SolidWorks' certified list for 2025 to 2027. If your school or work needs a certified laptop, pick one from the list above or ask us.",
    also: { label: "SolidWorks certified list", url: "https://www.solidworks.com/support/hardware-certification/" },
    faq: [["How much memory does SolidWorks need?", "SolidWorks lists 16 GB, and recommends 32 GB."], ["What does certified mean?", "SolidWorks tests some laptops with some graphics cards and lists the ones that pass. You can look up any laptop on its website."], ["Does SolidWorks run on Windows 10?", "Only up to SolidWorks 2025. From 2026 on, you need Windows 11."]],
  },
  {
    slug: "fusion", name: "Autodesk Fusion", version: "Autodesk Fusion", maker: "Autodesk", kind: "CAD and engineering", tiers: ["Minimum", "Recommended"],
    source: { url: `${AUTODESK}System-requirements-for-Autodesk-Fusion-360.html`, updated: "October 20, 2026" }, checked: "2027-01-01",
    min: { ram: 8, gen: 8, graphics: 11 }, rec: { ram: 32, tier7: true, vram: 8 },
    table: [["Memory", "8 GB", "32 GB or more"], ["Graphics", "DirectX 12. Graphics in the chip are fine", "8 GB for a separate card"], ["Processor", "Intel 8th gen Core i3 or AMD Ryzen 3000, or newer", "Core i7, Core Ultra 7 or Ryzen 7, or better"], ["Windows", "Windows 11, 24H2 or newer", "Windows 11, 24H2 or newer"]],
    quick: "Fusion is the easy one. For learning and 3D printing, a normal laptop does the job. For big assemblies, get 32 GB and a separate graphics card.",
    faq: [["Can I run Fusion without a graphics card?", "Yes, to start. Autodesk lists Intel Iris Xe, a kind of graphics built into the chip, as an example that works."], ["Is 8 GB enough for Fusion?", "8 GB is Autodesk's minimum. It recommends 32 GB or more."], ["Will Fusion run on an Intel Mac?", "Not for long. Autodesk says Fusion will need an Apple chip at the end of March 2027."]],
  },
  {
    slug: "sketchup", name: "SketchUp", version: "SketchUp 2027", maker: "Trimble", kind: "CAD and engineering", tiers: ["SketchUp's list", "With realistic materials"],
    source: { url: "https://help.sketchup.com/en/sketchup/system-requirements" }, checked: "2027-01-01",
    min: { ram: 8, card: true, base: 2 }, rec: { ram: 8, vram: 8, base: 2 },
    table: [["Memory", "8 GB or more", "8 GB or more"], ["Graphics", "A separate graphics card", "8 GB or more"], [SPEED, "2 GHz or faster", "2 GHz or faster"], ["Windows", "Windows 11", "Windows 11"]],
    quick: "Go for a laptop with a separate graphics card. For realistic materials and lighting, SketchUp asks for a card with 8 GB.",
    faq: [["Do I need a graphics card for SketchUp?", "SketchUp's list for Windows asks for a separate card, not graphics built into the chip."], ["Does SketchUp 2027 run on an Intel Mac?", "No. SketchUp 2027 needs a Mac with an Apple chip."]],
  },
  {
    slug: "arcgis-pro", name: "ArcGIS Pro", version: "ArcGIS Pro 3.8", maker: "Esri", kind: "CAD and engineering", tiers: ["Minimum", "Recommended"],
    source: { url: "https://doc.esri.com/en/arcgis-pro/latest/get-started/arcgis-pro-system-requirements.html" }, checked: "2027-01-01",
    min: { ram: 8, cores: 2, graphics: 11 }, rec: { ram: 32, cores: 4, vram: 8 },
    table: [["Memory", "8 GB", "32 GB"], ["Graphics", "DirectX 11. Slow without a graphics chip", "A separate card with 8 GB or more"], ["Processor", "2 cores", "4 cores"], ["Windows", "Windows 11, 64-bit", "Windows 11, 64-bit"]],
    quick: "It opens on a normal laptop with 8 GB. For real map work, Esri recommends 32 GB and a separate graphics card.",
    faq: [["Is 16 GB enough for ArcGIS Pro?", "It's above Esri's 8 GB minimum and below the 32 GB it recommends."], ["Does ArcGIS Pro run on a Mac?", "Esri's list only has Windows."]],
  },
  {
    slug: "premiere-pro", name: "Premiere Pro", version: "Adobe Premiere 27", maker: "Adobe", kind: "Video, photo and 3D", tiers: ["Minimum, HD video", "Recommended, 4K video"],
    source: { url: `${ADOBE}premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html`, updated: "December 9, 2026" }, checked: "2027-01-01",
    min: { ram: 8, vram: 4, gen: 6 }, rec: { ram: 32, vram: 8, gen: 11 },
    table: [["Memory", "8 GB", "32 GB for 4K (16 GB for HD)"], ["Graphics card", "4 GB", "8 GB"], ["Processor", "Intel 6th gen or AMD Ryzen 1000, or newer", "Intel 11th gen or AMD Ryzen 3000, or newer"], ["Windows", "Windows 11, 24H2", "Windows 11, 25H2 or later"]],
    quick: "For HD video, get a laptop with a 4 GB graphics card. For 4K, Adobe recommends 32 GB of memory and an 8 GB card.",
    faq: [["Is 16 GB enough for Premiere Pro?", "For HD video, yes. Adobe recommends 32 GB or more for 4K."], ["What graphics card does Premiere Pro need?", "One with at least 4 GB of memory. Adobe recommends 8 GB."]],
  },
  {
    slug: "after-effects", name: "After Effects", version: "After Effects 27", maker: "Adobe", kind: "Video, photo and 3D", tiers: ["Minimum", "Recommended, 4K video"],
    source: { url: `${ADOBE}after-effects/desktop/get-started/technical-requirements/system-requirements.html`, updated: "December 7, 2026" }, checked: "2027-01-01",
    min: { ram: 16, vram: 4, gen: 6 }, rec: { ram: 32, vram: 8, gen: 11 },
    table: [["Memory", "16 GB", "32 GB for 4K (16 GB for HD)"], ["Graphics card", "4 GB", "8 GB"], ["Processor", "Intel 6th gen or AMD Ryzen 1000, or newer", "Intel 11th gen or AMD Ryzen 3000, or newer"], ["Windows", "Windows 11, 24H2", "Windows 11, 25H2 or later"]],
    quick: "Start at 16 GB of memory and a 4 GB graphics card. For 4K, Adobe recommends 32 GB and an 8 GB card.",
    faq: [["Is 8 GB enough for After Effects?", "No. Adobe's minimum is 16 GB."], ["Is 32 GB worth it?", "Adobe recommends 32 GB or more for 4K and higher."]],
  },
  {
    slug: "photoshop", name: "Photoshop", version: "Photoshop on desktop", maker: "Adobe", kind: "Video, photo and 3D", tiers: ["Minimum", "Recommended, 4K screens"],
    source: { url: `${ADOBE}photoshop/desktop/get-started/technical-requirements-installation/adobe-photoshop-on-desktop-technical-requirements.html` }, checked: "2027-01-01",
    min: { ram: 8, graphics: 11 }, rec: { ram: 16, vram: 4 },
    table: [["Memory", "8 GB", "16 GB or more"], ["Graphics", "DirectX 12, 1.5 GB, newer than 7 years", "DirectX 12, 4 GB for 4K screens"], ["Free space", "10 GB", "100 GB"], ["Windows", "Windows 11, or Windows 10 22H2", "Windows 11, or Windows 10 22H2"]],
    quick: "You don't need a big workstation for photos. Get 16 GB of memory. A separate graphics card helps if you use a 4K screen.",
    faq: [["Is 8 GB enough for Photoshop?", "It's Adobe's minimum. Adobe recommends 16 GB or more."], ["Do I need a graphics card for Photoshop?", "Adobe asks for graphics with 1.5 GB of memory, and 4 GB if you use a 4K screen."]],
  },
  {
    slug: "blender", name: "Blender", version: "Blender", maker: "Blender Foundation", kind: "Video, photo and 3D", tiers: ["Minimum", "Recommended"],
    source: { url: "https://www.blender.org/download/requirements/" }, checked: "2027-01-01",
    min: { ram: 8, cores: 4, graphics: 11 }, rec: { ram: 32, cores: 8, vram: 8 },
    table: [["Memory", "8 GB", "32 GB"], ["Graphics", "2 GB, OpenGL 4.3", "8 GB"], ["Processor", "4 cores", "8 cores"], ["Windows", "Windows 8.1, 64-bit", "Windows 10 or 11"]],
    quick: "You can learn Blender on a normal laptop. For big scenes, Blender recommends 32 GB of memory and an 8 GB graphics card.",
    faq: [["Can I learn Blender without a graphics card?", "Yes. Blender's list includes Intel graphics built into the chip."], ["How much memory does Blender need?", "8 GB is the minimum and 32 GB is recommended."]],
  },
  {
    slug: "matlab", name: "MATLAB", version: "MATLAB R2026b", maker: "MathWorks", kind: "Data and school", tiers: ["Minimum", "Recommended"],
    source: { url: "https://www.mathworks.com/support/sysreq" }, checked: "2027-01-01",
    min: { ram: 8 }, rec: { ram: 16, threads: 4, vram: 2 },
    table: [["Memory", "8 GB", "16 GB"], ["Processor", "Any 64-bit Intel or AMD", "4 logical cores with AVX2"], ["Graphics", "None listed", "2 GB, for smooth graphs"], ["Windows", "Windows 11, or Windows 10 22H2", "Windows 11, or Windows 10 22H2"]],
    quick: "Any laptop here with 16 GB of memory is a good start. MathWorks only recommends a graphics card for smoother graphs.",
    faq: [["Is 8 GB enough for MATLAB?", "It's the minimum. MathWorks recommends 16 GB."], ["How much space does MATLAB take?", "About 5 to 8 GB for a typical install, and 25 GB for every product."]],
  },
  {
    slug: "power-bi", name: "Power BI Desktop", version: "Power BI Desktop", maker: "Microsoft", kind: "Data and school", tiers: ["Minimum", "Recommended"],
    source: { url: "https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop", updated: "October 9, 2026" }, checked: "2027-01-01",
    min: { ram: 8 }, rec: { ram: 16 },
    table: [["Free memory", "2 GB", "4 GB or more"], ["Processor", "None listed", "1 GHz, 64-bit"], ["Screen", "1440 x 900 or 1600 x 900", "1440 x 900 or 1600 x 900"], ["Windows", "Windows 10 or later", "Windows 10 or later"]],
    quick: "Power BI is light. Windows and your browser use memory too, so we'd pick 16 GB to leave plenty free.",
    ours: "Microsoft lists free memory, not total. We count 8 GB laptops as the minimum and 16 GB as recommended, so there's room left after Windows.",
    faq: [["Does Power BI Desktop run on a Mac?", "Microsoft only lists Windows."], ["Do I need a graphics card for Power BI?", "No. Microsoft doesn't list one."]],
  },
];
export const KINDS = [...new Set(PROGRAMS.map((p) => p.kind))];
export const programBySlug = (slug) => PROGRAMS.find((p) => p.slug === slug);
