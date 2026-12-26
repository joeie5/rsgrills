'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X } from 'lucide-react';
import Modal from '@/components/Modal/Modal';
import Rosette from '@/components/Rosette/Rosette';
import type { SiteSettings } from '@/lib/site';
import styles from './Header.module.css';

const LINKS = [
  { href: '/', label: 'Menu' },
  { href: '/services', label: 'Services' },
  { href: '/media', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];

const Header = ({ cartCount, onCartClick, settings }: { cartCount: number; onCartClick: () => void; settings: SiteSettings | null }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const brand = settings?.hero_title?.trim() || 'RSGRILLS';

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Link href="/" className={styles.brand}>
          {settings?.logo_url
            // eslint-disable-next-line @next/next/no-img-element -- admin-supplied logo of unknown size
            ? <img src={settings.logo_url} alt="" className={styles.logo} />
            : <Rosette size={44} className={styles.mark}>{settings?.logo_text || 'R'}</Rosette>}
          <span>{brand}</span>
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <button type="button" className={styles.cart} onClick={onCartClick} aria-label={`Your order, ${cartCount} items`}>
            <ShoppingBag size={20} aria-hidden="true" />
            <span className={styles.cartLabel}>Your order</span>
            <span key={cartCount} className={styles.count}>{cartCount}</span>
          </button>
          <button type="button" className={styles.toggle} onClick={() => setIsMenuOpen(true)} aria-label="Open navigation">
            <Menu size={26} />
          </button>
        </div>
      </div>

      <Modal open={isMenuOpen} onClose={() => setIsMenuOpen(false)} label="Navigation" variant="side">
        <div className={styles.drawer}>
          <button type="button" className={styles.close} onClick={() => setIsMenuOpen(false)} aria-label="Close navigation"><X size={26} /></button>
          <nav>
            {LINKS.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setIsMenuOpen(false)} aria-current={pathname === l.href ? 'page' : undefined}>{l.label}</Link>
            ))}
          </nav>
          <div className="print-band" />
        </div>
      </Modal>
    </header>
  );
};

export default Header;
