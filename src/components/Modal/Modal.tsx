'use client';

import React, { useEffect, useRef } from 'react';
import styles from './Modal.module.css';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  variant?: 'center' | 'side' | 'full';
  children: React.ReactNode;
}

/** Native dialog: the browser handles focus, Escape and stacking. */
const Modal = ({ open, onClose, label, variant = 'center', children }: ModalProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`${styles.dialog} ${styles[variant]}`}
      onClose={() => { if (open) onClose(); }}
      onClick={e => { if (e.target === ref.current) onClose(); }}
    >
      <div className={styles.inner}>{children}</div>
    </dialog>
  );
};

export default Modal;
