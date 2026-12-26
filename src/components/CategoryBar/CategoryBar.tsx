'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import styles from './CategoryBar.module.css';

export type Filter = 'mild' | 'veg' | null;

interface CategoryBarProps {
  categories: { id: string; name: string }[];
  active: string | null;
  onPick: (id: string) => void;
  query: string;
  onQuery: (q: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
}

const CategoryBar = ({ categories, active, onPick, query, onQuery, filter, onFilter }: CategoryBarProps) => {
  const row = useRef<HTMLDivElement>(null);

  // Keep the current category in view as the page scrolls past sections.
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el && row.current) row.current.scrollTo({ left: el.offsetLeft - 24, behavior: 'smooth' });
  }, [active]);

  return (
    <div className={styles.wrapper}>
      <div className={`container ${styles.bar}`}>
        <div className={styles.row} ref={row}>
          {categories.map(c => (
            <button type="button" key={c.id} onClick={() => onPick(c.id)} aria-current={active === c.id} className={styles.tab}>
              {active === c.id && <motion.span layoutId="category" className={styles.marker} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span>{c.name}</span>
            </button>
          ))}
        </div>
        <div className={styles.tools}>
          <button type="button" aria-pressed={filter === 'mild'} onClick={() => onFilter(filter === 'mild' ? null : 'mild')}>Mild</button>
          <button type="button" aria-pressed={filter === 'veg'} onClick={() => onFilter(filter === 'veg' ? null : 'veg')}>Vegetarian</button>
          <label className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input type="text" value={query} onChange={e => onQuery(e.target.value)} placeholder="Find a dish" aria-label="Find a dish" />
            {query && <button type="button" onClick={() => onQuery('')} aria-label="Clear search"><X size={16} /></button>}
          </label>
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;
