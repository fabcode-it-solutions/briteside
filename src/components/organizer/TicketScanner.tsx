'use client';

import React, { useState } from 'react';
import { QrCode, CheckCircle, XCircle, Scan } from 'lucide-react';

interface ScanResult {
  success: boolean;
  error?: string;
  verification?: {
    ticket: {
      code: string;
      holderName: string;
      eventTitle: string;
      ticketType: string;
      price: string;
    };
  };
  scannedBy?: {
    name: string;
    memberCode: string;
  };
}

interface TicketScannerProps {
  onScanResult?: (result: ScanResult) => void;
}

const TicketScanner = ({ onScanResult }: TicketScannerProps) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [qrData, setQrData] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!credentials.username || !credentials.password || !qrData) {
      alert('Please fill in all fields');
      return;
    }

    setScanning(true);

    try {
      const response = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrData,
          username: credentials.username,
          password: credentials.password,
        }),
      });

      const result = await response.json();
      setLastResult(result);

      if (onScanResult) {
        onScanResult(result);
      }

      if (result.success) {
        setQrData(''); // Clear QR data for next scan
      }
    } catch (error) {
      console.error('Scan error:', error);
      setLastResult({ success: false, error: 'Scan failed' });
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <div className="flex items-center mb-6">
        <QrCode className="w-5 h-5 text-green-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Ticket Scanner</h2>
      </div>

      <form onSubmit={handleScan} className="space-y-4">
        {/* Member Credentials */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Username"
            value={credentials.username}
            onChange={e => setCredentials({ ...credentials, username: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={credentials.password}
            onChange={e => setCredentials({ ...credentials, password: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            required
          />
        </div>

        {/* QR Code Input */}
        <textarea
          placeholder="Paste QR code data here or scan with camera..."
          value={qrData}
          onChange={e => setQrData(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 h-24 resize-none"
          required
        />

        <button
          type="submit"
          disabled={scanning}
          className="w-full flex items-center justify-center px-4 py-3 bg-green-600  text-primary dark:text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          <Scan className="w-4 h-4 mr-2" />
          {scanning ? 'Verifying...' : 'Verify Ticket'}
        </button>
      </form>

      {/* Scan Result */}
      {lastResult && (
        <div
          className={`mt-6 p-4 rounded-lg border ${
            lastResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-center mb-2">
            {lastResult.success ? (
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 mr-2" />
            )}
            <h3 className={`font-medium ${lastResult.success ? 'text-green-900' : 'text-red-900'}`}>
              {lastResult.success ? 'Valid Ticket' : 'Invalid Ticket'}
            </h3>
          </div>

          {lastResult.success && lastResult.verification?.ticket && (
            <div className="space-y-1 text-sm">
              <p>
                <strong>Ticket:</strong> {lastResult.verification.ticket.code}
              </p>
              <p>
                <strong>Holder:</strong> {lastResult.verification.ticket.holderName}
              </p>
              <p>
                <strong>Event:</strong> {lastResult.verification.ticket.eventTitle}
              </p>
              <p>
                <strong>Type:</strong> {lastResult.verification.ticket.ticketType}
              </p>
              <p>
                <strong>Price:</strong> ${lastResult.verification.ticket.price}
              </p>
              {lastResult.scannedBy && (
                <p>
                  <strong>Scanned by:</strong> {lastResult.scannedBy.name} (
                  {lastResult.scannedBy.memberCode})
                </p>
              )}
            </div>
          )}

          {!lastResult.success && <p className="text-red-700 text-sm">{lastResult.error}</p>}
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Instructions:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>1. Enter your member username and password</li>
          <li>2. Scan the QR code or paste the QR data</li>
          <li>3. Click &ldquo;Verify Ticket&ldquo; to check validity</li>
          <li>4. Valid tickets will be marked as used automatically</li>
        </ul>
      </div>
    </div>
  );
};

export default TicketScanner;
