'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Hero from '@/components/Hero/Hero';
import CategoryBar, { type Filter } from '@/components/CategoryBar/CategoryBar';
import ProductCard from '@/components/ProductCard/ProductCard';
import DishSheet from '@/components/DishSheet/DishSheet';
import FeastPlanner from '@/components/FeastPlanner/FeastPlanner';
import DeliveryCheck from '@/components/DeliveryCheck/DeliveryCheck';
import SiteLayout, { useCart } from '@/components/SiteLayout/SiteLayout';
import { supabase } from '@/lib/supabase';
import { heat, isVegetarian, needsChoices, type Product } from '@/lib/site';
import styles from './Storefront.module.css';

const TEAM_PHOTO = 'https://eekcnnnfhyjanmjvvbop.supabase.co/storage/v1/object/public/media/gallery-1775336926457-13.jpg';

function HomeContent() {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>(null);
  const [dish, setDish] = useState<Product | null>(null);
  const { addToCart, isStoreOpen } = useCart();

  const load = useCallback(async () => {
    const [cats, prods] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('products').select('*, categories(name)').order('created_at', { ascending: true }),
    ]);
    if (cats.error || prods.error) return setStatus('failed');
    setCategories(cats.data);
    setProducts(prods.data);
    setStatus('ready');
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = products.filter(p =>
      (!q || `${p.name} ${p.tagline ?? ''} ${p.description ?? ''} ${p.categories?.name ?? ''}`.toLowerCase().includes(q)) &&
      (filter !== 'mild' || (heat(p.notes) ?? 9) <= 1) &&
      (filter !== 'veg' || isVegetarian(p.notes)));
    const known = new Set(categories.map(c => c.id));
    return [...categories, { id: 'other', name: 'More dishes' }]
      .map(c => ({ ...c, items: visible.filter(p => (c.id === 'other' ? !p.category_id || !known.has(p.category_id) : p.category_id === c.id)) }))
      .filter(c => c.items.length > 0);
  }, [categories, products, query, filter]);

  // Highlight the category being read: the last one whose top has passed the reading line.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const passed = sections.filter(s => (document.getElementById(`cat-${s.id}`)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((passed.at(-1) ?? sections[0])?.id ?? null);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [sections]);

  const pick = (id: string) => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <Hero products={products} onOpen={setDish} />
      <div className="print-band" />

      <div id="menu" className={styles.menu}>
        <CategoryBar categories={sections} active={active} onPick={pick} query={query} onQuery={setQuery} filter={filter} onFilter={setFilter} />
        <div className="container">
          {status === 'loading' && <p className={styles.note}>Loading the menu…</p>}
          {status === 'failed' && (
            <div className={styles.note}>
              <p>The menu didn&apos;t load. Check your connection and try again.</p>
              <button type="button" className="pill" onClick={() => { setStatus('loading'); load(); }}>Try again</button>
            </div>
          )}
          {status === 'ready' && sections.length === 0 && (
            <div className={styles.note}>
              <p>No dishes match that.</p>
              <button type="button" className="pill" onClick={() => { setQuery(''); setFilter(null); }}>Show the full menu</button>
            </div>
          )}
          {sections.map(s => (
            <section key={s.id} id={`cat-${s.id}`} className={styles.section} aria-labelledby={`h-${s.id}`}>
              <h2 id={`h-${s.id}`}>{s.name}</h2>
              <div className={styles.dishes}>
                {s.items.map(p => (
                  <ProductCard key={p.id} product={p} onOpen={() => setDish(p)}
                    onAdd={isStoreOpen && !needsChoices(p) ? () => addToCart(p, 1) : undefined} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <FeastPlanner products={products} onOpen={setDish} />
      <DeliveryCheck />

      <section className={styles.team}>
        <Image src={TEAM_PHOTO} alt="The RSGrills team in their kitchen behind pots of soup, jollof rice and grilled chicken" width={1600} height={1068} sizes="(max-width: 860px) 100vw, 62vw" />
        <div>
          <h2 className="section-title">Tell us the date. We&apos;ll bring the feast.</h2>
          <p>Small gatherings from 10 guests, and big celebrations up to 200.</p>
          <Link href="/services" className="pill">See our catering</Link>
        </div>
      </section>

      <DishSheet product={dish} menu={products} onOpen={setDish} onClose={() => setDish(null)} />
    </>
  );
}

export default function Storefront() {
  return (
    <SiteLayout>
      <HomeContent />
    </SiteLayout>
  );
}
