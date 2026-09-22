'use client';

import React, { useState, useEffect } from 'react';
import { Ticket, Calendar, QrCode } from 'lucide-react';
import { format } from 'date-fns';

interface UserTicket {
  id: string;
  ticketCode: string;
  holderName: string;
  price: string;
  status: string;
  isUsed: boolean;
  qrCode: string;
  event: {
    id: string;
    title: string;
    eventCode: string;
    startDate: string;
    endDate: string;
  };
  ticketTier: {
    name: string;
    description?: string;
  };
}

interface EventAttendance {
  id: string;
  status: string;
  event: {
    id: string;
    title: string;
    eventCode: string;
    startDate: string;
    endDate: string;
    isFree: boolean;
  };
}

const MyTickets = () => {
  const [tickets, setTickets] = useState<UserTicket[]>([]);
  const [attendance, setAttendance] = useState<EventAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<UserTicket | null>(null);

  useEffect(() => {
    fetchUserTickets();
  }, []);

  const fetchUserTickets = async () => {
    try {
      const response = await fetch('/api/user/tickets');
      const result = await response.json();

      if (result.success) {
        setTickets(result.tickets);
        setAttendance(result.attendance);
      }
    } catch (error) {
      console.error('Fetch tickets error:', error);
    } finally {
      setLoading(false);
    }
  };

  const showQRCode = (ticket: UserTicket) => {
    setSelectedTicket(ticket);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center mb-8">
        <Ticket className="w-6 h-6 text-blue-600 mr-3" />
        <h1 className="text-2xl font-bold text-gray-900">My Tickets</h1>
      </div>

      {/* Purchased Tickets */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Purchased Tickets</h2>
        {tickets.length > 0 ? (
          <div className="space-y-4">
            {tickets.map(ticket => (
              <div
                key={ticket.id}
                className="bg-white rounded-xl shadow-sm border border-input p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{ticket.event.title}</h3>
                    <p className="text-sm text-gray-600">{ticket.event.eventCode}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        ticket.isUsed
                          ? 'bg-green-100 text-green-800'
                          : ticket.status === 'active'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {ticket.isUsed ? 'Used' : ticket.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Ticket Type</p>
                    <p className="text-sm text-gray-600">{ticket.ticketTier.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Holder</p>
                    <p className="text-sm text-gray-600">{ticket.holderName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Price</p>
                    <p className="text-sm text-gray-600">${ticket.price}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-input">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-1" />
                    {format(new Date(ticket.event.startDate), "MMM d, yyyy 'at' h:mm a")}
                  </div>
                  <button
                    onClick={() => showQRCode(ticket)}
                    className="flex items-center px-3 py-1.5 text-sm bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <QrCode className="w-4 h-4 mr-1" />
                    Show QR
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No purchased tickets yet.</div>
        )}
      </div>

      {/* Free Event Attendance */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Event Attendance</h2>
        {attendance.length > 0 ? (
          <div className="space-y-4">
            {attendance.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-input p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{item.event.title}</h3>
                    <p className="text-sm text-gray-600">{item.event.eventCode}</p>
                    <div className="flex items-center mt-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {format(new Date(item.event.startDate), "MMM d, yyyy 'at' h:mm a")}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Free Event
                    </span>
                    <p className="text-xs text-gray-500 mt-1 capitalize">{item.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No event attendance yet.</div>
        )}
      </div>

      {/* QR Code Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Ticket QR Code</h3>
              <div className="bg-gray-100 p-4 rounded-lg mb-4">
                <div className="w-48 h-48 mx-auto bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
                  <QrCode className="w-24 h-24 text-gray-400" />
                </div>
              </div>
              <div className="text-sm text-gray-600 mb-4">
                <p>
                  <strong>Ticket:</strong> {selectedTicket.ticketCode}
                </p>
                <p>
                  <strong>Event:</strong> {selectedTicket.event.title}
                </p>
                <p>
                  <strong>Holder:</strong> {selectedTicket.holderName}
                </p>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 bg-gray-600  text-primary dark:text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTickets;
