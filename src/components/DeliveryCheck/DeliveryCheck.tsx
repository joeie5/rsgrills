'use client';

import React, { useState } from 'react';
import { useCart } from '@/components/SiteLayout/SiteLayout';
import { money } from '@/lib/site';
import styles from './DeliveryCheck.module.css';

/** "pe1 1ua", "PE11UA" or "PE1" -> "PE1" */
export function district(input: string): string | null {
  const s = input.toUpperCase().replace(/\s+/g, '');
  return s.match(/^([A-Z]{1,2}\d[A-Z\d]?)\d[A-Z]{2}$/)?.[1] ?? s.match(/^[A-Z]{1,2}\d[A-Z\d]?$/)?.[0] ?? null;
}

const DeliveryCheck = () => {
  const { zones } = useCart();
  const [value, setValue] = useState('');
  const code = district(value);
  const match = code ? zones.find(z => z.name.toUpperCase().includes(`(${code})`)) : undefined;
  if (!zones.length) return null;

  return (
    <section className={`container ${styles.wrap}`}>
      <div>
        <h2 className="section-title">Do we deliver to you?</h2>
        <label className={styles.box}>
          <span>Your postcode</span>
          <input value={value} onChange={e => setValue(e.target.value)} placeholder="PE1 1UA" autoComplete="postal-code" maxLength={8} />
        </label>
        <p className={styles.answer} role="status">
          {match ? <>Yes. Delivery to {match.name.replace(/\s*\(.*\)/, '')} is <strong>{money(match.price)}</strong>.</>
            : code ? <>{code} isn&apos;t on our delivery list. You can still order for pickup.</> : 'Type it in to see your delivery fee.'}
        </p>
      </div>
      <ul className={styles.zones}>
        {zones.map(z => {
          const zoneCode = z.name.match(/\(([A-Z]{1,2}\d+)\)/)?.[1];
          return (
            <li key={z.id}>
              <button type="button" aria-pressed={match?.id === z.id} disabled={!zoneCode} onClick={() => setValue(zoneCode ?? '')}>
                <b>{zoneCode}</b><span>{z.name.replace(/\s*\(.*\)/, '')}</span><strong>{money(z.price)}</strong>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default DeliveryCheck;
