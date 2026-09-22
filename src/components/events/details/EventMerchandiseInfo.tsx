import React from 'react';
import { EventWithDetails } from '@/types/event';

interface EventMerchandiseInfoProps {
  merchandise: EventWithDetails['merchandise'];
}

const EventMerchandiseInfo: React.FC<EventMerchandiseInfoProps> = ({ merchandise }) => {
  if (!merchandise || merchandise.length === 0) return null;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Merchandise</h3>
      <div className="space-y-3">
        {merchandise.map(item => (
          <div key={item.id} className="border border-input rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-900">{item.name}</h4>
              <span className="text-lg font-semibold text-gray-900">${item.price}</span>
            </div>
            <div className="text-xs text-gray-500">{item.quantityAvailable} available</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(EventMerchandiseInfo);
