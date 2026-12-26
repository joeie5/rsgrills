'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import SiteLayout from '@/components/SiteLayout/SiteLayout';
import { whatsappLink } from '@/lib/site';
import styles from '@/app/pages.module.css';

interface Service { id: string; title: string; description: string | null; image_url: string | null }

export default function ServicesPage() {
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    supabase.from('services').select('*').order('display_order', { ascending: true }).then(({ data }) => setServices(data ?? []));
  }, []);

  return (
    <SiteLayout>
      <header className={`container ${styles.head}`}>
        <h1 className="page-title">Catering for ten, or two hundred.</h1>
        <p className="lede">Tell us the date, the place and the numbers. We cook, and you get to enjoy your own party.</p>
      </header>
      {services === null && <p className={`container ${styles.note}`}>Loading services…</p>}
      {services?.length === 0 && <p className={`container ${styles.note}`}>We&apos;re updating this page. Message us on WhatsApp and we&apos;ll talk through your event.</p>}
      {services?.map(s => (
        <section key={s.id} className={styles.service}>
          <div className={styles.shot}>{s.image_url && <Image src={s.image_url} alt="" fill sizes="(max-width: 860px) 100vw, 60vw" />}</div>
          <div>
            <h2 className="section-title">{s.title}</h2>
            {s.description && <p>{s.description}</p>}
            <a className="pill" href={whatsappLink(`Hi, I'm interested in the ${s.title}.`)} target="_blank" rel="noopener noreferrer">Ask about this on WhatsApp</a>
          </div>
        </section>
      ))}
    </SiteLayout>
  );
}
