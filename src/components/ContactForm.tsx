'use client';

import React, { useEffect, useState } from 'react';
import { InquiryTopic } from '../types/store';

const TOPICS: InquiryTopic[] = [
  'Order Support',
  'Wholesale & Restaurants',
  'Ranch Sourcing',
  'Custom Butcher Box',
];

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('Order Support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [contactServiceReady, setContactServiceReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    void fetch('/api/store-status', { cache: 'no-store' })
      .then((response) => response.json() as Promise<{ configured?: boolean }>)
      .then((result) => setContactServiceReady(result.configured === true))
      .catch(() => setContactServiceReady(false));
  }, []);

  if (!contactServiceReady) {
    return (
      <div className="space-y-4 rounded-[4px] bg-[#F7F7F7] p-6">
        <h3 className="font-display text-2xl font-bold text-[#0A0A0A]">Contact Our Team</h3>
        <p className="text-sm leading-relaxed text-[#52525B]">
          The online contact form will be available after the store database is connected. Email us directly and our fulfillment team can help.
        </p>
        <a
          href="mailto:orders@truepasturebeefs.com"
          className="inline-block rounded-full bg-[#D4381E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#B82E17]"
        >
          Email orders@truepasturebeefs.com
        </a>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formFields = new FormData(e.currentTarget);
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.includes('@') || email.trim().length < 5) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please enter at least 10 characters describing how we can help.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          topic,
          message,
          website: String(formFields.get('website') ?? ''),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || 'Unable to send message right now.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to send message right now. Please try again or email orders@truepasturebeefs.com.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D4381E]">
          Message Received
        </p>
        <h3 className="font-display text-2xl font-bold text-[#0A0A0A]">
          Thank you for reaching out.
        </h3>
        <p className="text-sm text-[#52525B] leading-relaxed">
          Your inquiry has been logged with our ranch fulfillment team. We will reply directly to your email within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-5 py-2.5 text-sm font-semibold bg-[#0A0A0A] text-white hover:bg-[#262626] rounded-full"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="hidden" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <h3 className="font-display text-2xl font-bold text-[#0A0A0A]">
        Send an Inquiry
      </h3>

      {errorMsg && (
        <div className="p-3 bg-[#FEF2F2] text-[#D4381E] text-xs font-medium rounded-[4px]">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Mercer"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            required
            maxLength={140}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
            Phone Number (Optional)
          </label>
          <input
            type="tel"
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(402) 555-0148"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
            Inquiry Topic
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as InquiryTopic)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0A0A0A] mb-1.5">
          Message
        </label>
        <textarea
          required
          rows={4}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your order question, custom cut request, or restaurant volume..."
          className="w-full px-3.5 py-2.5 text-sm border border-[#D4D4D8] rounded-[4px] bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-3 text-sm font-semibold bg-[#D4381E] text-white hover:bg-[#B82E17] rounded-full disabled:opacity-60"
      >
        {submitting ? 'Sending Message...' : 'Submit Inquiry'}
      </button>
    </form>
  );
}
