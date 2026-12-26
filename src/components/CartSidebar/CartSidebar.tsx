'use client';

import React, { useState } from 'react';
import { X, Truck, Store, ArrowLeft, Minus, Plus } from 'lucide-react';
import Modal from '@/components/Modal/Modal';
import Rosette from '@/components/Rosette/Rosette';
import { supabase } from '@/lib/supabase';
import { money, whatsappLink, type CartItem, type PickupLocation, type Zone } from '@/lib/site';
import styles from './CartSidebar.module.css';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onClearCart: () => void;
  deliveryZones: Zone[];
  pickupLocations: PickupLocation[];
  isStoreOpen: boolean;
}

type Step = 'cart' | 'method' | 'place' | 'details' | 'done';
const BACK: Partial<Record<Step, Step>> = { method: 'cart', place: 'method', details: 'place' };

const CartSidebar = ({ isOpen, onClose, items, onUpdateQuantity, onClearCart, deliveryZones, pickupLocations, isStoreOpen }: CartSidebarProps) => {
  const [step, setStep] = useState<Step>('cart');
  const [method, setMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [zone, setZone] = useState<Zone | null>(null);
  const [pickup, setPickup] = useState<PickupLocation | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [payment, setPayment] = useState<'full' | '40_percent'>('full');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; percentage: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<{ url: string; ref: string | null } | null>(null);

  const place = method === 'delivery' ? zone : pickup;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = coupon ? (subtotal * coupon.percentage) / 100 : 0;
  const fee = place?.price ?? 0;
  const total = subtotal - discount + fee;
  // Coupons can't be combined with the 40% downpayment.
  const isDownpayment = payment === '40_percent' && !coupon;
  const dueNow = isDownpayment ? total * 0.4 : total;

  const close = () => {
    onClose();
    if (step === 'done') {
      setStep('cart');
      setPlaced(null);
      setCoupon(null);
      setCouponInput('');
    }
  };

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setBusy(true);
    setCouponError('');
    const { data } = await supabase.from('coupons').select('*').eq('code', couponInput.trim().toUpperCase()).eq('is_active', true).single();
    setBusy(false);
    if (!data) return setCouponError("We don't recognise that code. Check the spelling and try again.");
    const now = Date.now();
    const DAY = 86_400_000;
    // valid_until is stored as the start of its last day; the coupon runs through that day.
    if (now < Date.parse(data.valid_from) || (data.valid_until && now >= Date.parse(data.valid_until) + DAY)) {
      return setCouponError("That code isn't valid today.");
    }
    setCoupon({ code: data.code, percentage: data.percentage_off });
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !place || !items.length || !isStoreOpen || busy) return;
    setBusy(true);
    // Opened during the click so browsers don't block it; pointed at WhatsApp once the order is saved.
    const tab = window.open('', '_blank');

    let ref: string | null = null;
    try {
      const { data, error } = await supabase.from('orders').insert([{
        customer_name: customerName.trim(),
        total_price: total,
        status: 'pending',
        delivery_zone_id: method === 'delivery' ? zone?.id : null,
        pickup_location_id: method === 'pickup' ? pickup?.id : null,
        items,
        subtotal,
        delivery_fee: fee,
        is_downpayment: isDownpayment,
        amount_due_now: dueNow,
        applied_coupon: coupon?.code || null,
      }]).select().single();
      if (error) console.error('Order was not saved to the dashboard:', error);
      else ref = data.id.slice(0, 8);
    } catch (err) {
      console.error('Order was not saved to the dashboard:', err);
    }

    const lines = items.map(i => {
      const choices = Object.entries(i.comboSelections ?? {}).filter(([, s]) => s.length)
        .map(([group, s]) => `\n  - ${group}: ${s.map(o => o.name).join(', ')}`).join('');
      return `• ${i.name.trim()} (x${i.quantity})${choices} - ${money(i.price * i.quantity)}`;
    });
    const message = [
      `*New Order from ${customerName.trim()}*`,
      '--------------------------',
      '*Items:*',
      ...lines,
      '',
      `*Subtotal:* ${money(subtotal)}`,
      ...(coupon ? [`*Discount (${coupon.percentage}%):* -${money(discount)}`] : []),
      `*${method === 'delivery' ? 'Delivery' : 'Pickup'}:* ${place.name} (${money(fee)})`,
      '--------------------------',
      `*Total:* ${money(total)}`,
      `*Payment:* ${isDownpayment ? '40% Downpayment' : 'Full Payment'}`,
      `*Amount Due Now:* ${money(dueNow)}`,
      '',
      `*Order Ref:* ${ref ? `#${ref}` : 'NEW'}`,
    ].join('\n');

    const url = whatsappLink(message);
    if (tab) {
      tab.opener = null;
      tab.location.href = url;
    }
    setPlaced({ url, ref });
    setStep('done');
    setBusy(false);
    onClearCart();
  };

  const title = { cart: 'Your order', method: 'Delivery or pickup?', place: method === 'delivery' ? 'Where to?' : 'Pick up from', details: 'Nearly there', done: 'One last step' }[step];
  const back = BACK[step];
  const showEmpty = items.length === 0 && step !== 'done';

  return (
    <Modal open={isOpen} onClose={close} label="Your order" variant="side">
      <div className={styles.sidebar}>
        <header className={styles.header}>
          {back && !showEmpty && <button type="button" className={styles.icon} onClick={() => setStep(back)} aria-label="Back"><ArrowLeft size={22} /></button>}
          <h2>{showEmpty ? 'Your order' : title}</h2>
          <button type="button" className={styles.icon} onClick={close} aria-label="Close"><X size={24} /></button>
        </header>

        {showEmpty ? (
          <div className={styles.empty}>
            <Rosette size={120} />
            <p>Nothing here yet. Add a dish and it will show up here.</p>
            <button type="button" className="pill gold" onClick={close}>Browse the menu</button>
          </div>
        ) : (
          <>
            {step === 'cart' && (
              <>
                <ul className={styles.content}>
                  {items.map(item => {
                    const key = item.cartItemId || item.id;
                    return (
                      <li key={key} className={styles.item}>
                        <div>
                          <h3>{item.name}</h3>
                          {Object.entries(item.comboSelections ?? {}).filter(([, s]) => s.length).map(([group, s]) => (
                            <p key={group}>{group}: {s.map(o => o.name + (o.price > 0 ? ` (+${money(o.price)})` : '')).join(', ')}</p>
                          ))}
                          {item.size && <p>{item.size}</p>}
                        </div>
                        <strong>{money(item.price * item.quantity)}</strong>
                        <div className={styles.stepper}>
                          <button type="button" onClick={() => onUpdateQuantity(key, -1)} aria-label={`One less ${item.name}`}><Minus size={16} /></button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => onUpdateQuantity(key, 1)} aria-label={`One more ${item.name}`}><Plus size={16} /></button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <footer className={styles.footer}>
                  <div className={styles.row}><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                  <button type="button" className="pill gold" disabled={!isStoreOpen} onClick={() => setStep('method')}>
                    {isStoreOpen ? 'Continue' : 'Not taking orders right now'}
                  </button>
                </footer>
              </>
            )}

            {step === 'method' && (
              <div className={styles.content}>
                <button type="button" className={styles.choice} onClick={() => { setMethod('delivery'); setStep('place'); }}>
                  <Truck size={26} aria-hidden="true" /><span><strong>Delivery</strong>We bring it to your door</span>
                </button>
                <button type="button" className={styles.choice} onClick={() => { setMethod('pickup'); setStep('place'); }}>
                  <Store size={26} aria-hidden="true" /><span><strong>Pickup</strong>Collect it from one of our points</span>
                </button>
              </div>
            )}

            {step === 'place' && (
              <div className={styles.content}>
                {method === 'delivery'
                  ? deliveryZones.map(z => (
                    <button type="button" key={z.id} className={styles.choice} aria-pressed={zone?.id === z.id} onClick={() => { setZone(z); setStep('details'); }}>
                      <span><strong>{z.name}</strong></span><b>{money(z.price)}</b>
                    </button>
                  ))
                  : pickupLocations.map(l => (
                    <button type="button" key={l.id} className={styles.choice} aria-pressed={pickup?.id === l.id} onClick={() => { setPickup(l); setStep('details'); }}>
                      <span><strong>{l.name}</strong>{l.address}<br />{l.opening_hours}</span><b>{money(l.price ?? 0)}</b>
                    </button>
                  ))}
              </div>
            )}

            {step === 'details' && place && (
              <form className={styles.form} onSubmit={placeOrder}>
                <div className={styles.content}>
                  <label className={styles.field}>Your full name
                    <input required autoComplete="name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                  </label>

                  <fieldset className={styles.pay}>
                    <legend>How much now?</legend>
                    <label><input type="radio" name="payment" checked={!isDownpayment} onChange={() => setPayment('full')} /><span>Full payment</span></label>
                    <label><input type="radio" name="payment" checked={isDownpayment} disabled={!!coupon} onChange={() => setPayment('40_percent')} /><span>40% downpayment</span></label>
                  </fieldset>
                  {coupon && <p className={styles.hint}>Downpayment isn&apos;t available with a coupon.</p>}

                  <div>
                    <label className={styles.field} htmlFor="coupon">Coupon code</label>
                    <div className={styles.coupon}>
                      <input id="coupon" value={couponInput} disabled={!!coupon} onChange={e => { setCouponInput(e.target.value); setCouponError(''); }}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }} />
                      {coupon
                        ? <button type="button" onClick={() => { setCoupon(null); setCouponInput(''); }}>Remove</button>
                        : <button type="button" onClick={applyCoupon} disabled={busy || !couponInput.trim()}>Apply</button>}
                    </div>
                    <p role="status" className={couponError ? styles.error : styles.success}>
                      {couponError || (coupon ? `${coupon.code} applied: ${coupon.percentage}% off` : '')}
                    </p>
                  </div>

                  <div className={styles.summary}>
                    <div className={styles.row}><span>Subtotal</span><span>{money(subtotal)}</span></div>
                    {coupon && <div className={styles.row}><span>Discount</span><span>−{money(discount)}</span></div>}
                    <div className={styles.row}><span>{method === 'delivery' ? 'Delivery' : 'Pickup'}, {place.name}</span><span>{money(fee)}</span></div>
                    <div className={`${styles.row} ${styles.total}`}><span>Total</span><span>{money(total)}</span></div>
                    {isDownpayment && <div className={styles.row}><span>Due now (40%)</span><strong>{money(dueNow)}</strong></div>}
                  </div>
                </div>
                <footer className={styles.footer}>
                  <button type="submit" className="pill gold" disabled={busy || !customerName.trim() || !isStoreOpen}>
                    {busy ? 'One moment…' : `Place order, ${money(dueNow)}`}
                  </button>
                  <p className={styles.hint}>Your order opens in WhatsApp, where we confirm it and arrange payment.</p>
                </footer>
              </form>
            )}

            {step === 'done' && placed && (
              <div className={styles.empty} role="status">
                <Rosette size={120} />
                <p><strong>Send your order in WhatsApp to confirm it.</strong></p>
                <p>{placed.ref ? `Your reference is #${placed.ref}.` : 'Your order details are in the message.'} If WhatsApp didn&apos;t open, use the button below.</p>
                <a className="pill gold" href={placed.url} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

export default CartSidebar;
