/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Textarea } from '../ui/TextArea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

import { ArrowRight, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { useCreateReservation, useUsernameAvailability } from '@/hooks/useUsernameReservation';
import { useToast } from '@/contexts/ToastContext';

const ApplicationForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    desiredUsername: '',
    platform: '',
    profileUrl: '',
    followerCount: '',
    message: '',
  });

  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const {
    isChecking,
    isAvailable,
    message: availabilityMessage,
  } = useUsernameAvailability(formData.desiredUsername);
  const { createReservation, isSubmitting } = useCreateReservation();
  const toast = useToast();

  const platformEnumMap: Record<string, string> = {
    Instagram: 'Instagram',
    TikTok: 'Tiktok',
    YouTube: 'YouTube',
    Twitter: 'Twitter',
    Facebook: 'Facebook',
    LinkedIn: 'LinkedIn',
    Snapchat: 'Snapchat',
    Twitch: 'Twitch',
    Other: 'Other',
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear error when user starts typing
    if (submissionError) {
      setSubmissionError(null);
    }
  };

  const handleUsernameChange = (value: string) => {
    const sanitized = value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    handleInputChange('desiredUsername', sanitized);
  };

  const handleBlur = (field: string) => {
    setTouchedFields({ ...touchedFields, [field]: true });
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!formData.desiredUsername || formData.desiredUsername.length < 3) {
      toast.error('Username must be at least 3 characters');
      return false;
    }
    if (!isAvailable) {
      toast.error('This username is not available');
      return false;
    }
    if (!formData.platform) {
      toast.error('Please select your primary social platform');
      return false;
    }
    if (!formData.followerCount) {
      toast.error('Please select your follower count range');
      return false;
    }
    if (!formData.profileUrl.trim() || !formData.profileUrl.startsWith('http')) {
      toast.error('Please enter a valid profile URL');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null); // Clear any previous errors

    if (!validateForm()) {
      return;
    }

    try {
      const emailToSubmit = formData.email.trim().toLowerCase();
      const mappedPlatform = platformEnumMap[formData.platform];

      await createReservation({
        fullName: formData.fullName.trim(),
        email: emailToSubmit,
        username: formData.desiredUsername,
        primaryPlatform: mappedPlatform,
        followerCount: formData.followerCount,
        profileUrl: formData.profileUrl.trim(),
        additionalInfo: formData.message.trim() || undefined,
      });

      // ✅ Show success state
      setSubmissionSuccess(true);
      setSubmittedEmail(emailToSubmit);

      // Reset form
      setFormData({
        fullName: '',
        email: '',
        desiredUsername: '',
        platform: '',
        profileUrl: '',
        followerCount: '',
        message: '',
      });
      setTouchedFields({});
    } catch (error: any) {
      console.error('Form submission error:', error);
      // Set error message to display below form
      setSubmissionError(
        error?.message ||
          'Failed to submit your application. Please try again or contact support if the issue persists.'
      );
    }
  };

  const renderUsernameStatus = () => {
    if (!formData.desiredUsername || formData.desiredUsername.length < 3) {
      return null;
    }

    if (isChecking) {
      return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Checking availability...</span>
        </div>
      );
    }

    if (isAvailable === true) {
      return (
        <div className="flex items-center gap-2 text-sm text-green-600 mt-1">
          <CheckCircle className="h-4 w-4" />
          <span>Username is available!</span>
        </div>
      );
    }

    if (isAvailable === false) {
      return (
        <div className="flex items-center gap-2 text-sm text-red-600 mt-1">
          <XCircle className="h-4 w-4" />
          <span>{availabilityMessage || 'Username is not available'}</span>
        </div>
      );
    }

    return null;
  };

  if (submissionSuccess) {
    return (
      <section className="py-20 flex justify-center items-center mx-auto px-8 lg:px-0">
        <div className="container max-w-2xl">
          <Card className="!border-none">
            <CardContent className="pt-6">
              <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-green-900 mb-2 text-lg">
                      Application Submitted Successfully!
                    </h4>
                    <p className="text-sm text-green-700 mb-3">
                      Thank you for your application! We&apos;ve received your username reservation
                      request and will review it within 24-48 hours. You&apos;ll receive an email at{' '}
                      <strong>{submittedEmail}</strong> once we&apos;ve completed our review.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  // Otherwise, show the form
  return (
    <section className="py-20 flex justify-center items-center mx-auto px-8 lg:px-0">
      <div className="container max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Reserve Your Username</CardTitle>
            <p className="text-muted-foreground">
              Fill out the form below and we&apos;ll verify your account within 24-48 hours
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    placeholder="Your full name"
                    value={formData.fullName}
                    onChange={e => handleInputChange('fullName', e.target.value)}
                    onBlur={() => handleBlur('fullName')}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="desiredUsername">Desired Username *</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">@</span>
                  <Input
                    id="desiredUsername"
                    placeholder="yourhandle"
                    value={formData.desiredUsername}
                    onChange={e => handleUsernameChange(e.target.value)}
                    onBlur={() => handleBlur('desiredUsername')}
                    required
                    minLength={3}
                    maxLength={50}
                  />
                </div>
                {renderUsernameStatus()}
                <p className="text-xs text-muted-foreground">
                  Minimum 3 characters. Letters, numbers, and underscores only.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="platform">Where is your largest following ? *</Label>
                  <Select
                    value={formData.platform}
                    onValueChange={value => handleInputChange('platform', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="TikTok">TikTok</SelectItem>
                      <SelectItem value="YouTube">YouTube</SelectItem>
                      <SelectItem value="Twitter">X (Twitter)</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                      <SelectItem value="Snapchat">Snapchat</SelectItem>
                      <SelectItem value="Twitch">Twitch</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="followerCount">Follower Count *</Label>
                  <Select
                    value={formData.followerCount}
                    onValueChange={value => handleInputChange('followerCount', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10k-50k">10K - 50K</SelectItem>
                      <SelectItem value="50k-100k">50K - 100K</SelectItem>
                      <SelectItem value="100k-500k">100K - 500K</SelectItem>
                      <SelectItem value="500k-1M">500K - 1M</SelectItem>
                      <SelectItem value="1M-5M">1M - 5M</SelectItem>
                      <SelectItem value="5M-10M">5M - 10M</SelectItem>
                      <SelectItem value="10M+">10M+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profileUrl">Profile URL *</Label>
                <Input
                  id="profileUrl"
                  type="url"
                  placeholder="https://instagram.com/yourhandle"
                  value={formData.profileUrl}
                  onChange={e => handleInputChange('profileUrl', e.target.value)}
                  onBlur={() => handleBlur('profileUrl')}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Link to your public profile so we can verify your follower count
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Additional Information (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us about yourself and why you're excited to join..."
                  value={formData.message}
                  onChange={e => handleInputChange('message', e.target.value)}
                  rows={4}
                  maxLength={2000}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {formData.message.length}/2000
                </p>
              </div>

              {submissionError && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-red-900 mb-1">Submission Failed</h4>
                    <p className="text-sm text-red-700">{submissionError}</p>
                  </div>
                </div>
              )}
              <Button
                type="submit"
                className="w-full gap-2"
                size="lg"
                disabled={isSubmitting || !isAvailable || isChecking}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default ApplicationForm;
