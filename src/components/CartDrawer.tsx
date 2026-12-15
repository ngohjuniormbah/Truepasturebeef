"use client";

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import { FREE_SHIPPING_THRESHOLD_CENTS, useStore } from '../context/StoreContext';
import { formatCurrency } from '../lib/format';
import { PaymentMethod } from '../types/store';

const PAYMENT_METHODS: PaymentMethod[] = ['CashApp', 'Apple Pay', 'Zelle', 'Chime'];

const US_STATES = [
  'AL', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV',
  'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD',
  'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
];

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    subtotalCents,
    shippingCents,
    totalCents,
  } = useStore();

  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'shipping' | 'confirmed'>('bag');
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderServiceReady, setOrderServiceReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('TX');
  const [zipCode, setZipCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CashApp');

  useEffect(() => {
    void fetch('/api/store-status', { cache: 'no-store' })
      .then((response) => response.json() as Promise<{ configured?: boolean }>)
      .then((result) => setOrderServiceReady(result.configured === true))
      .catch(() => setOrderServiceReady(false));
  }, []);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );

  const handleClose = () => {
    setIsCartOpen(false);
    if (checkoutStep === 'confirmed') {
      setCheckoutStep('bag');
    }
  };

  const handleSubmitOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formFields = new FormData(e.currentTarget);
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!customerEmail.includes('@') || customerEmail.trim().length < 5) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setErrorMsg('Please enter a valid phone number for cold-chain delivery alerts.');
      return;
    }
    if (shippingAddress.trim().length < 5 || city.trim().length < 2 || zipCode.trim().length < 5) {
      setErrorMsg('Please complete your U.S. shipping street address, city, and ZIP code.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          state: stateCode,
          zipCode,
          deliveryNotes,
          items: cart.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
          paymentMethod,
          website: String(formFields.get('website') ?? ''),
        }),
      });
      const result = (await response.json()) as { orderNumber?: string; error?: string };
      if (!response.ok) throw new Error(result.error || 'Could not place your order. Please try again.');
      setConfirmedOrderNumber(result.orderNumber || '');
      clearCart();
      setCheckoutStep('confirmed');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not place order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag and cold-chain checkout"
      className="fixed inset-0 z-50 bg-black/45 flex justify-end"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white text-[#0A0A0A] h-full flex flex-col border-l border-[#E5E5E5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5E5E5] flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold">
            {checkoutStep === 'bag' && 'Your Butcher Bag'}
            {checkoutStep === 'shipping' && 'U.S. Cold-Chain Checkout'}
            {checkoutStep === 'confirmed' && 'Order Confirmed'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkoutStep === 'confirmed' ? (
            <div className="py-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D4381E]">
                Order Request Received
              </p>
              <h3 className="font-display text-2xl font-bold">
                Order #{confirmedOrderNumber} Received
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Thank you for ordering from TruePastureBeefs. Our team will contact you to confirm availability, shipping, and payment for delivery to{' '}
                <span className="text-[#0A0A0A] font-medium">
                  {city}, {stateCode} {zipCode}
                </span>
                .
              </p>
              <div className="border-t border-b border-[#E5E5E5] py-4 text-sm space-y-1.5">
                <p>
                    <span className="text-[#52525B]">We’ll contact you at:</span>{' '}
                  <span className="font-medium">{customerEmail}</span>
                </p>
                <p>
                  <span className="text-[#52525B]">Payment method:</span>{' '}
                  <span className="font-medium text-[#0A0A0A]">{paymentMethod}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 px-5 text-sm font-semibold bg-[#0A0A0A] text-white hover:bg-[#262626] rounded-full"
              >
                Continue Browsing Cuts
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-display text-xl font-bold">Your bag is empty.</p>
              <p className="text-sm text-[#52525B] max-w-xs mx-auto">
                Add dry-aged steaks, coarse ground beef, or pasture boxes to begin your cold-chain order.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full"
              >
                Browse Cuts
              </button>
            </div>
          ) : checkoutStep === 'bag' ? (
            <div className="space-y-6">
              <div className="bg-[#F7F7F7] px-4 py-3 text-xs text-[#0A0A0A]">
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Add{' '}
                    <strong className="tabular-nums text-[#D4381E]">
                      {formatCurrency(remainingForFreeShipping)}
                    </strong>{' '}
                    more for free 2-day cold shipping across the USA.
                  </span>
                ) : (
                  <span className="font-semibold text-[#0A0A0A]">
                    Unlocked: Free 2-day insulated dry-ice shipping across the contiguous USA.
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#E5E5E5]">
                {cart.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 flex gap-4">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={80}
                      height={64}
                      sizes="80px"
                      className="w-20 h-16 object-cover bg-[#F7F7F7] rounded-[4px] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0A0A0A] leading-snug">
                          {product.name}
                        </p>
                        <span className="text-sm font-semibold tabular-nums shrink-0">
                          {formatCurrency(product.priceCents * quantity)}
                        </span>
                      </div>
                      <p className="text-xs text-[#52525B] mt-0.5 mb-3">
                        {product.weightLabel} &middot; {formatCurrency(product.priceCents)} each
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-[#F4F4F5] rounded-full">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            className="px-2.5 py-1 text-xs font-semibold bg-transparent text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
                          >
                            −
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            className="px-2.5 py-1 text-xs font-semibold bg-transparent text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="px-2.5 py-1 text-xs font-medium bg-transparent text-[#52525B] hover:text-[#D4381E] rounded-full"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form id="tpb-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {!orderServiceReady && (
                <div className="rounded-[4px] border border-[#F2D18C] bg-[#FFF9E8] p-3 text-xs leading-relaxed text-[#5B4511]">
                  Online order submission will be available after the store database is connected. For help in the meantime, email{' '}
                  <a className="font-semibold underline" href="mailto:orders@truepasturebeefs.com">orders@truepasturebeefs.com</a>.
                </div>
              )}
              <label className="hidden" aria-hidden="true">
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              {errorMsg && (
                <div className="p-3 bg-[#FEF2F2] text-[#D4381E] text-xs font-medium rounded-[4px]">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Jordan Callahan"
                  className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={140}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(512) 555-0194"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                  Street Address (Contiguous USA)
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="412 Ranch Oak Trail"
                  className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                />
              </div>

              <div className="grid grid-cols-6 gap-3">
                <div className="col-span-3">
                  <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Austin"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                    State
                  </label>
                  <select
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    className="w-full px-2 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                  >
                    {US_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="78704"
                    className="w-full px-3 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A0A0A] mb-2">
                  Preferred Payment Method
                </label>
                <p className="mb-2 text-xs leading-relaxed text-[#52525B]">
                  No payment is collected here. Our team will contact you to confirm your order and payment.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-4 text-xs font-semibold rounded-full ${
                          selected
                            ? 'bg-[#D4381E] text-white'
                            : 'bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7]'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A0A0A] mb-1">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Gate code or shaded porch instructions for insulated dry-ice drop-off"
                  className="w-full px-3 py-2 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
                />
              </div>
            </form>
          )}
        </div>

        {cart.length > 0 && checkoutStep !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-[#E5E5E5] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(subtotalCents)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Insulated Dry-Ice Shipping</span>
                <span className="tabular-nums">
                  {shippingCents === 0 ? 'Free' : formatCurrency(shippingCents)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0A0A0A] pt-2 border-t border-[#F0F0F0]">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totalCents)}</span>
              </div>
            </div>

            {checkoutStep === 'bag' ? (
              <button
                type="button"
                onClick={() => setCheckoutStep('shipping')}
                className="w-full py-3 px-5 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full"
              >
                Proceed to U.S. Checkout
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('bag')}
                  className="px-5 py-3 text-sm font-semibold bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] rounded-full"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="tpb-checkout-form"
                  disabled={submitting || !orderServiceReady}
                  className="flex-1 py-3 px-5 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full disabled:opacity-60"
                >
                  {submitting ? 'Submitting Order...' : 'Place Cold-Chain Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
