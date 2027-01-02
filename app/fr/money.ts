export const frMoney = (cents: number) =>
  (cents / 100).toLocaleString("fr-CA", { style: "currency", currency: "CAD", minimumFractionDigits: cents % 100 ? 2 : 0 });
