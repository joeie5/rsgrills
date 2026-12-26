import { guestRange, type Product } from '@/lib/site';

export interface TrayPlan { trays: { product: Product; count: number }[]; price: number; feeds: number }

/** The cheapest set of trays whose stated serving sizes cover the guest count. */
export function planTrays(products: Product[], guests: number): TrayPlan | null {
  const trays = products.flatMap(product => {
    const range = product.is_combo ? guestRange(product.notes) : null;
    return range ? [{ product, feeds: range[1] }] : [];
  });
  if (!trays.length) return null;

  // best[g] = cheapest way to feed at least g guests
  const best: { price: number; from: number; tray: number }[] = [{ price: 0, from: 0, tray: -1 }];
  for (let g = 1; g <= guests; g++) {
    best[g] = { price: Infinity, from: 0, tray: -1 };
    trays.forEach((t, i) => {
      const from = Math.max(0, g - t.feeds);
      const price = best[from].price + t.product.price;
      if (price < best[g].price) best[g] = { price, from, tray: i };
    });
  }
  const counts = trays.map(() => 0);
  for (let g = guests; g > 0; g = best[g].from) counts[best[g].tray]++;
  return {
    trays: trays.map((t, i) => ({ product: t.product, count: counts[i] })).filter(t => t.count > 0).sort((a, b) => b.product.price - a.product.price),
    price: best[guests].price,
    feeds: trays.reduce((n, t, i) => n + t.feeds * counts[i], 0),
  };
}
