'use client';

import React, { useState } from 'react';
import SiteLayout, { useCart } from '@/components/SiteLayout/SiteLayout';
import { whatsappLink } from '@/lib/site';
import styles from '@/app/pages.module.css';

const OCCASIONS = ['Birthday', 'Wedding', 'Naming ceremony', 'Church event', 'Office lunch', 'Something else'];

function ContactContent() {
  const { siteSettings: s } = useCart();
  const [form, setForm] = useState({ occasion: OCCASIONS[0], guests: '50', date: '' });
  const when = form.date ? ` on ${new Date(`${form.date}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
  const event = form.occasion === 'Something else' ? 'an event' : `a ${form.occasion.toLowerCase()}`.replace('a office', 'an office');
  const message = `Hi, I'm planning ${event} for ${form.guests || 'some'} guests${when}. Can you give me a quote?`;

  const rows = [
    { label: 'Phone', value: s?.phone_number, href: `tel:${s?.phone_number?.replace(/\s+/g, '')}` },
    { label: 'Email', value: s?.footer_email, href: `mailto:${s?.footer_email}` },
    { label: 'Where we are', value: s?.location_text },
    { label: 'Hours', value: s?.working_hours },
  ].filter(r => r.value);

  return (
    <>
      <header className={`container ${styles.head}`}>
        <h1 className="page-title">Let&apos;s talk food</h1>
        <p className="lede">Give us three details and we&apos;ll start your quote on WhatsApp.</p>
      </header>
      <div className={`container ${styles.contact}`}>
        <form className={styles.ask} onSubmit={e => { e.preventDefault(); window.open(whatsappLink(message), '_blank', 'noopener'); }}>
          <h2>What are you planning?</h2>
          <label>Occasion
            <select value={form.occasion} onChange={e => setForm({ ...form, occasion: e.target.value })}>{OCCASIONS.map(o => <option key={o}>{o}</option>)}</select>
          </label>
          <div className={styles.pair}>
            <label>Guests<input type="number" min={1} required value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} /></label>
            <label>Date<input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
          </div>
          <button type="submit" className="pill">Start my quote on WhatsApp</button>
        </form>
        <dl>
          {rows.map(r => <div key={r.label}><dt>{r.label}</dt><dd>{r.href ? <a href={r.href}>{r.value}</a> : r.value}</dd></div>)}
        </dl>
      </div>
    </>
  );
}

export default function ContactPage() {
  return (
    <SiteLayout>
      <ContactContent />
    </SiteLayout>
  );
}
