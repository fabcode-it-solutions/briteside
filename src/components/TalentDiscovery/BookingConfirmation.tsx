'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/Button';
import { Card, CardContent, CardTitle, CardHeader } from '../ui/Card';
import { CheckCircle, Calendar, Clock, DollarSign, MessageSquare, Video, Home } from 'lucide-react';

interface BookingDetails {
  sessionId?: string;
  date?: string;
  time: string;
  duration: number;
  price: number;
  subject?: string;
  discussion?: string;
  isGift?: boolean;
  streamCallCid?: string;
}
const BookingConfirmation = () => {
  const navigate = useRouter();
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);

  useEffect(() => {
    const storedData = sessionStorage.getItem('bookingDetails');
    console.log('Retrieved from sessionStorage:', storedData);

    if (!storedData) {
      navigate.push('/profile');
      return;
    }

    try {
      const parsed = JSON.parse(storedData);
      setBookingDetails(parsed);
    } catch {
      navigate.push('/profile');
    }
  }, [navigate]);

  if (!bookingDetails) return null;

  return (
    <div className="container mx-auto sm:px-4 py-8 max-w-3xl mb-8 sm:mb-0">
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="bg-green-100 dark:bg-green-900/20 rounded-full p-4">
            <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">Booking Request Sent!</h1>
        <p className="text-muted-foreground">
          Your 1:1 video chat request has been sent for approval
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Booking Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {bookingDetails.date && (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-semibold">{bookingDetails.date}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Time & Duration</p>
              <p className="font-semibold">
                {bookingDetails.time} ({bookingDetails.duration} minutes)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <DollarSign className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Amount Paid</p>
              <p className="font-semibold">${bookingDetails.price}</p>
            </div>
          </div>

          {bookingDetails.subject && (
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="h-5 w-5  text-primary dark:text-white mt-1" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Subject</p>
                <p className="font-semibold">{bookingDetails.subject}</p>
              </div>
            </div>
          )}

          {bookingDetails.discussion && (
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="h-5 w-5  text-primary dark:text-white mt-1" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Discussion Topics</p>
                <p className="text-sm">{bookingDetails.discussion}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>What Happens Next?</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            <li className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                1
              </div>
              <div>
                <p className="font-semibold">Talent Reviews Your Request</p>
                <p className="text-sm text-muted-foreground">
                  The talent will review your proposed time and discussion topics
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Your payment will be refunded if the talent does not accept your request within 48
                  hours.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                2
              </div>
              <div>
                <p className="font-semibold">Confirmation Message</p>
                <p className="text-sm text-muted-foreground">
                  You&apos;ll receive a confirmation message once your booking is confirmed with the
                  video chat link
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                3
              </div>
              <div>
                <p className="font-semibold">Join Video Chat</p>
                <p className="text-sm text-muted-foreground">
                  Use the link in your messages or calendar to join the 1:1 video chat at the
                  scheduled time
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                4
              </div>
              <div>
                <p className="font-semibold">Payment Released</p>
                <p className="text-sm text-muted-foreground">
                  Payment will be released to the talent after the session is completed
                </p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>

      <Card className="mb-8 border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Video className="h-5 w-5  text-primary dark:text-white mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Calendar Reminder</p>
              <p className="text-sm text-muted-foreground">
                We&apos;ll send you a calendar invite once the booking is confirmed. Make sure to
                add it to your calendar so you don&apos;t miss your session!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex sm:flex-row flex-col gap-4 justify-center">
        <Button onClick={() => navigate.push('/talent')} variant="outline" size="lg">
          <Home className="h-4 w-4 mr-2" />
          Back to Discover
        </Button>
        <Button onClick={() => navigate.push('/bookings')} size="lg">
          <MessageSquare className="h-4 w-4 mr-2" />
          View My Bookings
        </Button>
      </div>
    </div>
  );
};

export default BookingConfirmation;
