'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Minus, Plus, X } from 'lucide-react';
import Modal from '@/components/Modal/Modal';
import Rosette from '@/components/Rosette/Rosette';
import { useCart } from '@/components/SiteLayout/SiteLayout';
import { dishImage } from '@/lib/dish-images';
import { heat, HEAT_LABEL, money, noteFacts, selectionsTotal, type ComboGroup, type ComboOption, type ComboSelections, type Product } from '@/lib/site';
import styles from './DishSheet.module.css';

/** Splits "Jollof Rice, Moi Moi" and links each part to a dish on the menu where there is one. */
function pairings(product: Product, menu: Product[]) {
  const names = (product.pairs_with ?? '').split(/,|\bor\b/).map(s => s.trim()).filter(Boolean);
  const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, '').trim();
  const dishes: Product[] = [];
  const others: string[] = [];
  for (const n of names) {
    const hit = menu.find(p => p.id !== product.id && !p.is_combo && norm(p.name).startsWith(norm(n)));
    if (!hit) others.push(n);
    else if (!dishes.includes(hit)) dishes.push(hit);
  }
  return { dishes, others };
}

const Content = ({ product, menu, onOpen, onClose }: { product: Product; menu: Product[]; onOpen: (p: Product) => void; onClose: () => void }) => {
  const { addToCart, isStoreOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [picked, setPicked] = useState<ComboSelections>({});
  const src = dishImage(product);
  const level = heat(product.notes);
  const facts = noteFacts(product.notes);
  const groups = product.is_combo ? product.combo_options ?? [] : [];
  const choices = groups.filter(g => g.options?.length > 0);
  const included = groups.filter(g => !g.options?.length);
  const missing = choices.filter(g => g.required && !picked[g.group_name]?.length);
  const { dishes, others } = pairings(product, menu);
  const unit = product.price + selectionsTotal(picked);

  const toggle = (g: ComboGroup, o: ComboOption) => setPicked(prev => {
    const now = prev[g.group_name] ?? [];
    if (now.some(x => x.name === o.name)) return { ...prev, [g.group_name]: now.filter(x => x.name !== o.name) };
    // At the limit, the newest choice replaces the oldest.
    return { ...prev, [g.group_name]: [...(now.length >= g.max_selections ? now.slice(1) : now), o] };
  });

  return (
    <div className={styles.sheet}>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close"><X size={22} /></button>
      <div className={styles.photo}>
        {src ? <Image src={src} alt={product.name} fill sizes="(max-width: 760px) 100vw, 900px" /> : <Rosette size="60%" />}
      </div>
      <div className={styles.side}>
        <div className={styles.text}>
          <h2>{product.name}</h2>
          <p className={styles.price}><strong>{money(product.price)}</strong> {product.size}</p>
          {product.description && <p>{product.description}</p>}

          {level !== null && (
            <div className={styles.heat}>
              <span aria-hidden="true">{[1, 2, 3].map(n => <i key={n} data-on={n <= level} />)}</span>{HEAT_LABEL[level]}
            </div>
          )}
          {facts.length > 0 && <ul className={styles.facts}>{facts.map(f => <li key={f}>{f}</li>)}</ul>}

          {included.length > 0 && (
            <div>
              <h3>In the tray</h3>
              <ul className={styles.included}>{included.map(g => <li key={g.group_name}>{g.group_name}</li>)}</ul>
            </div>
          )}

          {choices.map(g => (
            <fieldset key={g.group_name} className={styles.group}>
              <legend>{g.group_name} <span>{g.required ? 'Choose' : 'Optional, choose'} up to {g.max_selections}</span></legend>
              {g.options.map(o => (
                <label key={o.name}>
                  <input type="checkbox" checked={picked[g.group_name]?.some(x => x.name === o.name) ?? false} onChange={() => toggle(g, o)} />
                  <span>{o.name}</span>{o.price > 0 && <b>+{money(o.price)}</b>}
                </label>
              ))}
            </fieldset>
          ))}

          {(dishes.length > 0 || others.length > 0) && (
            <div>
              <h3>Goes well with</h3>
              {dishes.length > 0 && (
                <div className={styles.pairs}>
                  {dishes.map(d => {
                    const s = dishImage(d);
                    return (
                      <button type="button" key={d.id} onClick={() => onOpen(d)}>
                        {s && <Image src={s} alt="" width={96} height={96} />}<span>{d.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              {others.length > 0 && <p className={styles.others}>{dishes.length > 0 ? 'Also: ' : ''}{others.join(', ')}</p>}
            </div>
          )}
        </div>

        <div className={styles.buy}>
          <div className={styles.stepper}>
            <button type="button" onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="One less"><Minus size={18} /></button>
            <span aria-live="polite">{quantity}</span>
            <button type="button" onClick={() => setQuantity(q => q + 1)} aria-label="One more"><Plus size={18} /></button>
          </div>
          <button type="button" className="pill gold" disabled={!isStoreOpen || missing.length > 0}
            onClick={() => { addToCart(product, quantity, choices.length ? picked : undefined); onClose(); }}>
            {!isStoreOpen ? 'Not taking orders' : missing.length ? `Choose ${missing[0].group_name}` : `Add, ${money(unit * quantity)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

const DishSheet = ({ product, menu, onOpen, onClose }: { product: Product | null; menu: Product[]; onOpen: (p: Product) => void; onClose: () => void }) => (
  <Modal open={!!product} onClose={onClose} label={product?.name ?? 'Dish'}>
    {product && <Content key={product.id} product={product} menu={menu} onOpen={onOpen} onClose={onClose} />}
  </Modal>
);

export default DishSheet;
