'use client';

import React from 'react';
import { Ticket, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { TicketPerformance as TicketData } from '@/hooks/useAnalytics';

interface TicketPerformanceProps {
  data: TicketData[];
}

const TicketPerformance: React.FC<TicketPerformanceProps> = ({ data }) => {
  const totalRevenue = data.reduce((sum, ticket) => sum + ticket.revenue, 0);
  const totalSold = data.reduce((sum, ticket) => sum + ticket.quantitySold, 0);
  const totalAvailable = data.reduce((sum, ticket) => sum + ticket.quantityAvailable, 0);
  const overallSellThrough = totalAvailable > 0 ? (totalSold / totalAvailable) * 100 : 0;

  const getPerformanceStatus = (sellThroughRate: number) => {
    if (sellThroughRate >= 80)
      return { status: 'Excellent', color: 'text-green-600', bg: 'bg-green-100' };
    if (sellThroughRate >= 60) return { status: 'Good', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (sellThroughRate >= 40)
      return { status: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { status: 'Poor', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const stats = [
    {
      name: 'Total Revenue',
      value: `$${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      name: 'Tickets Sold',
      value: `${totalSold} / ${totalAvailable}`,
      icon: Ticket,
      color: 'bg-blue-500',
    },
    {
      name: 'Overall Sell-Through',
      value: `${overallSellThrough.toFixed(1)}%`,
      icon: CheckCircle,
      color: 'bg-purple-500',
    },
    {
      name: 'Active Tiers',
      value: data.length.toString(),
      icon: AlertCircle,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-1">
          Ticket Performance Analytics
        </h3>
        <p className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70">
          Track individual ticket tier performance and sell-through rates
        </p>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-card rounded-lg p-4 border border-input">
              <div className="flex items-center">
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="w-5 h-5 text-primary dark:text-white dark:text-white " />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary dark:text-white dark:text-whitedark:text-white">
                    {stat.name}
                  </p>
                  <p className="text-xl font-semibold text-primary dark:text-white dark:text-white d">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ticket Tiers Performance */}
      <div className="bg-card rounded-lg p-6 border border-input">
        <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white  mb-4">
          Ticket Tiers Performance
        </h4>

        {data.length > 0 ? (
          <div className="space-y-4">
            {data.map(ticket => {
              const performance = getPerformanceStatus(ticket.sellThroughRate);
              return (
                <div key={ticket.ticketId} className="bg-card rounded-lg p-4 border border-input">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h5 className="font-medium text-primary dark:text-white dark:text-white ">
                        {ticket.ticketName}
                      </h5>
                      <p className="text-sm text-primary dark:text-white dark:text-white ">
                        ${ticket.price}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${performance.bg} ${performance.color}`}
                    >
                      {performance.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-primary dark:text-white dark:text-white ">Sold</p>
                      <p className="text-sm font-medium text-primary dark:text-white dark:text-white">
                        {ticket.quantitySold}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-primary dark:text-white dark:text-white ">
                        Available
                      </p>
                      <p className="text-sm font-medium text-primary dark:text-white dark:text-white ">
                        {ticket.quantityAvailable}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-primary dark:text-white dark:text-white ">
                        Revenue
                      </p>
                      <p className="text-sm font-medium text-primary dark:text-white ">
                        ${ticket.revenue.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-primary dark:text-white dark:text-white ">
                        Sell-Through
                      </p>
                      <p className="text-sm font-medium text-primary dark:text-white dark:text-white">
                        {ticket.sellThroughRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-card rounded-full h-2">
                    <div
                      className="bg-card h-2 rounded-full transition-all duration-300"
                      style={{ width: `${ticket.sellThroughRate}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-primary dark:text-white dark:text-white ">
                      {ticket.remainingTickets} remaining
                    </span>
                    <span className="text-xs text-primary dark:text-white dark:text-white ">
                      {ticket.sellThroughRate.toFixed(1)}% sold
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Ticket className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No ticket tiers available</p>
          </div>
        )}
      </div>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-4">
            Top Performing Tiers
          </h4>
          <div className="space-y-3">
            {data
              .sort((a, b) => b.sellThroughRate - a.sellThroughRate)
              .slice(0, 3)
              .map((ticket, index) => (
                <div key={ticket.ticketId} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-primary dark:text-white dark:text-white w-4">
                      {index + 1}.
                    </span>
                    <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70 ml-2">
                      {ticket.ticketName}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-primary dark:text-white dark:text-white ">
                    {ticket.sellThroughRate.toFixed(1)}%
                  </span>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white dark:text-white dark:text-white mb-4">
            Revenue Breakdown
          </h4>
          <div className="space-y-3">
            {data
              .sort((a, b) => b.revenue - a.revenue)
              .slice(0, 3)
              .map((ticket, index) => (
                <div key={ticket.ticketId} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70 w-4">
                      {index + 1}.
                    </span>
                    <span className="text-sm text-primary dark:text-white dark:text-white dark:text-white/70 ml-2">
                      {ticket.ticketName}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white/70">
                    ${ticket.revenue.toLocaleString()}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketPerformance;
