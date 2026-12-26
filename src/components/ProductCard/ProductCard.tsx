import React from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import Rosette from '@/components/Rosette/Rosette';
import { dishImage } from '@/lib/dish-images';
import { heat, HEAT_LABEL, money, type Product } from '@/lib/site';
import styles from './ProductCard.module.css';

const ProductCard = ({ product, onOpen, onAdd }: { product: Product; onOpen: () => void; onAdd?: () => void }) => {
  const src = dishImage(product);
  const level = heat(product.notes);
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        {src ? <Image src={src} alt="" fill sizes="(max-width: 560px) 200px, (max-width: 1100px) 45vw, 420px" /> : <Rosette size="60%" />}
      </div>
      <div className={styles.body}>
        <h3><button type="button" className={styles.open} onClick={onOpen}>{product.name}</button></h3>
        {product.tagline && <p className={styles.tagline}>{product.tagline}</p>}
        <p className={styles.meta}>
          <strong>{money(product.price)}</strong>
          <span>{product.size}</span>
          {level !== null && level > 0 && <span className={styles.heat} data-level={level}>{HEAT_LABEL[level]}</span>}
        </p>
      </div>
      {onAdd && (
        <button type="button" className={styles.add} onClick={onAdd} aria-label={`Add ${product.name.trim()} to your order`}><Plus size={22} /></button>
      )}
    </article>
  );
};

export default ProductCard;
