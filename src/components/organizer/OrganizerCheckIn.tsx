'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import {
  ArrowLeft,
  QrCode,
  Eye,
  EyeOff,
  Shield,
  Users,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';

const OrganizerCheckIn = () => {
  const router = useRouter();

  const [eventId, setEventId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock validation
    if (eventId === 'EVT123' && password === 'admin123') {
      router.push(
        `/organizer/check-in/scanner?eventId=${eventId}&eventName=Annual%20Jazz%20Festival`
      );
    } else {
      setError('Invalid Event ID or Password. Please try again.');
    }

    setIsLoading(false);
  };

  return (
    <div className="max-w-md mx-auto space-y-6 p-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.push('/organizer-portal')} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Portal
      </Button>

      {/* Header */}
      <div className="text-center space-y-2">
        <div className="mx-auto mb-4 p-4 bg-secondary/10 rounded-full w-fit">
          <QrCode className="h-8 w-8 text-secondary-foreground" />
        </div>
        <h1 className="text-2xl font-bold">Event Check-In</h1>
        <p className="text-muted-foreground">
          Enter your event credentials to access the check-in system
        </p>
      </div>

      {/* Login Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Secure Access
          </CardTitle>
          <CardDescription>
            This system is restricted to authorized event organizers only
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Event ID */}
            <div className="space-y-2">
              <Label htmlFor="eventId">Event ID</Label>
              <Input
                id="eventId"
                placeholder="Enter Event ID"
                value={eventId}
                onChange={e => setEventId(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Submit */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Access Check-In System'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Demo Credentials */}
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-sm">Demo Credentials</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <strong>Event ID:</strong> EVT123
          </p>
          <p>
            <strong>Password:</strong> admin123
          </p>
          <p className="text-muted-foreground text-xs">
            Use these credentials to test the check-in system
          </p>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="space-y-3 text-sm text-muted-foreground">
        <h3 className="font-medium text-foreground">What you can do after login:</h3>
        <div className="space-y-2">
          <Feature icon={<QrCode className="h-4 w-4" />} text="Scan QR codes and tickets" />
          <Feature icon={<Users className="h-4 w-4" />} text="View complete attendee list" />
          <Feature icon={<CheckCircle className="h-4 w-4" />} text="Real-time check-in tracking" />
        </div>
      </div>
    </div>
  );
};

export default OrganizerCheckIn;

/* ------------------ Helper Component ------------------ */

const Feature = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-center gap-2">
    {icon}
    <span>{text}</span>
  </div>
);
