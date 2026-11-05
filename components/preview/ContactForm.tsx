'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { ButtonComponent, HeritagePillButton } from '@/components/buttons/Button0';

interface ContactFormProps {
  businessSlug: string;
  buttonLabel?: string;
  headingClass?: string;
  ButtonComponent?: ButtonComponent;
}

export function ContactForm({
  businessSlug,
  buttonLabel = 'Send Inquiry',
  headingClass = '',
  ButtonComponent = HeritagePillButton,
}: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage(null);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessSlug,
          name,
          email,
          phone,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry');
      }

      setStatus('success');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  if (status === 'success') {
    return (
      <div
        style={{ borderRadius: 'var(--radius)' }}
        className="p-8 sm:p-10 bg-(--secondary) border border-(--border) text-center space-y-4 shadow-sm"
      >
        <div className="w-14 h-14 rounded-full bg-(--primary) text-(--primary-foreground) flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className={`text-2xl font-bold text-(--text) ${headingClass}`}>Inquiry Delivered</h3>
        <p className="text-sm text-(--muted) max-w-sm mx-auto leading-relaxed">
          Thank you for reaching out. We have received your inquiry and will respond promptly.
        </p>
        <button
          onClick={() => setStatus('idle')}
          className="text-xs font-bold text-(--primary) underline hover:no-underline cursor-pointer pt-2 uppercase tracking-wider"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {status === 'error' && errorMessage && (
        <div className="flex items-center space-x-2 p-3.5 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-(--text) mb-2">
          Full Name *
        </label>
        <input
          type="text"
          required
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ borderRadius: 'var(--radius)' }}
          className="w-full h-12 px-4 py-2 bg-(--background) border border-(--border) text-(--text) text-sm focus:outline-none focus:ring-2 focus:ring-(--accent) transition-all"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-(--text) mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ borderRadius: 'var(--radius)' }}
            className="w-full h-12 px-4 py-2 bg-(--background) border border-(--border) text-(--text) text-sm focus:outline-none focus:ring-2 focus:ring-(--accent) transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-(--text) mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ borderRadius: 'var(--radius)' }}
            className="w-full h-12 px-4 py-2 bg-(--background) border border-(--border) text-(--text) text-sm focus:outline-none focus:ring-2 focus:ring-(--accent) transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-(--text) mb-2">
          Message & Details *
        </label>
        <textarea
          rows={4}
          required
          placeholder="Please describe your requirements, questions, or timeline..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ borderRadius: 'var(--radius)' }}
          className="w-full p-4 bg-(--background) border border-(--border) text-(--text) text-sm focus:outline-none focus:ring-2 focus:ring-(--accent) transition-all"
        />
      </div>

      <div className="pt-2">
        <ButtonComponent
          type="submit"
          disabled={status === 'submitting'}
          variant="primary"
          className="w-full"
          icon={
            status === 'submitting' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )
          }
        >
          {status === 'submitting' ? 'Submitting...' : buttonLabel}
        </ButtonComponent>
      </div>
    </form>
  );
}
