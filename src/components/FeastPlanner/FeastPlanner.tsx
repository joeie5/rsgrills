'use client';

import React, { useMemo, useState } from 'react';
import { useCart } from '@/components/SiteLayout/SiteLayout';
import { money, needsChoices, whatsappLink, type Product } from '@/lib/site';
import { planTrays } from './plan';
import styles from './FeastPlanner.module.css';

const COLOURS = ['#F9B21A', '#F0808F', '#7CC8C4'];
const MAX = 200;

const FeastPlanner = ({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) => {
  const { addToCart, setIsCartOpen, isStoreOpen } = useCart();
  const [guests, setGuests] = useState(40);
  const plan = useMemo(() => planTrays(products, guests), [products, guests]);
  if (!plan) return null;

  const colourOf = (i: number) => COLOURS[i % COLOURS.length];
  const toChoose = plan.trays.find(t => needsChoices(t.product));

  return (
    <section id="planner" className={styles.planner}>
      <div className={`container ${styles.grid}`}>
        <div>
          <h2 className="section-title">How many are you feeding?</h2>
          <div className={styles.number} aria-hidden="true">{guests}</div>
          <input type="range" min={10} max={MAX} step={5} value={guests} onChange={e => setGuests(Number(e.target.value))}
            aria-label="Number of guests" aria-valuetext={`${guests} guests`} className={styles.range}
            style={{ '--fill': `${((guests - 10) / (MAX - 10)) * 100}%` } as React.CSSProperties} />
          <div className={styles.dots} aria-hidden="true">
            {Array.from({ length: MAX }, (_, i) => <i key={i} data-on={i < guests} style={{ transitionDelay: `${(i % 20) * 8}ms` }} />)}
          </div>
        </div>

        <div className={styles.result} aria-live="polite">
          <p>For {guests} guests, order</p>
          <ul>
            {plan.trays.map((t, i) => (
              <li key={t.product.id}>
                <button type="button" onClick={() => onOpen(t.product)}>
                  <b style={{ background: colourOf(i) }}>{t.count}</b>
                  <span>{t.product.name}<small>See what&apos;s inside</small></span>
                  <strong>{money(t.product.price * t.count)}</strong>
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.total}><span>Feeds up to {plan.feeds}</span><strong>{money(plan.price)}</strong></div>
          {toChoose
            ? <button type="button" className="pill gold" onClick={() => onOpen(toChoose.product)}>Choose what goes in</button>
            : <button type="button" className="pill gold" disabled={!isStoreOpen}
                onClick={() => { plan.trays.forEach(t => addToCart(t.product, t.count)); setIsCartOpen(true); }}>Add this to my order</button>}
          <a href={whatsappLink(`Hi, I'm planning an event for ${guests} guests and would like a quote.`)} target="_blank" rel="noopener noreferrer">Ask for a custom menu instead</a>
        </div>
      </div>
    </section>
  );
};

export default FeastPlanner;
