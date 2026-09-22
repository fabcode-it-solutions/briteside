'use client';

import React from 'react';
import { DollarSign, TrendingUp, Package, Ticket } from 'lucide-react';
import { SalesAnalytics } from '@/hooks/useAnalytics';

interface SalesRevenueProps {
  data: SalesAnalytics;
}

const SalesRevenue: React.FC<SalesRevenueProps> = ({ data }) => {
  const stats = [
    {
      name: 'Total Revenue',
      value: `$${data.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      name: 'Ticket Revenue',
      value: `$${data.ticketRevenue.toLocaleString()}`,
      icon: Ticket,
      color: 'bg-blue-500',
    },
    {
      name: 'Merchandise Revenue',
      value: `$${data.merchandiseRevenue.toLocaleString()}`,
      icon: Package,
      color: 'bg-purple-500',
    },
    {
      name: 'Items Sold',
      value: `${data.ticketsSold + data.merchandiseSold}`,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-1">
          Sales & Revenue Analytics
        </h3>
        <p className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
          Track your event&apos;s financial performance and sales trends
        </p>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-card rounded-lg p-4 border border-input">
              <div className="flex items-center">
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="w-5 h-5 text-primary dark:text-white dark:text-white dark:text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white">
                    {stat.name}
                  </p>
                  <p className="text-xl font-semibold text-primary dark:text-white dark:text-white dark:text-white/70">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-card rounded-lg p-6 border border-input">
        <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-4">
          Sales Trend (Last 30 Days)
        </h4>

        {data.salesTrend.length > 0 ? (
          <div className="space-y-3">
            {data.salesTrend.map((item, index) => (
              <div key={index} className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">
                  {new Date(item.date).toLocaleDateString()}
                </span>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-900">
                    ${item.revenue.toLocaleString()}
                  </span>
                  <span className="text-sm text-gray-600">{item.tickets} tickets</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <TrendingUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No sales data available yet</p>
          </div>
        )}
      </div>

      {/* Revenue Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-4">
            Revenue Breakdown
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
                Tickets
              </span>
              <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                ${data.ticketRevenue.toLocaleString()}(
                {data.totalRevenue > 0
                  ? Math.round((data.ticketRevenue / data.totalRevenue) * 100)
                  : 0}
                %)
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
                Merchandise
              </span>
              <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                ${data.merchandiseRevenue.toLocaleString()}(
                {data.totalRevenue > 0
                  ? Math.round((data.merchandiseRevenue / data.totalRevenue) * 100)
                  : 0}
                %)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-4">
            Sales Summary
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
                Tickets Sold
              </span>
              <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                {data.ticketsSold.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
                Merchandise Items
              </span>
              <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                {data.merchandiseSold.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
                Average Order Value
              </span>
              <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                ${data.ticketsSold > 0 ? (data.totalRevenue / data.ticketsSold).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesRevenue;
