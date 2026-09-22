/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar } from '../ui/Calendar';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/TextArea';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import { ArrowLeft, Video, AlertCircle, Star, CalendarIcon } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/Alert';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Checkbox } from '../ui/Checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/PopOver';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useTalentSession, type TalentProfile, type TimeSlot } from '@/hooks/useTalentSession';
import TalentReviews from '../profile/TalentReviews';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';

const DURATIONS = [15, 30, 45, 60] as const;

interface OriginalBooking {
  id: string;
  date: string;
  time: string;
  duration: number;
  price: number;
  talentName?: string;
}

const BookOneOnOne = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const talentId = searchParams.get('talentId') ?? '';
  const {
    getTalentProfile,
    getAvailableSlots,
    initiateCheckout,
    loading: bookingLoading,
  } = useTalentSession();
  const [talentProfile, setTalentProfile] = useState<TalentProfile | null>(null);
  const [slotsByDuration, setSlotsByDuration] = useState<Record<string, TimeSlot[]>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [giftPriceSlots, setGiftPriceSlots] = useState<Record<string, TimeSlot | null>>({});
  const [giftPriceSlotsLoading, setGiftPriceSlotsLoading] = useState(false);

  // ✅ Destructure the helpers directly from the context
  const { success: toastSuccess, error: toastError, warning: toastWarning } = useToast();

  const [open, setOpen] = useState(false);
  const [isReschedule, setIsReschedule] = useState(false);
  const [originalBooking, setOriginalBooking] = useState<OriginalBooking | null>(null);

  useEffect(() => {
    const rescheduleData = sessionStorage.getItem('rescheduleData');
    if (rescheduleData) {
      const data = JSON.parse(rescheduleData);
      setOriginalBooking(data.originalBooking || null);
    }
  }, []);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [subject, setSubject] = useState('');
  const [discussion, setDiscussion] = useState('');
  const [durationFilter, setDurationFilter] = useState<string>('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [giftCode, setGiftCode] = useState('');
  const [isGiftCodeValid, setIsGiftCodeValid] = useState(false);
  const [isGift, setIsGift] = useState<string>('no');
  const [giftOccasion, setGiftOccasion] = useState('');
  const [senderFirstName, setSenderFirstName] = useState('');
  const [senderLastName, setSenderLastName] = useState('');
  const [giftFirstName, setGiftFirstName] = useState('');
  const [giftLastName, setGiftLastName] = useState('');
  const [giftEmail, setGiftEmail] = useState('');
  const [giftPhone, setGiftPhone] = useState('');
  const [giftDeliveryDate, setGiftDeliveryDate] = useState<Date | undefined>();
  const [giftMessage, setGiftMessage] = useState('');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!talentId) return;
    getTalentProfile(talentId).then(setTalentProfile).catch(console.error);
  }, [talentId]);

  useEffect(() => {
    if (!talentId || !selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    setSlotsLoading(true);
    setSlotsByDuration({});
    setSelectedTimeSlot(null);
    setDurationFilter('');
    Promise.all(
      DURATIONS.map(dur =>
        getAvailableSlots(talentId, dateStr, dur)
          .then(slots => ({ dur: String(dur), slots: slots.filter(s => s.available) }))
          .catch(() => ({ dur: String(dur), slots: [] as TimeSlot[] }))
      )
    )
      .then(results => {
        const map: Record<string, TimeSlot[]> = {};
        results.forEach(({ dur, slots }) => {
          map[dur] = slots;
        });
        setSlotsByDuration(map);
        const firstWithSlots = DURATIONS.find(d => (map[String(d)]?.length ?? 0) > 0);
        if (firstWithSlots) setDurationFilter(String(firstWithSlots));
      })
      .finally(() => setSlotsLoading(false));
  }, [talentId, selectedDate]);

  useEffect(() => {
    if (!talentId || isGift !== 'yes') return;
    if (Object.keys(giftPriceSlots).length > 0) return;
    setGiftPriceSlotsLoading(true);
    const dateStr = format(new Date(), 'yyyy-MM-dd');
    Promise.all(
      DURATIONS.map(dur =>
        getAvailableSlots(talentId, dateStr, dur)
          .then(slots => {
            const available = slots.filter(s => s.available);
            return { dur: String(dur), slot: available[0] ?? null };
          })
          .catch(() => ({ dur: String(dur), slot: null as TimeSlot | null }))
      )
    )
      .then(results => {
        const map: Record<string, TimeSlot | null> = {};
        results.forEach(({ dur, slot }) => {
          map[dur] = slot;
        });
        setGiftPriceSlots(map);
      })
      .finally(() => setGiftPriceSlotsLoading(false));
  }, [talentId, isGift]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 375);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const priceDifference =
    selectedTimeSlot && originalBooking
      ? Math.round(selectedTimeSlot.priceCents / 100) - (originalBooking.price || 0)
      : 0;

  const activeSlots: TimeSlot[] = durationFilter ? (slotsByDuration[durationFilter] ?? []) : [];
  const availableBuckets = DURATIONS.filter(d => (slotsByDuration[String(d)]?.length ?? 0) > 0);

  const handleValidateGiftCode = () => {
    if (giftCode.trim().length > 0) {
      setIsGiftCodeValid(true);
      // ✅ Use success toast
      toastSuccess('Gift Code Valid', 'Your gift code has been applied. No payment required!');
    } else {
      setIsGiftCodeValid(false);
      // ✅ Use error toast
      toastError('Invalid Code', 'Please enter a valid gift code.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTimeSlot) {
      toastError('Missing Information', 'Please select a time slot.');
      return;
    }

    // ✅ FIX 1: Gift validation is completely separate — no subject/discussion check
    if (isGift === 'yes') {
      if (
        !giftOccasion ||
        !senderFirstName ||
        !senderLastName ||
        !giftFirstName ||
        !giftLastName ||
        !giftEmail ||
        !giftPhone ||
        !giftDeliveryDate ||
        !giftMessage
      ) {
        toastError('Missing Information', 'Please fill out all sender and gift recipient fields.');
        return;
      }
    } else {
      // ✅ Only validate subject/discussion for regular ('no') and redeem bookings
      if (!selectedDate || !subject || !discussion) {
        toastError(
          'Missing Information',
          'Please fill out all fields to send your booking request.'
        );
        return;
      }
    }

    if (isReschedule && priceDifference > 0) {
      toastWarning(
        'Payment Required',
        `Processing additional payment of $${priceDifference} for the upgraded time slot.`
      );
    }

    try {
      const dateStr =
        isGift === 'yes' ? format(new Date(), 'yyyy-MM-dd') : format(selectedDate!, 'yyyy-MM-dd');

      const { checkoutUrl } = await initiateCheckout({
        talentProfileId: talentId,
        date: dateStr,
        time: selectedTimeSlot!.time,
        durationMins: selectedTimeSlot!.durationMins,
        subject: isGift === 'yes' ? 'Gift Session' : subject,
        discussion: isGift === 'yes' ? giftMessage : discussion,
        isGift: isGift === 'yes',
        giftDetails:
          isGift === 'yes'
            ? {
                recipientName: `${giftFirstName} ${giftLastName}`,
                recipientEmail: giftEmail,
                recipientPhone: giftPhone,
                occasion: giftOccasion,
                deliveryDate: giftDeliveryDate ? format(giftDeliveryDate, 'yyyy-MM-dd') : undefined,
                message: giftMessage,
              }
            : undefined,
        giftCode: isGift === 'redeem' && isGiftCodeValid ? giftCode : undefined,
      });

      if (!checkoutUrl) {
        toastError('Checkout Unavailable', 'Unable to start payment. Please try again.');
        return;
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      toastError('Booking Failed', (error as Error).message ?? 'Please try again.');
    }
  };

  return (
    <div className="container mx-auto sm:px-4 sm:py-8 max-w-4xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={talentProfile?.user?.profileImage ?? ''}
                alt={
                  talentProfile
                    ? `${talentProfile.user.firstName} ${talentProfile.user.lastName}`
                    : 'Talent'
                }
              />
              <AvatarFallback>
                {talentProfile
                  ? `${talentProfile.user.firstName[0]}${talentProfile.user.lastName[0]}`
                  : 'TN'}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col relative">
                <span className="text-sm text-muted-foreground mb-1">Rating</span>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{talentProfile?.rating ?? '—'}</span>
                  <span className="text-sm text-muted-foreground">
                    ({talentProfile?.reviewCount ?? 0} reviews)
                  </span>
                </div>
                <Link href="#reviews" className="absolute top-0 left-0 w-full h-full"></Link>
              </div>

              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground mb-1">Acceptance Rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg">95%</span>
                  <Badge variant="secondary" className="text-xs">
                    Excellent
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground mb-1">Cancellation Rate</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg">2%</span>
                  <Badge variant="secondary" className="text-xs">
                    Very Low
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-8">
        <h1 className="sm:text-3xl text-xl font-bold mb-2 flex items-center gap-2">
          <Video className="sm:h-8 sm:w-8 h-6 w-6" />
          {isReschedule ? 'Reschedule Video Chat' : 'Book 1:1 Video Chat'}
        </h1>
        <p className="text-muted-foreground">
          {isReschedule
            ? `Select a new time slot for your booking with ${originalBooking?.talentName}`
            : "Select an available time slot and tell us what you'd like to discuss"}
        </p>
      </div>

      {isReschedule && originalBooking && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-semibold mb-2">Original Booking Details:</div>
            <div className="text-sm space-y-1">
              <p>
                Date:{' '}
                {new Date(originalBooking.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p>
                Time: {originalBooking.time} • {originalBooking.duration} minutes
              </p>
              <p>Price Paid: ${originalBooking.price}</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-2">
            <div className="flex flex-col items-center text-center relative">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                1
              </div>
              <h3 className="font-semibold mb-1 text-sm">
                {isReschedule ? 'Select New Time' : 'Select Date/Time'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isReschedule ? 'Pick new time slot' : 'Choose your preferred time slot'}
              </p>
              <div className="hidden md:block absolute top-6 left-[63%] w-[80%] h-0.5 bg-border"></div>
            </div>
            <div className="flex flex-col items-center text-center relative">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                2
              </div>
              <h3 className="font-semibold mb-1 text-sm">
                {isReschedule ? 'Pay Difference' : 'Checkout'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isReschedule ? 'If price increases' : 'Complete secure Stripe payment'}
              </p>
              <div className="hidden md:block absolute top-6 left-[63%] w-[80%] h-0.5 bg-border"></div>
            </div>
            <div className="flex flex-col items-center text-center relative">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                3
              </div>
              <h3 className="font-semibold mb-1 text-sm">
                {isReschedule ? 'Confirmation' : 'Talent Accepts'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isReschedule ? 'Await talent approval' : 'Session moves to pending review'}
              </p>
              <div className="hidden md:block absolute top-6 left-[63%] w-[80%] h-0.5 bg-border"></div>
            </div>
            <div className="flex flex-col items-center text-center relative">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                4
              </div>
              <h3 className="font-semibold mb-1 text-sm">
                {isReschedule ? 'Attend Call' : 'Attend Video Chat'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isReschedule ? 'At new scheduled time' : 'Join when the talent confirms'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Is this a gift section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Is this a gift?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup value={isGift} onValueChange={setIsGift}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="no" id="gift-no" />
              <Label htmlFor="gift-no" className="cursor-pointer">
                No, this is for me
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="yes" id="gift-yes" />
              <Label htmlFor="gift-yes" className="cursor-pointer">
                Yes, this is a gift
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="redeem" id="gift-redeem" />
              <Label htmlFor="gift-redeem" className="cursor-pointer">
                I want to redeem a gift I received
              </Label>
            </div>
          </RadioGroup>

          {isGift === 'redeem' && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-4">
                Enter your gift code below to book without payment.
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter gift code"
                  value={giftCode}
                  onChange={e => {
                    setGiftCode(e.target.value);
                    setIsGiftCodeValid(false);
                  }}
                  className="flex-1"
                />
                <Button type="button" onClick={handleValidateGiftCode} variant="outline">
                  Apply
                </Button>
              </div>
              {isGiftCodeValid && (
                <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                  ✓ Gift code applied successfully
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {isGift === 'yes' ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Select Session Type</CardTitle>
              </CardHeader>
              <CardContent>
                {giftPriceSlotsLoading ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Loading session options...
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Duration</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DURATIONS.map(duration => {
                        const representativeSlot =
                          giftPriceSlots[String(duration)] ??
                          slotsByDuration[String(duration)]?.[0] ??
                          null;
                        const isSelected = selectedTimeSlot?.durationMins === duration;
                        return (
                          <TableRow key={duration}>
                            <TableCell className="font-medium">{duration} minutes</TableCell>
                            <TableCell>
                              {representativeSlot
                                ? `$${Math.round(representativeSlot.priceCents / 100)}`
                                : '—'}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant={isSelected ? 'default' : 'outline'}
                                disabled={!representativeSlot}
                                onClick={() => {
                                  if (representativeSlot) {
                                    setSelectedTimeSlot({
                                      ...representativeSlot,
                                      durationMins: duration,
                                    });
                                  }
                                }}
                              >
                                {isSelected ? 'Selected' : 'Select'}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Gift Recipient Form */}
            <Card>
              <CardHeader>
                <CardTitle>Gift Details</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Sender Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="senderFirstName">First Name</Label>
                        <Input
                          id="senderFirstName"
                          value={senderFirstName}
                          onChange={e => setSenderFirstName(e.target.value)}
                          placeholder="Your first name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="senderLastName">Last Name</Label>
                        <Input
                          id="senderLastName"
                          value={senderLastName}
                          onChange={e => setSenderLastName(e.target.value)}
                          placeholder="Your last name"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="giftOccasion">Occasion</Label>
                      <Select value={giftOccasion} onValueChange={setGiftOccasion} required>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select an occasion" />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="birthday">Birthday</SelectItem>
                          <SelectItem value="anniversary">Anniversary</SelectItem>
                          <SelectItem value="graduation">Graduation</SelectItem>
                          <SelectItem value="wedding">Wedding</SelectItem>
                          <SelectItem value="retirement">Retirement</SelectItem>
                          <SelectItem value="promotion">Promotion</SelectItem>
                          <SelectItem value="christmas">Christmas</SelectItem>
                          <SelectItem value="new-year">New Year</SelectItem>
                          <SelectItem value="valentines-day">Valentine&apos;s Day</SelectItem>
                          <SelectItem value="mothers-day">Mother&apos;s Day</SelectItem>
                          <SelectItem value="fathers-day">Father&apos;s Day</SelectItem>
                          <SelectItem value="easter">Easter</SelectItem>
                          <SelectItem value="thanksgiving">Thanksgiving</SelectItem>
                          <SelectItem value="hanukkah">Hanukkah</SelectItem>
                          <SelectItem value="kwanzaa">Kwanzaa</SelectItem>
                          <SelectItem value="diwali">Diwali</SelectItem>
                          <SelectItem value="thank-you">Thank You</SelectItem>
                          <SelectItem value="congratulations">Congratulations</SelectItem>
                          <SelectItem value="just-because">Just Because</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Recipient Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="giftFirstName">First Name</Label>
                        <Input
                          id="giftFirstName"
                          value={giftFirstName}
                          onChange={e => setGiftFirstName(e.target.value)}
                          placeholder="Recipient's first name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="giftLastName">Last Name</Label>
                        <Input
                          id="giftLastName"
                          value={giftLastName}
                          onChange={e => setGiftLastName(e.target.value)}
                          placeholder="Recipient's last name"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="giftEmail">Email Address</Label>
                      <Input
                        id="giftEmail"
                        type="email"
                        value={giftEmail}
                        onChange={e => setGiftEmail(e.target.value)}
                        placeholder="recipient@example.com"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="giftPhone">Phone Number</Label>
                      <Input
                        id="giftPhone"
                        type="tel"
                        value={giftPhone}
                        onChange={e => setGiftPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="giftDeliveryDate">Delivery Date</Label>
                      <Input
                        id="giftDeliveryDate"
                        type="date"
                        value={giftDeliveryDate ? format(giftDeliveryDate, 'yyyy-MM-dd') : ''}
                        onChange={e =>
                          setGiftDeliveryDate(e.target.value ? new Date(e.target.value) : undefined)
                        }
                        min={format(new Date(), 'yyyy-MM-dd')}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="giftMessage">Message</Label>
                      <Textarea
                        id="giftMessage"
                        value={giftMessage}
                        onChange={e => setGiftMessage(e.target.value)}
                        placeholder="Write a personal message for the gift recipient..."
                        rows={6}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-start space-x-2 p-4 bg-muted/30 rounded-lg">
                    <Checkbox
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={checked => setAgreedToTerms(checked === true)}
                    />
                    <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                      I have read and agree to the Booking Policy & Rules and Community Guidelines
                    </Label>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    You&apos;ll be redirected to Stripe Checkout to complete payment securely.
                  </p>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!selectedTimeSlot || !agreedToTerms || bookingLoading}
                  >
                    {!selectedTimeSlot
                      ? 'Select a Session Type'
                      : bookingLoading
                        ? 'Processing...'
                        : `Proceed to Payment ($${Math.round(selectedTimeSlot.priceCents / 100)})`}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </>
        ) : isGift === 'no' || isGift === 'redeem' ? (
          <>
            {/* Regular Booking — Date & Time Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Date & Time</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isMobile ? (
                  <div>
                    <Label className="mb-2 block">Date</Label>
                    <Popover open={open} onOpenChange={setOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !selectedDate && 'text-muted-foreground'
                          )}
                        >
                          {selectedDate ? format(selectedDate, 'PPP') : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={date => {
                            setSelectedDate(date);
                            setOpen(false);
                          }}
                          disabled={date => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={date => date < new Date()}
                      className="relative rounded-md border p-0"
                    />
                  </div>
                )}

                <div>
                  <Label className="mb-2 block">Session Duration</Label>
                  {slotsLoading ? (
                    <p className="text-sm text-muted-foreground py-2 text-center">
                      Loading available slots...
                    </p>
                  ) : availableBuckets.length === 0 && Object.keys(slotsByDuration).length > 0 ? (
                    <p className="text-sm text-muted-foreground py-2 text-center">
                      No slots available for this date.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableBuckets.map(dur => {
                        const count = slotsByDuration[String(dur)]?.length ?? 0;
                        const isActive = durationFilter === String(dur);
                        return (
                          <button
                            key={dur}
                            type="button"
                            onClick={() => {
                              setDurationFilter(String(dur));
                              setSelectedTimeSlot(null);
                            }}
                            className={cn(
                              'px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                              isActive
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-background border-input hover:bg-accent hover:text-accent-foreground'
                            )}
                          >
                            {dur} min{' '}
                            <span
                              className={cn(
                                'ml-1',
                                isActive ? 'opacity-80' : 'text-muted-foreground'
                              )}
                            >
                              ({count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {durationFilter && !slotsLoading && (
                  <div>
                    <Label className="mb-2 block">Available Time Slots</Label>
                    {activeSlots.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4 text-center">
                        No slots available for this duration.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {activeSlots.map(slot => (
                          <Button
                            key={slot.time}
                            variant={selectedTimeSlot?.time === slot.time ? 'default' : 'outline'}
                            onClick={() => setSelectedTimeSlot(slot)}
                            className="w-full flex flex-col h-auto py-3"
                          >
                            <span className="font-semibold">{slot.time}</span>
                            <span className="text-xs opacity-70">{slot.durationMins} min</span>
                            <span className="text-xs mt-1">
                              ${Math.round(slot.priceCents / 100)}
                            </span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Regular Booking Details Form */}
            <Card>
              <CardHeader>
                <CardTitle>Booking Details</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={e => setSubject(e.target.value)}
                      placeholder="What is this meeting about?"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="discussion">What would you like to discuss?</Label>
                    <Textarea
                      id="discussion"
                      value={discussion}
                      onChange={e => setDiscussion(e.target.value)}
                      placeholder="Provide more details about the topics you'd like to cover..."
                      rows={6}
                      required
                    />
                  </div>

                  <div className="flex items-start space-x-2 p-4 bg-muted/30 rounded-lg">
                    <Checkbox
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={checked => setAgreedToTerms(checked === true)}
                    />
                    <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                      I have read and agree to the Booking Policy & Rules and Community Guidelines
                    </Label>
                  </div>

                  {isGift !== 'redeem' && (
                    <p className="text-xs text-muted-foreground">
                      You&apos;ll be redirected to Stripe Checkout to complete payment securely.
                    </p>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={
                      !selectedTimeSlot ||
                      !agreedToTerms ||
                      (isGift === 'redeem' && !isGiftCodeValid) ||
                      bookingLoading
                    }
                  >
                    {!selectedTimeSlot
                      ? 'Select a Time Slot'
                      : bookingLoading
                        ? 'Processing...'
                        : isGift === 'redeem' && isGiftCodeValid
                          ? 'Redeem Gift'
                          : isGift === 'redeem' && !isGiftCodeValid
                            ? 'Apply Gift Code First'
                            : isReschedule && priceDifference > 0
                              ? `Pay Difference & Reschedule ($${priceDifference})`
                              : isReschedule
                                ? 'Submit Reschedule Request'
                                : `Proceed to Payment ($${Math.round(selectedTimeSlot.priceCents / 100)})`}
                  </Button>

                  <div className="mt-6 p-4 bg-muted/50 rounded-lg space-y-3">
                    <h3 className="font-semibold text-sm">Booking Policy & Rules</h3>
                    <ul className="text-xs text-muted-foreground space-y-2">
                      <li>
                        • New bookings stay in Payment Pending until Stripe checkout is completed
                      </li>
                      <li>• Cancellations made 48+ hours in advance receive a full refund</li>
                      <li>• Cancellations made 24-48 hours in advance receive a 50% refund</li>
                      <li>• Cancellations made less than 24 hours in advance are non-refundable</li>
                      <li>• Please join the video call 5 minutes before the scheduled time</li>
                      <li>
                        • Meeting link will be sent via messages after Talent confirms meeting
                        request
                      </li>
                      <li>• Rescheduling is allowed 48+ hours before the meeting</li>
                    </ul>
                    <h3 className="font-semibold text-sm mt-4">Community Guidelines</h3>
                    <ul className="text-xs text-muted-foreground space-y-2">
                      <li>• Be respectful and professional during all video sessions</li>
                      <li>
                        • Harassment, discrimination, or inappropriate behavior will not be
                        tolerated
                      </li>
                      <li>• No nudity, sexual content, or explicit material of any kind</li>
                      <li>• Keep conversations relevant to the scheduled topic</li>
                      <li>• Recording sessions requires prior consent from both parties</li>
                      <li>• Maintain confidentiality of any sensitive information shared</li>
                    </ul>
                  </div>
                </form>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      {talentProfile?.id && (
        <div id="reviews">
          <TalentReviews talentProfileId={talentProfile.id} />
        </div>
      )}
    </div>
  );
};

export default BookOneOnOne;
