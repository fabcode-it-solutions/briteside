import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { VirtualDetails, VirtualPlatform, VIRTUAL_PLATFORMS } from '@/types/event';
import { Settings } from 'lucide-react';

interface EventTypeSelectorProps {
  eventLocationType: 'in-person' | 'virtual';
  virtualPlatform: string;
  virtualDetails: Partial<VirtualDetails>;
  onLocationTypeChange: (type: 'in-person' | 'virtual') => void;
  onVirtualPlatformChange: (platform: string) => void;
  onVirtualDetailsChange: (details: Partial<VirtualDetails>) => void;
  excludePlatforms?: VirtualPlatform[];
}

// Platform display names
const PLATFORM_LABELS: Record<VirtualPlatform, string> = {
  briteside: 'Briteside Video Platform',
  zoom: 'Zoom',
  google_meet: 'Google Meet',
  microsoft_teams: 'Microsoft Teams',
  webex: 'Webex',
  skype: 'Skype',
  discord: 'Discord',
  twitch: 'Twitch',
  youtube_live: 'YouTube Live',
  facebook_live: 'Facebook Live',
  other: 'Other',
};

// Duration options in minutes
const DURATION_OPTIONS = [
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1.5 hours' },
  { value: '120', label: '2 hours' },
];

// Calculate Briteside cost based on attendees
const calculateBritesideCost = (attendees: number): number => {
  if (attendees <= 50) return 0;
  if (attendees <= 120) return 10;
  if (attendees <= 200) return 15;
  return 15; // Max tier
};

export const EventTypeSelector: React.FC<EventTypeSelectorProps> = ({
  eventLocationType,
  virtualPlatform,
  virtualDetails,
  onLocationTypeChange,
  onVirtualPlatformChange,
  onVirtualDetailsChange,
  excludePlatforms = [],
}) => {
  const [showBritesideDialog, setShowBritesideDialog] = useState(false);
  const [britesideAttendees, setBritesideAttendees] = useState<string>(
    virtualDetails.maxAttendees?.toString() || ''
  );
  const [britesideDuration, setBritesideDuration] = useState<string>(
    virtualDetails.duration?.toString() || ''
  );
  const [britesideCost, setBritesideCost] = useState<number>(
    calculateBritesideCost(virtualDetails.maxAttendees || 0)
  );
  const [attendeeError, setAttendeeError] = useState<string>('');

  // Sync state when virtualDetails changes externally
  useEffect(() => {
    if (virtualPlatform === 'briteside') {
      setBritesideAttendees(virtualDetails.maxAttendees?.toString() || '');
      setBritesideDuration(virtualDetails.duration?.toString() || '');
      setBritesideCost(calculateBritesideCost(virtualDetails.maxAttendees || 0));
    }
  }, [virtualDetails.maxAttendees, virtualDetails.duration, virtualPlatform]);

  const handlePlatformChange = (platform: string) => {
    onVirtualPlatformChange(platform);
    // Reset virtual details when platform changes
    onVirtualDetailsChange({
      virtualPlatform: platform as VirtualPlatform,
    });

    // Open Briteside dialog when selected
    if (platform === 'briteside') {
      setShowBritesideDialog(true);
    }
  };

  const updateVirtualDetail = <K extends keyof VirtualDetails>(
    field: K,
    value: VirtualDetails[K]
  ) => {
    onVirtualDetailsChange({
      ...virtualDetails,
      virtualPlatform: virtualPlatform as VirtualPlatform,
      [field]: value,
    });
  };

  const handleBritesideConfirm = () => {
    const attendees = parseInt(britesideAttendees) || 0;
    const duration = parseInt(britesideDuration) || 0;

    onVirtualDetailsChange({
      ...virtualDetails,
      virtualPlatform: 'briteside',
      maxAttendees: attendees,
      duration: duration,
    });

    setShowBritesideDialog(false);
  };

  const isBritesideValid =
    britesideAttendees &&
    britesideDuration &&
    parseInt(britesideAttendees) >= 1 &&
    parseInt(britesideAttendees) <= 200 &&
    !attendeeError;

  return (
    <>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Event Type</CardTitle>
          <CardDescription>Choose whether your event will be in-person or virtual</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={eventLocationType}
            onValueChange={value => {
              onLocationTypeChange(value as 'in-person' | 'virtual');
              if (value === 'in-person') {
                onVirtualPlatformChange('');
                onVirtualDetailsChange({});
              }
            }}
            className="sm:flex gap-4 "
          >
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
              <RadioGroupItem value="in-person" id="event-type-in-person" />
              <label htmlFor="event-type-in-person" className="flex-1 cursor-pointer">
                <div className="font-medium">In-Person</div>
                <div className="text-sm text-muted-foreground">
                  Attendees will meet at a physical location
                </div>
              </label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
              <RadioGroupItem value="virtual" id="event-type-virtual" />
              <label htmlFor="event-type-virtual" className="flex-1 cursor-pointer">
                <div className="font-medium">Virtual</div>
                <div className="text-sm text-muted-foreground">Attendees will join online</div>
              </label>
            </div>
          </RadioGroup>

          {eventLocationType === 'virtual' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Virtual Platform <span className="text-destructive">*</span>
                </label>
                <Select value={virtualPlatform} onValueChange={handlePlatformChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a platform" />
                  </SelectTrigger>
                  <SelectContent position="popper" side="top" className="z-50">
                    {VIRTUAL_PLATFORMS.filter(p => !excludePlatforms.includes(p)).map(platform => (
                      <SelectItem key={platform} value={platform}>
                        {PLATFORM_LABELS[platform]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Briteside Platform - Show summary and edit button */}
              {virtualPlatform === 'briteside' && (
                <div className="space-y-4 p-4 border rounded-lg bg-primary/5 border-primary/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-sm">Briteside Video Platform</h4>
                      <p className="text-xs text-muted-foreground">
                        Browser-based video with built-in event tools
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowBritesideDialog(true)}
                    >
                      <Settings className="h-4 w-4 mr-1" />
                      Configure
                    </Button>
                  </div>

                  {virtualDetails.maxAttendees && virtualDetails.duration ? (
                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground">Attendees</p>
                        <p className="font-medium">{virtualDetails.maxAttendees}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="font-medium">
                          {virtualDetails.duration >= 60
                            ? `${virtualDetails.duration / 60} hour${virtualDetails.duration > 60 ? 's' : ''}`
                            : `${virtualDetails.duration} minutes`}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-muted-foreground">Cost</p>
                        <p className="font-medium">
                          {calculateBritesideCost(virtualDetails.maxAttendees) === 0 ? (
                            <span className="text-green-600">Free</span>
                          ) : (
                            `$${calculateBritesideCost(virtualDetails.maxAttendees)}`
                          )}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-destructive">
                      Please configure your Briteside meeting settings
                    </p>
                  )}
                </div>
              )}

              {/* Other Platform - Platform Name and Meeting Link */}
              {virtualPlatform === 'other' && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Platform Name <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter platform name"
                      value={virtualDetails.platformName || ''}
                      onChange={e => updateVirtualDetail('platformName', e.target.value)}
                    />
                    {!virtualDetails.platformName && (
                      <p className="text-xs text-muted-foreground">
                        Platform name is required when using &quot;Other&quot;.
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Meeting Link <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={virtualDetails.meetingLink || ''}
                      onChange={e => updateVirtualDetail('meetingLink', e.target.value)}
                    />
                    {!virtualDetails.meetingLink && (
                      <p className="text-xs text-muted-foreground">
                        A meeting link is required to proceed.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Non-briteside, non-other platforms - Meeting Link only */}
              {virtualPlatform &&
                virtualPlatform !== 'briteside' &&
                virtualPlatform !== 'other' && (
                  <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Meeting Link <span className="text-destructive">*</span>
                      </label>
                      <Input
                        type="url"
                        placeholder="https://..."
                        value={virtualDetails.meetingLink || ''}
                        onChange={e => updateVirtualDetail('meetingLink', e.target.value)}
                      />
                      {!virtualDetails.meetingLink && (
                        <p className="text-xs text-muted-foreground">
                          A meeting link is required to proceed.
                        </p>
                      )}
                    </div>
                  </div>
                )}

              {/* Optional Access Instructions - shown for all virtual platforms */}
              {virtualPlatform && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Access Instructions (optional)</label>
                  <Input
                    type="text"
                    placeholder="Any special instructions for joining..."
                    value={virtualDetails.accessInstructions || ''}
                    onChange={e => updateVirtualDetail('accessInstructions', e.target.value)}
                  />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Briteside Configuration Dialog */}
      <Dialog open={showBritesideDialog} onOpenChange={setShowBritesideDialog}>
        <DialogContent className="sm:max-w-md max-h-[90vh] p-0 overflow-visible flex flex-col p-4">
          <div className="overflow-y-auto overflow-x-visible flex-1">
            <DialogHeader>
              <DialogTitle>Briteside Video Platform</DialogTitle>
              <DialogDescription>The smarter way to host your virtual events.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                <div className="flex items-start gap-2">
                  <span className=" text-primary dark:text-white mt-0.5">✓</span>
                  <p className="text-sm">
                    <span className="font-medium">No extra software needed</span> — runs right in
                    the browser, no downloads required
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className=" text-primary dark:text-white mt-0.5">✓</span>
                  <p className="text-sm">
                    <span className="font-medium">Built-in event tools</span> — ticketing, check-in
                    & chat all in one place
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className=" text-primary dark:text-white mt-0.5">✓</span>
                  <p className="text-sm">
                    <span className="font-medium">Free for up to 50 attendees</span> — Zoom charges
                    from day one
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className=" text-primary dark:text-white mt-0.5">✓</span>
                  <p className="text-sm">
                    <span className="font-medium">No time limits on free tier</span> — up to 2 hours
                    with no surprise cut-offs
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Number of Attendees</label>
                <Input
                  type="number"
                  min="1"
                  max="200"
                  placeholder="1-200 attendees"
                  value={britesideAttendees}
                  onChange={e => {
                    const val = e.target.value;

                    // Allow empty value for clearing the input
                    if (val === '') {
                      setBritesideAttendees('');
                      setAttendeeError('Minimum 1 attendee required');
                      setBritesideCost(0);
                      return;
                    }

                    const num = parseInt(val);

                    // Prevent entering more than 200
                    if (num > 200) {
                      return; // Don't update the state
                    }

                    // Set error for values less than 1
                    if (num < 1) {
                      setAttendeeError('Minimum 1 attendee required');
                    } else {
                      setAttendeeError('');
                    }

                    setBritesideAttendees(val);
                    setBritesideCost(calculateBritesideCost(num));
                  }}
                  className={attendeeError ? 'border-red-500' : ''}
                />
                {attendeeError ? (
                  <p className="text-xs text-red-500">{attendeeError}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Max 200 attendees</p>
                )}
              </div>

              <div className="space-y-2">
                <Select value={britesideDuration} onValueChange={setBritesideDuration}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent position="popper" side="top" className="z-99999">
                    {DURATION_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Max 2 hours per meeting</p>
              </div>

              {britesideAttendees && (
                <div className="p-4 rounded-lg bg-muted border">
                  <p className="text-sm font-medium mb-2">Pricing Summary</p>
                  <div className="text-sm space-y-1">
                    <p>
                      1–50 attendees: <span className="font-medium text-green-600">Free</span>
                    </p>
                    <p>
                      51–120 attendees: <span className="font-medium">$10</span>
                    </p>
                    <p>
                      121–200 attendees: <span className="font-medium">$15</span>
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-base font-semibold">
                      Your cost:{' '}
                      {britesideCost === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `$${britesideCost}`
                      )}
                    </p>
                  </div>
                </div>
              )}

              <Button
                type="button"
                className="w-full"
                disabled={!isBritesideValid}
                onClick={handleBritesideConfirm}
              >
                Confirm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
