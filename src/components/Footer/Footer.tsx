import React from 'react';
import Link from 'next/link';
import { whatsappLink, type SiteSettings } from '@/lib/site';
import styles from './Footer.module.css';

const Footer = ({ settings }: { settings: SiteSettings | null }) => (
  <footer className={styles.footer}>
    <div className="print-band" />
    <div className={`container ${styles.grid}`}>
      <p className={styles.name}>{(settings?.footer_brand_name || settings?.hero_title || 'RSGRILLS').trim()}</p>
      <div>
        {settings?.working_hours && <p>{settings.working_hours}</p>}
        {settings?.location_text && <p>{settings.location_text}</p>}
      </div>
      <div className={styles.links}>
        {settings?.footer_email && <a href={`mailto:${settings.footer_email}`}>{settings.footer_email}</a>}
        <a href={whatsappLink('Hi, I would like to ask about your catering.')} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
        <Link href="/credits">Photo credits</Link>
      </div>
      <p className={styles.legal}>{settings?.footer_copyright || `© ${new Date().getFullYear()} RSGrills Catering. All rights reserved.`}</p>
    </div>
  </footer>
);

export default Footer;
