'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { DollarSign } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface CostCardProps {
  isPaid: boolean;
  subscriptionPrice: string;
  disabled: boolean;
  onIsPaidChange: (value: boolean) => void;
  onPriceChange: (value: string) => void;
  mode?: 'free' | 'paid' | 'both';
}

export function CostCard({
  isPaid,
  subscriptionPrice,
  disabled,
  onIsPaidChange,
  onPriceChange,
  mode,
}: CostCardProps) {
  const pathname = usePathname();

  // Resolve which options to show
  const showFree =
    mode === 'free' || mode === 'both' || (!mode && pathname === '/create-group/free');
  const showPaid =
    mode === 'paid' || mode === 'both' || (!mode && pathname === '/create-group/paid');

  // If neither resolved (e.g. unknown page), show both as fallback
  const displayFree = showFree || (!showFree && !showPaid);
  const displayPaid = showPaid || (!showFree && !showPaid);

  useEffect(() => {
    if (!disabled) {
      if (pathname === '/create-group/paid') {
        onIsPaidChange(true);
      }

      if (pathname === '/create-group/free') {
        onIsPaidChange(false);
      }
    }
  }, [pathname]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="leading-none tracking-tight">Cost</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 ">
        <div className="space-y-4">
          <label className="text-sm font-medium ">
            Membership Cost <span className="text-destructive ">*</span>
          </label>
        </div>
        <div className="space-y-3">
          {/* Free option */}
          {displayFree && (
            <div
              className={`flex items-center gap-3 p-4 mt-3 border rounded-lg transition-all ${
                !isPaid
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/20 hover:border-primary/50'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              onClick={() => !disabled && onIsPaidChange(false)}
            >
              <div
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  !isPaid ? 'border-primary' : 'border-muted-foreground/50'
                }`}
              >
                {!isPaid && <div className="w-2 h-2 rounded-full bg-primary" />}
              </div>
              <div>
                <p className="font-medium">Free</p>
                <p className="text-sm text-muted-foreground">No membership fee required</p>
              </div>
            </div>
          )}

          {/* Paid option */}
          {displayPaid && (
            <label
              className={`block p-4 border rounded-lg transition-all ${
                isPaid
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/20 hover:border-primary/50'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <input
                type="radio"
                name="pricing-type"
                checked={isPaid}
                onChange={() => onIsPaidChange(true)}
                disabled={disabled}
                className="sr-only"
              />

              <div className="flex items-center gap-3">
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    isPaid ? 'border-primary' : 'border-muted-foreground/50'
                  }`}
                >
                  {isPaid && <div className="w-2 h-2 rounded-full bg-primary" />}
                </div>
                <div>
                  <p className="font-medium">Monthly Subscription Fee</p>
                  <p className="text-sm text-muted-foreground">Members pay a monthly fee to join</p>
                </div>
              </div>

              {/* Price input */}
              {isPaid && (
                <div className="mt-4 pt-4 border-t">
                  <label className="text-sm font-medium">Monthly Fee Amount</label>
                  <div className="relative mt-2">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={subscriptionPrice}
                      onChange={e => onPriceChange(e.target.value)}
                      className="pl-10"
                      step="0.01"
                      min="0.01"
                      disabled={disabled}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Set the monthly subscription fee for your group members.
                  </p>
                </div>
              )}
            </label>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
