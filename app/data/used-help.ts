// "Which one is right for you?" and extra questions on each /used/<slug> page. Each entry must help with that family only.
// No stock, prices or counts here (they change); exact memory and weight facts come from model-guides.ts.
export type UsedHelp = { pick: [string, string][]; faq: [string, string][] };

export const USED_HELP: Record<string, UsedHelp> = {
  "used-thinkpad-toronto": {
    pick: [
      ["Mostly at a desk", "Get a T14. It has a comfortable keyboard and plenty of ports, so you can skip the adapters."],
      ["On the TTC every day", "Look at the X13 or T14s. They're lighter in a bag and still feel like a ThinkPad."],
      ["CAD, 3D or video", "Go for the P series. These are workstations, bigger and stronger than the T models."],
    ],
    faq: [
      ["Which used ThinkPad is best for a student?", "Usually a T14. It's easy to type on, and on many versions the memory can be made bigger later. Tell us your program and we'll check it can run what you need."],
      ["What do the ThinkPad letters mean?", "T is the everyday business line, X is small and light, X1 is the premium line, and P is for heavy work. The Gen number tells you how new it is: higher is newer."],
    ],
  },
  "used-dell-laptops-toronto": {
    pick: [
      ["Office, school and home", "Get a Latitude. It's Dell's business line, made for daily work."],
      ["Design and engineering", "Get a Precision. It's Dell's workstation line, with more power for heavy software."],
      ["Not sure which?", "Tell us the two programs you use most. We'll tell you if a Latitude is enough."],
    ],
    faq: [
      ["Is a used Dell Latitude better than a new cheap laptop?", "For many people, yes. A Latitude was built for years of office use, and its drive and battery can be changed. A new cheap laptop gives you a longer warranty. Tell us what you need and we'll be straight with you."],
      ["How do I find the model of my Dell?", "Look for the Service Tag, a short code on a sticker underneath. Send it to us and we'll tell you what fits it."],
    ],
  },
  "used-hp-laptops-toronto": {
    pick: [
      ["Meetings and travel", "Get an EliteBook. It's light, well built and made for work."],
      ["Laptop and tablet in one", "Look for an Elite x360. The screen folds all the way back."],
      ["3D, video and big files", "Get a ZBook. It's HP's workstation line, so expect more power and more weight."],
    ],
    faq: [
      ["What is the difference between an EliteBook and a ZBook?", "An EliteBook is for office work and travel. A ZBook is a workstation for design, engineering and video, and it's usually heavier."],
      ["What do HP model numbers mean?", "On an EliteBook, the middle number tells you the size: 830 is about 13 inches, 840 is 14 and 850 or 860 is 15 to 16. The G number is the generation, and higher is newer."],
    ],
  },
  "thinkpad-t14-toronto": {
    pick: [
      ["You type a lot", "This is the one. The T14 keyboard is a big reason people stay with ThinkPad."],
      ["You want to add memory later", "Look at Gen 2 and Gen 3. They have a memory slot, so you can start small and grow."],
      ["You carry it all day", "Have a look at the T14s or X13 too. They're lighter."],
    ],
    faq: [
      ["Which T14 generation should I get?", "For email, school and office work, Gen 2 or Gen 3 is good value. Go newer if you keep a laptop for many years or run heavy programs."],
      ["Intel or AMD?", "Both are fine for daily work. Tell us if you use special software and we'll check it for you."],
    ],
  },
  "thinkpad-t14s-toronto": {
    pick: [
      ["You move around", "The T14s gives you a full 14-inch screen in a thinner, lighter body than the T14."],
      ["Buy the memory you need now", "On the T14s the memory is built in, so it can't be made bigger later."],
      ["You need more ports", "The T14 is the better pick if you plug in a lot of things."],
    ],
    faq: [
      ["T14 or T14s?", "T14s if you carry it every day. T14 if it stays on a desk or you want to add memory later."],
      ["Can I put in a bigger drive?", "Yes, the drive can be changed. We can do it for you and move your files over."],
    ],
  },
  "thinkpad-x13-toronto": {
    pick: [
      ["Small bag, long day", "The X13 is one of the lightest ThinkPads, and easy to use on a train or a small desk."],
      ["You like to write on the screen", "Ask for the 2-in-1 version. It folds into a tablet."],
      ["You look at big spreadsheets", "A 13-inch screen can feel small. Add a monitor at home, or go for a T14."],
    ],
    faq: [
      ["Is a 13-inch laptop too small?", "Not for email, writing and calls. If you keep two windows side by side all day, a 14-inch is easier on the eyes."],
      ["Can I plug it into a monitor?", "Yes. Tell us which monitor you have and we'll tell you which cable or dock you need."],
    ],
  },
  "thinkpad-x1-yoga-toronto": {
    pick: [
      ["You take notes by hand", "The touch screen folds flat, so you can write on it like paper."],
      ["You present to people", "Stand it up like a tent and share the screen across a table."],
      ["Buy the memory you need now", "It's built in on this model, so choose the size you want from the start."],
    ],
    faq: [
      ["Does it come with the pen?", "Ask us about the exact one you like. We'll check the pen and send you a picture."],
      ["X1 Yoga or Surface Pro?", "X1 Yoga if you mostly type and sometimes draw. Surface Pro if you want a real tablet first."],
    ],
  },
  "thinkpad-p1-toronto": {
    pick: [
      ["Power you can carry", "The P1 is the thin one in the P series, for people who work in more than one place."],
      ["Lots of files", "Most P1 versions have two drive slots, so there's room for a second SSD."],
      ["Heaviest 3D work", "A P15 or P16 is thicker, and has more room for cooling and memory."],
    ],
    faq: [
      ["Can a P1 run AutoCAD, Revit or SolidWorks?", "That's what it's made for. Tell us the program and version, and we'll check the graphics card and memory with you before you buy."],
      ["Is it good for gaming?", "It can run games, but it's built for work. If games come first, a gaming laptop is a better buy."],
    ],
  },
  "thinkpad-p-series-toronto": {
    pick: [
      ["Thin and strong", "P1. It's the lightest way into real workstation power."],
      ["A desktop you can move", "P15 or P16. They're heavy, but they take the most memory."],
      ["Work laptop with a bit more", "P15s. It's closer to a T series, with a big screen and a number pad."],
    ],
    faq: [
      ["How much memory do I need for CAD?", "16 GB runs small drawings. For big 3D models, start at 32 GB. Many P models can take more later."],
      ["Is the graphics card the same as in a gaming laptop?", "It's a professional card, tuned for design software. It's steady in CAD and 3D programs, which is what you want for work."],
    ],
  },
  "surface-pro-toronto": {
    pick: [
      ["Notes, reading and couch time", "It's a real tablet that runs full Windows, not just apps."],
      ["You type all day", "Get the keyboard cover with it. On your lap, a normal laptop is still easier."],
      ["Watch the model number", "Keyboards aren't the same across all models. Pro 8 and newer use a different one from Pro 7 and older."],
    ],
    faq: [
      ["Does the Surface Pro come with a keyboard?", "It depends on the one you pick, so check its page. Not clear? Ask us and we'll send a picture of what's in the box."],
      ["Which Surface Pro should I buy used?", "Pro 8 or newer if you want Windows 11 for years. An older one can be fine for reading and notes, but check the Windows version it can run."],
    ],
  },
  "surface-laptop-toronto": {
    pick: [
      ["You want it light and simple", "A clean laptop with a sharp, tall screen that shows more of a page."],
      ["Mostly web, school and office", "This is what it does best."],
      ["You need lots of ports", "It has only a few. Plan on a small USB-C hub, or look at a ThinkPad T14."],
    ],
    faq: [
      ["Can I add memory to a Surface Laptop?", "No, the memory is built in. Pick the size you need from the start."],
      ["What is the difference between Surface Laptop and Surface Pro?", "Surface Laptop is a normal laptop with a touch screen. Surface Pro is a tablet with a keyboard that comes off."],
    ],
  },
  "dell-latitude-toronto": {
    pick: [
      ["Best all-rounder", "A 14-inch 5000 model, like the 5420. Good size, good ports, and the memory can be made bigger."],
      ["Lighter and nicer", "A 7000 model, like the 7430. It's thinner, and the memory is built in."],
      ["Small and easy to carry", "A 3000 model, like the 3320. Great for school, email and video calls."],
    ],
    faq: [
      ["What do Latitude numbers mean?", "The first number is the line: 3 is basic, 5 is the middle, 7 is premium. The second is the screen size, so 4 means 14 inches. The third tells you how new it is."],
      ["Can I add memory to a used Latitude?", "On many 5000 models, yes. On most 7000 models it's built in. Send us the model and we'll check before you buy."],
    ],
  },
  "dell-precision-toronto": {
    pick: [
      ["Thin and powerful", "The 5000 models, like the 5570. Slim, with a great screen."],
      ["Good value for CAD", "The 3000 models, like the 3580. A lot like a Latitude, with more power."],
      ["Mostly office work?", "Then save your money. A Latitude will do it for less."],
    ],
    faq: [
      ["What is a Dell Precision used for?", "Design, engineering, video and data work. It's made for programs that make a normal laptop slow down."],
      ["Can the memory be upgraded?", "On many models, yes. Send us the model and we'll tell you the most it can take."],
    ],
  },
  "hp-zbook-toronto": {
    pick: [
      ["Big projects", "ZBook Fury. It's the large one, with the most room to grow."],
      ["Power for the price", "ZBook Power. Enough for most CAD and photo work."],
      ["Travel a lot?", "ZBooks are heavy. An EliteBook is easier to carry if you don't need the graphics card."],
    ],
    faq: [
      ["Can a ZBook run Revit or SolidWorks?", "It's made for that kind of work. Tell us the version you use and we'll check the graphics card and memory with you."],
      ["Does it need a special charger?", "Yes, a strong one. Always use the right wattage, or it runs slowly and charges badly. Ask us which one yours needs."],
    ],
  },
  "hp-elitebook-toronto": {
    pick: [
      ["Always on the move", "An 830 is small, light and strong."],
      ["One laptop for everything", "An 840 has a 14-inch screen, a good middle size."],
      ["More screen, less squinting", "An 850 or 860 gives you a bigger picture for spreadsheets."],
    ],
    faq: [
      ["Is a used EliteBook good for home?", "Yes. It's a business laptop, so it's sturdy and quiet, and it handles school, email and video calls with ease."],
      ["Can I add memory to an EliteBook?", "On many models, yes, but not all. Send us the model number and we'll check it for you."],
    ],
  },
  "macbook-pro-toronto": {
    pick: [
      ["Photos, music and video", "An Apple silicon (M-series) model is fast, quiet and lasts long on a charge."],
      ["Tight budget", "An older Intel model costs less, but check that it still gets macOS updates."],
      ["Buy the memory you need now", "On newer MacBook Pros the memory is built in and can't be changed."],
    ],
    faq: [
      ["What should I check on a used MacBook Pro?", "Battery condition, the macOS version it can run, and that the last owner signed out of iCloud. If it's still locked to someone, walk away."],
      ["Can you find me one?", "Tell us the size and what you'd like to spend, and we'll look for one for you."],
    ],
  },
  "imac-toronto": {
    pick: [
      ["Family computer", "Everything is in the screen, so there's one cable and no box under the desk."],
      ["Photos and design", "The 27-inch 5K screen is sharp enough to see every detail."],
      ["Short on space?", "Measure your desk first. A 27-inch iMac is about 65 cm wide."],
    ],
    faq: [
      ["Can I add memory to an iMac?", "On most 27-inch Intel iMacs, yes, through a small door at the back. On the smaller and newer ones it's harder or built in. Ask us."],
      ["Can I use an iMac as a monitor?", "Not with a simple cable on the 5K models. Ask us what you'd like to do and we'll tell you if there's a way."],
    ],
  },
  "workstation-laptops-toronto": {
    pick: [
      ["CAD and engineering", "Look for a professional graphics card and at least 32 GB of memory."],
      ["Video and photo", "Go for a good screen, a fast processor and room for a second drive."],
      ["Working on site", "Pick a thinner one, like a ThinkPad P1 or Precision 5000. Your shoulder will thank you."],
    ],
    faq: [
      ["Do I need a workstation, or is a normal laptop enough?", "If your work is email, browser and Office, a normal business laptop is enough. If you wait on renders, big drawings or exports, a workstation pays you back in time."],
      ["Will it run my software?", "Tell us the name and version. We'll check it against the maker's list before you pay."],
    ],
  },
  "2-in-1-laptops-toronto": {
    pick: [
      ["Laptop first, tablet sometimes", "Get one that folds, like an X1 Yoga or Elite x360."],
      ["Tablet first, laptop sometimes", "Get a Surface Pro. The keyboard comes off."],
      ["For drawing and notes", "Ask which pen it works with. They're not all the same."],
    ],
    faq: [
      ["Are 2-in-1 laptops good for students?", "Yes, if you like to write by hand or mark up PDFs. If you only type, a normal laptop gives you more for the same money."],
      ["What should I check on a used 2-in-1?", "Open and fold the hinge, touch every corner of the screen, and try the pen if there is one. We check these too, before we list it."],
    ],
  },
  "laptops-under-700-toronto": {
    pick: [
      ["School and homework", "Go light, with a battery that has been checked. A 13 or 14-inch is easy to carry."],
      ["Working from home", "Look for 16 GB of memory, so calls and a full browser don't fight each other."],
      ["For a parent", "Pick a clear screen and a good keyboard. We can set it up before you take it home."],
    ],
    faq: [
      ["Is $700 enough for a good laptop?", "Yes, if you buy a used business model. You get a better keyboard and body than most new laptops at that price."],
      ["What would make it faster later?", "More memory or a bigger SSD, on models that allow it. Ask us before you buy and we'll tell you which ones do."],
    ],
  },
};
