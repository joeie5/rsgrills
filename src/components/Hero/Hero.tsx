'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '@/components/SiteLayout/SiteLayout';
import { money, type Product } from '@/lib/site';
import styles from './Hero.module.css';

/** Round plates for the hero, each on its own colour. Names and prices come from the live menu. */
const PLATES = [
  { id: '4b2b49ce-ea7a-4075-9103-a5ddf23599bd', src: '/food/plate-jollof.webp', name: 'Jollof Rice', bg: '#F9B21A', fg: '#15161A' },
  { id: '6fbc7026-b318-4283-8a89-1809312e6b9b', src: '/food/plate-gizdodo.webp', name: 'Gizdodo', bg: '#0C6B6B', fg: '#FFFFFF' },
  { id: '99a58821-c9ff-49b6-99a8-83d83869c287', src: '/food/plate-salad.webp', name: 'R.S Signature Salad', bg: '#C4213A', fg: '#FFFFFF' },
  { id: 'd990d2af-8a97-4b23-896a-caf4b7c25e62', src: '/food/plate-puffpuff.webp', name: 'Puff Puff', bg: '#2F6B34', fg: '#FFFFFF' },
];

const Hero = ({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) => {
  const { siteSettings } = useCart();
  const [[index, dir], setState] = useState([0, 1]);
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const spin = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 110]);

  const plate = PLATES[index];
  const product = products.find(p => p.id === plate.id);
  const go = (to: number, d: number) => setState([(to + PLATES.length) % PLATES.length, d]);
  const travel = reduced ? 0 : 1;

  return (
    <section ref={ref} className={styles.hero} style={{ background: plate.bg, color: plate.fg }}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <h1>{siteSettings?.hero_subtitle || "We've got your food cravings covered"}</h1>
          <p>West African cooking by the tray, the pot and the plate. Made in Peterborough for 10 guests or 200.</p>
          <div className={styles.cta}>
            <a href="#menu" className="pill">See the menu</a>
            <a href="#planner" className={styles.link}>Plan a party</a>
          </div>
        </div>

        <div className={styles.stage}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={plate.id}
              className={styles.plate}
              custom={dir}
              variants={{
                enter: (d: number) => ({ x: `${d * 90 * travel}%`, rotate: d * 200 * travel, opacity: 0 }),
                centre: { x: 0, rotate: 0, opacity: 1 },
                exit: (d: number) => ({ x: `${d * -90 * travel}%`, rotate: d * -200 * travel, opacity: 0 }),
              }}
              initial="enter"
              animate="centre"
              exit="exit"
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 70) go(index + (i.offset.x < 0 ? 1 : -1), i.offset.x < 0 ? 1 : -1); }}
            >
              <motion.div style={{ rotate: spin }}>
                <Image src={plate.src} alt={plate.name} width={900} height={900} sizes="(max-width: 860px) 86vw, 620px" preload={index === 0} draggable={false} />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <div className={styles.control}>
            <button type="button" onClick={() => go(index - 1, -1)} aria-label="Previous dish"><ChevronLeft size={22} /></button>
            <button type="button" className={styles.dish} disabled={!product} onClick={() => product && onOpen(product)} aria-live="polite">
              <strong>{product?.name ?? plate.name}</strong>
              <span>{product ? `${money(product.price)} for ${product.size}` : '\u00a0'}</span>
            </button>
            <button type="button" onClick={() => go(index + 1, 1)} aria-label="Next dish"><ChevronRight size={22} /></button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
