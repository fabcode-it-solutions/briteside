'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useDoorSalePublic } from '@/hooks/useDoorSalePublic';
import DoorSaleTicketSelector from './DoorSaleTicketSelector';
import type { DoorTicketTier, TicketSelection } from '@/types/doorSale';

interface GuestCheckoutFormProps {
  token: string;
  tiers: DoorTicketTier[];
}

interface FormState {
  name: string;
  email: string;
  phone: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GuestCheckoutForm = ({ token, tiers }: GuestCheckoutFormProps) => {
  const router = useRouter();
  const { checkout, checkoutLoading, checkoutError } = useDoorSalePublic();

  const [form, setForm] = useState<FormState>({ name: '', email: '', phone: '' });
  const [selections, setSelections] = useState<TicketSelection[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const setField = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!form.name.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(form.email)) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (!form.phone.trim()) {
      setValidationError('Please enter your phone number.');
      return;
    }
    if (selections.length === 0) {
      setValidationError('Please select at least one ticket.');
      return;
    }

    // Store token in sessionStorage so the cancel page can navigate back
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('doorSaleToken', token);
    }

    const result = await checkout(token, {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      ticketSelections: selections,
    });

    if (result?.checkoutUrl) {
      router.push(result.checkoutUrl);
    }
  };

  const displayError = validationError ?? checkoutError;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Ticket selection */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Select Tickets</h3>
        <DoorSaleTicketSelector tiers={tiers} onChange={setSelections} />
      </div>

      {/* Guest info */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Your Details</h3>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1" htmlFor="gs-name">
            Full Name
          </label>
          <Input
            id="gs-name"
            type="text"
            placeholder="Jane Smith"
            value={form.name}
            onChange={setField('name')}
            required
            autoComplete="name"
          />
        </div>

        <div>
          <label
            className="block text-xs font-medium text-muted-foreground mb-1"
            htmlFor="gs-email"
          >
            Email Address
          </label>
          <Input
            id="gs-email"
            type="email"
            placeholder="jane@example.com"
            value={form.email}
            onChange={setField('email')}
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label
            className="block text-xs font-medium text-muted-foreground mb-1"
            htmlFor="gs-phone"
          >
            Phone Number
          </label>
          <Input
            id="gs-phone"
            type="tel"
            placeholder="+1 555 000 0000"
            value={form.phone}
            onChange={setField('phone')}
            required
            autoComplete="tel"
          />
        </div>
      </div>

      {displayError ? (
        <p className="text-sm text-destructive" role="alert">
          {displayError}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={checkoutLoading || selections.length === 0}
      >
        {checkoutLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Redirecting to checkout…
          </>
        ) : (
          'Proceed to Payment'
        )}
      </Button>
    </form>
  );
};

export default GuestCheckoutForm;
