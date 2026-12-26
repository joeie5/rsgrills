export interface ComboOption { name: string; price: number }
export interface ComboGroup { group_name: string; required: boolean; max_selections: number; options: ComboOption[] }
export type ComboSelections = Record<string, ComboOption[]>;

export interface Product {
  id: string;
  name: string;
  price: number;
  size: string | null;
  category_id: string | null;
  image_urls: string[] | null;
  is_combo: boolean | null;
  combo_options: ComboGroup[] | null;
  tagline: string | null;
  description: string | null;
  pairs_with: string | null;
  notes: string | null;
  categories?: { name: string } | null;
}

export interface CartItem extends Product {
  cartItemId?: string;
  quantity: number;
  comboSelections?: ComboSelections;
}

export interface Zone { id: string; name: string; price: number }
export interface PickupLocation { id: string; name: string; address: string; opening_hours: string; price: number | null }

export interface SiteSettings {
  hero_title?: string | null;
  hero_subtitle?: string | null;
  logo_text?: string | null;
  logo_url?: string | null;
  working_hours?: string | null;
  location_text?: string | null;
  phone_number?: string | null;
  is_store_open?: boolean | null;
  footer_brand_name?: string | null;
  footer_email?: string | null;
  footer_copyright?: string | null;
  is_top_bar_visible?: boolean | null;
  top_bar_text?: string | null;
  top_bar_bg_color?: string | null;
  top_bar_text_color?: string | null;
}

/** The number that receives orders and enquiries on WhatsApp. */
export const WHATSAPP_NUMBER = '2347025206883';
export const whatsappLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const money = (n: number) =>
  '£' + n.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

/** Heat level from the chillies in a dish's notes; null when the notes don't say. */
export function heat(notes?: string | null): number | null {
  if (!notes) return null;
  if (/not spicy/i.test(notes)) return 0;
  return notes.match(/🌶/gu)?.length ?? null;
}
export const HEAT_LABEL = ['Not spicy', 'Mild', 'Medium', 'Hot'];

export const isVegetarian = (notes?: string | null) => /vegetarian|vegan/i.test(notes ?? '');

/** "about 20–30 guests" -> [20, 30] */
export function guestRange(notes?: string | null): [number, number] | null {
  const m = notes?.match(/(\d+)\s*[–-]\s*(\d+)\s*guests/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** Notes as separate facts, without the heat (shown on its own). */
export const noteFacts = (notes?: string | null) =>
  (notes ?? '')
    .split(' · ')
    .map(s => s.replace(/🌶\uFE0F?/gu, '').trim())
    .filter(s => s && !/^(mild|medium|hot|not spicy)$/i.test(s));

export const selectionsTotal = (s?: ComboSelections) =>
  Object.values(s ?? {}).flat().reduce((sum, o) => sum + (o.price || 0), 0);

/** Groups the customer really has to choose from (some trays just list what's inside). */
export const needsChoices = (p: Product) =>
  Boolean(p.is_combo && p.combo_options?.some(g => g.options?.length > 0));
