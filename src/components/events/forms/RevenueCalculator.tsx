'use client';

import React, { useState } from 'react';

interface RevenueCalculatorProps {
  feePercentage: number;
  disabled?: boolean;
}

const RevenueCalculator: React.FC<RevenueCalculatorProps> = ({
  feePercentage,
  disabled = false,
}) => {
  const [totalTicketSales, setTotalTicketSales] = useState(22000);

  const platformFee = (totalTicketSales * feePercentage) / 100;
  const yourShare = platformFee * 0.5;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <p className="text-sm text-muted-foreground mb-4">
        This fee will be added to the ticket price and helps cover event operations and platform
        costs. 50% of this revenue will be deposited to your account within 14 days of your event to
        reimburse you for some of your event costs. Event organizers who choose to charge a
        percentage enjoy preferred event listings and visibility on the Briteside platform.
      </p>
      <div className="mt-3 p-3 border rounded-lg">
        <p className="text-sm font-medium  text-primary dark:text-white dark:text-white mb-3">
          Revenue Sharing Example
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 text-primary dark:text-white">Total Ticket Sales</th>
                <th className="text-left py-2 text-primary dark:text-white">
                  Platform Fee ({feePercentage}%)
                </th>
                <th className="text-left py-2 text-primary dark:text-white">Your Share (50%)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-2 text-primary dark:text-white">
                  <input
                    type="number"
                    value={totalTicketSales}
                    onChange={e => setTotalTicketSales(Number(e.target.value) || 0)}
                    className={`w-24 h-8 text-sm border border-white rounded px-2 ml-1 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    min="0"
                    step="1000"
                    disabled={disabled}
                  />
                </td>
                <td className="py-2 text-primary dark:text-white">{formatCurrency(platformFee)}</td>
                <td className="py-2 font-medium text-primary dark:text-white">
                  {formatCurrency(yourShare)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default RevenueCalculator;
