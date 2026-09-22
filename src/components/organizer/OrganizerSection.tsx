'use client';

import { useRouter } from 'next/navigation';

import { BarChart3, QrCode, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';

const OrganizerSelection = () => {
  const router = useRouter();

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Event Organizer Portal</h1>
        <p className="text-muted-foreground">Manage your events and check in attendees</p>
      </div>

      {/* Selection Cards */}
      <div className="grid md:grid-cols-2 gap-6 mt-8">
        {/* Dashboard */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => router.push('/organizer/dashboard')}
        >
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 bg-primary/10 rounded-full w-fit">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-xl">Dashboard</CardTitle>
            <CardDescription>View statistics and analytics for all your events</CardDescription>
          </CardHeader>

          <CardContent>
            <Button className="w-full" onClick={() => router.push('/organizer/dashboard')}>
              Go to Dashboard
            </Button>

            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>• Event performance metrics</p>
              <p>• Ticket sales analytics</p>
              <p>• Attendee demographics</p>
              <p>• Revenue reports</p>
            </div>
          </CardContent>
        </Card>

        {/* Check-In */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => router.push('/organizer/check-in')}
        >
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-4 bg-secondary/10 rounded-full w-fit">
              <QrCode className="h-8 w-8 text-secondary-foreground" />
            </div>
            <CardTitle className="text-xl">Check-In</CardTitle>
            <CardDescription>Access attendee information and scan tickets</CardDescription>
          </CardHeader>

          <CardContent>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => router.push('/organizer/check-in')}
            >
              Access Check-In
            </Button>

            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <p>• Scan QR codes and tickets</p>
              <p>• View attendee lists</p>
              <p>• Real-time check-in status</p>
              <p>• Event access control</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrganizerSelection;
