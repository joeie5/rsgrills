'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import SiteLayout from '@/components/SiteLayout/SiteLayout';
import Modal from '@/components/Modal/Modal';
import styles from '@/app/pages.module.css';

interface Shot { id: string; image_url: string; caption: string | null }

export default function MediaPage() {
  const [media, setMedia] = useState<Shot[] | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [startX, setStartX] = useState(0);

  useEffect(() => {
    supabase.from('media_gallery').select('*').order('display_order', { ascending: true }).then(({ data }) => setMedia(data ?? []));
  }, []);

  const count = media?.length ?? 0;
  const step = (d: number) => setIndex(i => (i === null ? i : (i + d + count) % count));
  const shot = index !== null ? media?.[index] : undefined;

  return (
    <SiteLayout>
      <header className={`container ${styles.head}`}>
        <h1 className="page-title">Inside our kitchen</h1>
        <p className="lede">The people, the pots and the plates. Tap a photo to look closer.</p>
      </header>
      {media === null && <p className={`container ${styles.note}`}>Loading photos…</p>}
      {count === 0 && media && <p className={`container ${styles.note}`}>No photos here yet. Check back soon.</p>}
      <div className={`container ${count ? styles.gallery : ''}`}>
        {media?.map((m, i) => (
          <button type="button" key={m.id} className={styles.tile} onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1}${m.caption ? `: ${m.caption}` : ''}`}>
            <Image src={m.image_url} alt="" width={800} height={800} sizes="(max-width: 620px) 92vw, 420px" />
          </button>
        ))}
      </div>

      <Modal open={!!shot} onClose={() => setIndex(null)} label="Photo viewer" variant="full">
        {shot && (
          <div className={styles.viewer} onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
            <div className={styles.viewerBar}>
              <span aria-live="polite">{(index ?? 0) + 1} of {count}</span>
              <button type="button" onClick={() => setIndex(null)} aria-label="Close photo"><X size={26} /></button>
            </div>
            <div className={styles.stage} onPointerDown={e => setStartX(e.clientX)}
              onPointerUp={e => { const d = e.clientX - startX; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); }}>
              <Image key={shot.id} src={shot.image_url} alt={shot.caption || 'RSGrills kitchen and food'} fill sizes="100vw" draggable={false} />
            </div>
            <div className={styles.viewerNav}>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft size={28} /></button>
              {shot.caption && <p>{shot.caption}</p>}
              <button type="button" onClick={() => step(1)} aria-label="Next photo"><ChevronRight size={28} /></button>
            </div>
          </div>
        )}
      </Modal>
    </SiteLayout>
  );
}
