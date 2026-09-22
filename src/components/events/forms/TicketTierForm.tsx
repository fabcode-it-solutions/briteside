/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Plus, CalendarIcon, Clock, Trash2, Edit, Info } from 'lucide-react';
import { CreateTicketTierSchema, TicketTier } from '@/types/event';
import { Calendar } from '@/components/ui/Calendar';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';

interface TicketTierInlineFormProps {
  tickets: TicketTier[];
  onTicketsChange: (tickets: TicketTier[]) => void;
  remainingCapacity?: number;
  maxAttendees?: number;
}

interface EditingTier extends TicketTier {
  id: string;
  salesStartDate?: Date;
  salesStartTime?: string;
  salesEndDate?: Date;
  salesEndTime?: string;
  groupDealSize?: number | null;
}

const TicketTierInlineForm: React.FC<TicketTierInlineFormProps> = ({
  tickets,
  onTicketsChange,
  remainingCapacity,
  maxAttendees,
}) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTiers, setEditingTiers] = useState<EditingTier[]>([]);
  const [editingExistingIndex, setEditingExistingIndex] = useState<number | null>(null);

  const getDefaultTiers = (): EditingTier[] => {
    const now = new Date();
    const salesStart = new Date(now);
    salesStart.setHours(9, 0, 0, 0);

    const salesEnd = new Date(now);
    salesEnd.setMonth(salesEnd.getMonth() + 3);
    salesEnd.setHours(17, 0, 0, 0);

    return [
      {
        id: `${Date.now()}-1`,
        name: 'Early Bird',
        description: 'Limited time discount for early supporters',
        price: 25.0,
        quantityAvailable: 100,
        salesStart: '',
        salesEnd: '',
        salesStartDate: salesStart,
        salesStartTime: '09:00',
        salesEndDate: salesEnd,
        salesEndTime: '17:00',
        minTicketsPerOrder: 1,
        maxTicketsPerOrder: 10,
      },
      {
        id: `${Date.now()}-2`,
        name: 'General Admission',
        description: 'Standard entry to the event',
        price: 35.0,
        quantityAvailable: 300,
        salesStart: '',
        salesEnd: '',
        salesStartDate: salesStart,
        salesStartTime: '09:00',
        salesEndDate: salesEnd,
        salesEndTime: '17:00',
        minTicketsPerOrder: 1,
        maxTicketsPerOrder: 10,
      },
      {
        id: `${Date.now()}-3`,
        name: 'VIP',
        description: 'Premium experience with exclusive perks and priority seating',
        price: 75.0,
        quantityAvailable: 50,
        salesStart: '',
        salesEnd: '',
        salesStartDate: salesStart,
        salesStartTime: '09:00',
        salesEndDate: salesEnd,
        salesEndTime: '05:00',
        minTicketsPerOrder: 1,
        maxTicketsPerOrder: 5,
      },
    ];
  };

  const addDefaultTiers = () => {
    setEditingTiers(getDefaultTiers());
    setIsFormVisible(true);
    setEditingExistingIndex(null);
  };

  const handleAddCustomTier = () => {
    const now = new Date();
    const salesStart = new Date(now);
    salesStart.setHours(9, 0, 0, 0);

    const salesEnd = new Date(now);
    salesEnd.setMonth(salesEnd.getMonth() + 1);
    salesEnd.setHours(17, 0, 0, 0);

    setEditingTiers([
      {
        id: Date.now().toString(),
        name: '',
        description: '',
        price: 0,
        quantityAvailable: 1,
        salesStart: '',
        salesEnd: '',
        salesStartDate: salesStart,
        salesStartTime: '09:00',
        salesEndDate: salesEnd,
        salesEndTime: '17:00',
        minTicketsPerOrder: 1,
        groupDealSize: null,
      },
    ]);
    setIsFormVisible(true);
    setEditingExistingIndex(null);
  };

  const handleEditExistingTier = (index: number) => {
    const ticket = tickets[index];

    // Parse existing dates
    const salesStartDate = ticket.salesStart ? new Date(ticket.salesStart) : new Date();
    const salesEndDate = ticket.salesEnd ? new Date(ticket.salesEnd) : new Date();

    // Extract time from ISO string
    const salesStartTime = ticket.salesStart
      ? format(new Date(ticket.salesStart), 'HH:mm')
      : '09:00';
    const salesEndTime = ticket.salesEnd ? format(new Date(ticket.salesEnd), 'HH:mm') : '17:00';

    setEditingTiers([
      {
        ...(ticket as any),
        id: (ticket as any).id || `${index}-${Date.now()}`,
        salesStartDate,
        salesStartTime,
        salesEndDate,
        salesEndTime,
      },
    ]);
    setEditingExistingIndex(index);
    setIsFormVisible(true);
  };

  const handleRemoveEditingTier = (id: string) => {
    setEditingTiers(prev => {
      const updated = prev.filter(t => t.id !== id);
      if (updated.length === 0) {
        setIsFormVisible(false);
        setEditingExistingIndex(null);
      }
      return updated;
    });
  };

  const handleSaveAllTiers = () => {
    setIsSubmitting(true);

    const finalTiers = editingTiers.map(tier => {
      const salesStartDateTime =
        tier.salesStartDate && tier.salesStartTime
          ? `${format(tier.salesStartDate, 'yyyy-MM-dd')}T${tier.salesStartTime}`
          : '';

      const salesEndDateTime =
        tier.salesEndDate && tier.salesEndTime
          ? `${format(tier.salesEndDate, 'yyyy-MM-dd')}T${tier.salesEndTime}`
          : '';

      return {
        id: tier.id,
        name: tier.name,
        description: tier.description,
        price: tier.price,
        quantityAvailable: tier.quantityAvailable,
        salesStart: salesStartDateTime,
        salesEnd: salesEndDateTime,
        minTicketsPerOrder: tier.minTicketsPerOrder,
        maxTicketsPerOrder: tier.maxTicketsPerOrder,
        groupDealSize: tier.groupDealSize || null,
      };
    });

    if (editingExistingIndex !== null) {
      // Update existing tier
      const updatedTickets = [...tickets];
      updatedTickets[editingExistingIndex] = finalTiers[0];
      onTicketsChange(updatedTickets);
    } else {
      // Add new tiers
      onTicketsChange([...tickets, ...finalTiers]);
    }

    setEditingTiers([]);
    setIsFormVisible(false);
    setEditingExistingIndex(null);
    setIsSubmitting(false);
  };

  const handleCancelAll = () => {
    setEditingTiers([]);
    setIsFormVisible(false);
    setEditingExistingIndex(null);
    setFormError(null);
  };

  const updateTierField = (id: string, field: keyof EditingTier, value: any) => {
    setEditingTiers(prev =>
      prev.map(tier => (tier.id === id ? { ...tier, [field]: value } : tier))
    );
  };

  const handleRemoveTicket = (index: number) => {
    onTicketsChange(tickets.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (typeof remainingCapacity === 'number' && remainingCapacity > 0 && formError) {
      setFormError(null);
    }
  }, [remainingCapacity, formError]);

  return (
    <div className="space-y-4">
      <div className="flex sm:flex-row flex-col justify-between items-center">
        <div>
          <h4 className="text-[18px] font-medium text-primary dark:text-white">Admission Tiers</h4>
          {(typeof maxAttendees === 'number' || typeof remainingCapacity === 'number') && (
            <div className="text-xs text-gray-500 mt-1">
              {typeof maxAttendees === 'number' && <span>Event max: {maxAttendees}</span>}
              {typeof remainingCapacity === 'number' && (
                <span className="ml-2">• Remaining: {remainingCapacity}</span>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Add ticket tier"
          onClick={handleAddCustomTier}
          disabled={isFormVisible}
          className="mt-3 sm:mt-0 inline-flex items-center px-3 py-2 text-sm bg-accent gap-2  text-primary dark:text-white dark:text-white rounded-lg hover:bg-accent border border-input focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
          Add Tier
        </button>
      </div>

      {/* Error message */}
      {formError && !isFormVisible && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{formError}</p>
        </div>
      )}

      {tickets.length === 0 && !isFormVisible && (
        <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <p className="text-muted-foreground mb-2">No admission tiers created yet</p>
          <p className="text-sm text-muted-foreground mb-4">
            Get started with pre-made tiers or create your own
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center px-4 sm:px-0">
            <Button type="button" onClick={addDefaultTiers} variant="outline" size="sm">
              Use Default Tiers
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleAddCustomTier}
              disabled={isFormVisible}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Custom Tier
            </Button>
          </div>
        </div>
      )}

      {/* Existing Tickets List */}
      {tickets.map((ticket, index) => (
        <div
          key={(ticket as TicketTier & { id?: string }).id || index}
          className="p-4 border border-input rounded-lg bg-background"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h5 className="font-medium text-primary dark:text-white">{ticket.name}</h5>
              <p className="text-sm text-gray-400">
                ${ticket.price.toFixed(2)} • {ticket.quantityAvailable} available
                {(ticket as EditingTier).groupDealSize && (
                  <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                    Group of {(ticket as EditingTier).groupDealSize}
                  </span>
                )}
              </p>
              {ticket.description && (
                <p className="text-xs text-muted-foreground mt-1">{ticket.description}</p>
              )}
              <div className="text-xs text-gray-500 mt-2">
                <div>
                  Sales:{' '}
                  {ticket.salesStart ? format(new Date(ticket.salesStart), 'PPp') : 'Not set'}
                </div>
                <div>
                  Ends: {ticket.salesEnd ? format(new Date(ticket.salesEnd), 'PPp') : 'Not set'}
                </div>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                type="button"
                aria-label={`Edit ticket tier ${ticket.name || index + 1}`}
                onClick={() => handleEditExistingTier(index)}
                disabled={isFormVisible}
                className="text-accent-foreground hover:text-accent-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={`Remove ticket tier ${ticket.name || index + 1}`}
                onClick={() => handleRemoveTicket(index)}
                disabled={isFormVisible}
                className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Multiple Tier Forms */}
      {isFormVisible &&
        editingTiers.map((tier, tierIndex) => (
          <div key={tier.id} className="p-6 border-2 border-input rounded-lg bg-background">
            <div className="flex justify-between items-center mb-4">
              <h5 className="text-base font-semibold text-primary dark:text-white">
                {editingExistingIndex !== null ? `Edit: ${tier.name}` : tier.name || `New Tier`}
              </h5>
              <button
                onClick={() => handleRemoveEditingTier(tier.id)}
                disabled={isSubmitting}
                aria-label="Remove this tier"
                className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <fieldset disabled={isSubmitting} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Tier Name *
                    </label>
                    <input
                      value={tier.name}
                      onChange={e => updateTierField(tier.id, 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Early Bird, VIP, General Admission"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Price *
                    </label>
                    <input
                      value={tier.price}
                      onChange={e =>
                        updateTierField(tier.id, 'price', parseFloat(e.target.value) || 0)
                      }
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Quantity Available *
                    </label>
                    <input
                      value={tier.quantityAvailable}
                      onChange={e =>
                        updateTierField(tier.id, 'quantityAvailable', parseInt(e.target.value) || 1)
                      }
                      type="number"
                      min="1"
                      max={remainingCapacity || undefined}
                      placeholder={remainingCapacity ? `Max ${remainingCapacity}` : '1'}
                      className="w-full px-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {remainingCapacity !== undefined && (
                      <p className="text-xs text-gray-500 mt-1">
                        Remaining capacity: {remainingCapacity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Max per Order
                    </label>
                    <input
                      value={tier.maxTicketsPerOrder || ''}
                      onChange={e =>
                        updateTierField(
                          tier.id,
                          'maxTicketsPerOrder',
                          parseInt(e.target.value) || undefined
                        )
                      }
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="No limit"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <label className="block text-sm font-medium text-primary dark:text-white">
                        Group Deal Size
                      </label>
                      <div className="group relative">
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 rounded-lg bg-gray-900 text-white text-xs p-2.5 opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                          Buyers must purchase tickets in groups of this size. The price shown is
                          per group, not per individual ticket. Leave empty for standard individual
                          ticket sales.
                        </div>
                      </div>
                    </div>
                    <input
                      value={tier.groupDealSize || ''}
                      onChange={e =>
                        updateTierField(tier.id, 'groupDealSize', parseInt(e.target.value) || null)
                      }
                      type="number"
                      min="2"
                      className="w-full px-3 py-2 border border-input bg-background text-primary dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g. 4 (optional)"
                    />
                    {tier.groupDealSize && tier.groupDealSize >= 2 && (
                      <p className="text-xs text-blue-600 mt-1">
                        Buyers must purchase in groups of {tier.groupDealSize} • Price $
                        {tier.price.toFixed(2)} / group
                      </p>
                    )}
                  </div>

                  {/* Sales Start Date & Time */}
                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Sales Start *
                    </label>
                    <div className="flex gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(
                              'flex-1 justify-start text-left font-normal',
                              !tier.salesStartDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {tier.salesStartDate ? format(tier.salesStartDate, 'PPP') : 'Pick date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={tier.salesStartDate}
                            onSelect={date => updateTierField(tier.id, 'salesStartDate', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <div className="relative w-32">
                        <input
                          type="time"
                          value={tier.salesStartTime || '09:00'}
                          onChange={e => updateTierField(tier.id, 'salesStartTime', e.target.value)}
                          className="w-full pl-9 pr-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sales End Date & Time */}
                  <div>
                    <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                      Sales End *
                    </label>
                    <div className="flex gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(
                              'flex-1 justify-start text-left font-normal',
                              !tier.salesEndDate && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {tier.salesEndDate ? format(tier.salesEndDate, 'PPP') : 'Pick date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={tier.salesEndDate}
                            onSelect={date => updateTierField(tier.id, 'salesEndDate', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <div className="relative w-32">
                        <input
                          type="time"
                          value={tier.salesEndTime || '17:00'}
                          onChange={e => updateTierField(tier.id, 'salesEndTime', e.target.value)}
                          className="w-full pl-9 pr-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium  text-primary dark:text-white dark:text-white mb-1">
                    Description
                  </label>
                  <textarea
                    value={tier.description}
                    onChange={e => updateTierField(tier.id, 'description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-input bg-background  text-primary dark:text-white dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Optional description (e.g., 'Includes early entry and a welcome drink')"
                  />
                </div>
              </fieldset>
            </div>
          </div>
        ))}

      {isFormVisible && editingTiers.length > 0 && (
        <div className="flex justify-end space-x-3 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCancelAll}
            className="px-4 py-2 border border-input rounded-lg  text-primary dark:text-white dark:text-white hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSaveAllTiers}
            disabled={isSubmitting}
            className="px-4 py-2 bg-green-500  text-primary dark:text-white dark:text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px]"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 mr-2 text-primary dark:text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Saving...
              </>
            ) : editingExistingIndex !== null ? (
              'Update Tier'
            ) : (
              `Add ${editingTiers.length} Tier${editingTiers.length > 1 ? 's' : ''}`
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketTierInlineForm;
