import type { Metadata } from 'next';
import SiteLayout from '@/components/SiteLayout/SiteLayout';
import { DISH_PHOTOS } from '@/lib/dish-images';
import styles from '@/app/pages.module.css';

export const metadata: Metadata = { title: 'Photo credits' };

export default function CreditsPage() {
  return (
    <SiteLayout>
      <header className={`container ${styles.head}`}>
        <h1 className="page-title">Photo credits</h1>
        <p className="lede">Some dishes are shown with photos from these photographers. Images were cropped and resized. What arrives may look a little different.</p>
      </header>
      <ul className={`container ${styles.credits}`}>
        {Object.values(DISH_PHOTOS).flatMap(p => (p.credit ? [p.credit] : [])).map(c => (
          <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a> by {c.author}, {c.license}</li>
        ))}
      </ul>
    </SiteLayout>
  );
}
