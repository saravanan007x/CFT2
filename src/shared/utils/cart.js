export const orderText = (bag, products) =>
  `hi craftestic creator! i'd love to order:\n${products
    .filter((p) => bag[p.id])
    .map((p) => `${p.name} × ${bag[p.id]} — ₹${p.price * bag[p.id]}`)
    .join("\n")}`;
