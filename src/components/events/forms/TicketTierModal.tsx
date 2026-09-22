/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { CreateTicketTierSchema, TicketTier } from '@/types/event';

interface TicketTierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ticket: TicketTier) => void;
  remainingCapacity?: number;
  maxAttendees?: number;
}

const TicketTierModal = ({
  isOpen,
  onClose,
  onSave,
  remainingCapacity,
  maxAttendees,
}: TicketTierModalProps) => {
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TicketTier>({
    // @ts-expect-error: Schema default values cause type mismatch
    resolver: zodResolver(CreateTicketTierSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      quantityAvailable: 1,
      minTicketsPerOrder: 1,
      salesStart: '',
      salesEnd: '',
    },
  });

  const handleSave = (data: any) => {
    // Prevent double submit
    if (isSubmitting) return;

    // Clamp quantity to remaining capacity if provided
    const clamped = { ...data } as TicketTier;

    if (typeof remainingCapacity === 'number') {
      if (remainingCapacity <= 0) {
        setModalError('Event capacity reached. Cannot add more tickets.');
        return;
      }
      if ((clamped.quantityAvailable || 0) > remainingCapacity) {
        clamped.quantityAvailable = remainingCapacity;
      }
    }

    try {
      setIsSubmitting(true);
      Promise.resolve(onSave(clamped))
        .then(() => {
          reset();
          setModalError(null);
          onClose();
        })
        .catch(err => {
          console.error(err);
          setModalError('Failed to save ticket tier. Please try again.');
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } catch (err) {
      console.error(err);
      setModalError('Failed to save ticket tier. Please try again.');
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isOpen) setModalError(null);
  }, [isOpen]);

  useEffect(() => {
    if (typeof remainingCapacity === 'number' && remainingCapacity > 0) {
      setModalError(null);
    }
  }, [remainingCapacity]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Add Ticket Tier</h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {(typeof maxAttendees === 'number' || typeof remainingCapacity === 'number') && (
          <div className="mb-4 text-sm text-gray-600">
            {typeof maxAttendees === 'number' && <div>Event max attendees: {maxAttendees}</div>}
            {typeof remainingCapacity === 'number' && (
              <div>Remaining tickets available: {remainingCapacity}</div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
          <fieldset disabled={isSubmitting} className="space-y-4">
            {modalError && (
              <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded">
                <p className="text-sm text-red-700">{modalError}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ticket Name *
                </label>
                <input
                  {...register('name')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Early Bird"
                />
                {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                <input
                  {...register('price', { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.price && (
                  <p className="text-sm text-red-600 mt-1">{errors.price.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity Available *
                </label>
                <input
                  {...register('quantityAvailable', { valueAsNumber: true })}
                  type="number"
                  min="1"
                  max={remainingCapacity || undefined}
                  placeholder={remainingCapacity ? `Max ${remainingCapacity}` : undefined}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {remainingCapacity !== undefined && (
                  <p className="text-xs text-gray-500 mt-1">
                    Remaining capacity: {remainingCapacity}
                  </p>
                )}
                {errors.quantityAvailable && (
                  <p className="text-sm text-red-600 mt-1">{errors.quantityAvailable.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max per Order
                </label>
                <input
                  {...register('maxTicketsPerOrder', { valueAsNumber: true })}
                  type="number"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sales Start *
                </label>
                <input
                  {...register('salesStart')}
                  type="datetime-local"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.salesStart && (
                  <p className="text-sm text-red-600 mt-1">{errors.salesStart.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sales End *</label>
                <input
                  {...register('salesEnd')}
                  type="datetime-local"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.salesEnd && (
                  <p className="text-sm text-red-600 mt-1">{errors.salesEnd.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                {...register('description')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Optional description"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setModalError(null);
                  onClose();
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isSubmitting || (typeof remainingCapacity === 'number' && remainingCapacity <= 0)
                }
                className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 mr-2 text-primary"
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
                ) : (
                  'Add Ticket Tier'
                )}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default TicketTierModal;
