'use client';

import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface DateRangeFilterProps {
  dateFrom?: string;
  dateTo?: string;
  onChange: (dateFrom?: string, dateTo?: string) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ dateFrom, dateTo, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempDateFrom, setTempDateFrom] = useState(dateFrom || '');
  const [tempDateTo, setTempDateTo] = useState(dateTo || '');

  const handleApply = () => {
    onChange(tempDateFrom || undefined, tempDateTo || undefined);
    setIsOpen(false);
  };

  const handleClear = () => {
    setTempDateFrom('');
    setTempDateTo('');
    onChange(undefined, undefined);
    setIsOpen(false);
  };

  const hasActiveFilter = dateFrom || dateTo;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center px-4 py-2 border rounded-md text-sm font-medium focus:outline-none ${
          hasActiveFilter ? ' text-blue-700 bg-blue-50' : '  text-primary dark:text-white bg-card'
        }`}
      >
        <Calendar className="w-4 h-4 mr-2 text-primary" />
        {hasActiveFilter ? 'Date Range Active' : 'Filter by Date'}
        {hasActiveFilter && (
          <X
            className="w-4 h-4 ml-2"
            onClick={e => {
              e.stopPropagation();
              handleClear();
            }}
          />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-background rounded-md shadow-lg border border-input z-10">
          <div className="p-4">
            <h3 className="text-sm font-medium  text-primary dark:text-white mb-4">
              Filter by Date Range
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium  text-primary dark:text-white mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={tempDateFrom}
                  onChange={e => setTempDateFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm
                  bg-transparent  text-primary dark:text-white 
             scheme-dark"
                />
              </div>

              <div>
                <label className="block text-xs font-medium  text-primary dark:text-white mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={tempDateTo}
                  onChange={e => setTempDateTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm
                  bg-transparent  text-primary dark:text-white 
             scheme-dark"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-input">
              <Button variant="outline" onClick={handleClear}>
                Clear
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleApply}>Apply</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;
