// Where repairs, house calls and pick-up are offered. Used by the repairs pages and the structured data.
// Etobicoke, Lower Beaches, Scarborough, Vaughan and Markham were named by the owner (2026-12-27). The rest were
// picked for the most residents in the 2021 census; the numbers are in the project files, repair-areas-2026-12.
export const SERVICE_AREAS: { name: string; places: string[] }[] = [
  { name: "West", places: ["Etobicoke", "Rexdale", "Islington", "High Park", "Humber Bay", "The Junction", "York"] },
  { name: "Central", places: ["Downtown Toronto", "North York", "Willowdale", "Midtown", "Jane and Finch", "The Annex", "Don Mills"] },
  { name: "East", places: ["Scarborough", "East York", "Woburn", "Danforth", "Agincourt", "Malvern", "L'Amoreaux", "Riverdale", "Leslieville", "The Beaches", "Lower Beaches"] },
  { name: "North", places: ["Markham", "Vaughan", "Richmond Hill", "Thornhill", "Woodbridge", "Maple"] },
];

export const areaServed = [
  ...SERVICE_AREAS.flatMap((a) => a.places).map((name) => ({ "@type": "Place", name: `${name}, ON` })),
  { "@type": "AdministrativeArea", name: "Greater Toronto Area, ON" },
];

export const HOUSE_CALLS = "/repairs/house-call-repair-toronto";
export const EAST_YORK = "/repairs/laptop-phone-repair-east-york";
export const SENIORS = "/repairs/house-calls-for-seniors-toronto";

// Offered at the customer's home or office, on top of the repairs in repairs.ts.
export const HOME_SERVICES = [
  { name: "House call computer and phone repair", text: "Computer, laptop, Mac and phone repair at your home or office.", path: HOUSE_CALLS },
  { name: "Computer, phone and tablet repair and setup for seniors at home", text: "Computer hardware checks, phone and tablet repair, and new device setup.", path: SENIORS },
  { name: "Repair pick-up and drop-off", text: "We collect your device, fix it and bring it back.", path: HOUSE_CALLS },
];
