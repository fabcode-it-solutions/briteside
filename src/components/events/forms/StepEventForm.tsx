'use client';
import React, { useState, useEffect } from 'react';
import EventCard from '@/components/events/details/EventSelectCard';
import FreeEventForm from './FreeEventForm';
import { z } from 'zod';
import {
  FileText,
  Gift,
  Loader2,
  Calendar,
  Ticket,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import PaidEventForm from './PaidEventForm';
import { Card, CardContent } from '@/components/ui/Card';
import { useDeleteEvent, useMyEvents } from '@/hooks/useEvents';
import { useUserStore } from '@/stores/userStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { Button } from '@/components/ui/Button';
import { useRouter, useParams } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/AlertDialog';

const eventSchema = z.enum(['free', 'paid']);
type EventType = 'free' | 'paid';

const VISIBLE_DRAFTS = 5;

const StepEventFormNew = React.memo(() => {
  const params = useParams();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { organizer } = useUserStore();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [showAllDrafts, setShowAllDrafts] = useState(false);

  const {
    events: draftEvents,
    loading: draftsLoading,
    refetch: refetchDrafts,
  } = useMyEvents({
    eventStatus: 'draft',
    timeFilter: 'all',
    organizerId: organizer?.id,
    limit: showAllDrafts ? 100 : VISIBLE_DRAFTS,
  });

  // Pass refetchDrafts as the success callback
  const { deleteEvent, loading: deleteLoading } = useDeleteEvent(() => {
    refetchDrafts();
  });

  // Read event type from URL params on mount
  useEffect(() => {
    const typeFromParams = params?.type as string;
    if (typeFromParams === 'free' || typeFromParams === 'paid') {
      setEventType(typeFromParams);
      setCurrentStep(2);
    } else {
      // If no valid type in URL, reset to selection screen
      setCurrentStep(1);
      setEventType(null);
    }
  }, [params]);

  const handleContinueEditing = (slug: string) => {
    router.push(`/events/${slug}/edit`);
  };

  const handleDeleteClick = (eventId: string) => {
    setSelectedDraftId(eventId);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDraftId) return;

    try {
      await deleteEvent(selectedDraftId);
      setIsDeleteOpen(false);
      setSelectedDraftId(null);
    } catch (error) {
      console.error('Failed to delete event:', error);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteOpen(false);
    setSelectedDraftId(null);
  };

  const handleFreeClick = () => {
    router.push('/create-event/free');
  };

  const handlePaidClick = () => {
    router.push('/create-event/paid');
  };

  const handleBackToSelection = () => {
    router.push('/events/create-event');
    setCurrentStep(1);
    setEventType(null);
    setError(null);
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const visibleDrafts = showAllDrafts ? draftEvents : draftEvents?.slice(0, VISIBLE_DRAFTS);

  // Get the title of the event being deleted for confirmation dialog
  const draftToDelete = draftEvents?.find(d => d.id === selectedDraftId);

  if (currentStep === 1) {
    return (
      <>
        <div className="flex flex-col items-center justify-center container mx-auto px-4 py-8 max-w-4xl max-sm:px-0">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Create Your Event</h1>
            <p className="text-muted-foreground">
              Choose the type of event you&rsquo;d like to create
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <EventCard
              icon={
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Gift className="w-8 h-8 text-primary dark:text-white" />
                </div>
              }
              title="Free Event"
              description="Create a free event for your community. No ticket sales or admission fees."
              points={['No payment processing', 'Simple registration', 'Easy to set up']}
              buttonText="Create Free Event"
              onClick={handleFreeClick}
              highlightColor="text-green-500"
              buttonBg="bg-green-500"
            />

            <EventCard
              icon={
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Ticket className="w-8 h-8 text-primary dark:text-white" />
                </div>
              }
              title="Paid Event"
              description="Sell tickets and manage multiple admission tiers with different pricing."
              points={['Multiple ticket tiers', 'Payment processing', 'Revenue tracking']}
              buttonText="Create Paid Event"
              onClick={handlePaidClick}
              highlightColor="text-blue-500"
              buttonBg="bg-blue-500"
            />
          </div>

          {error && <p className="text-red-500 mt-2">{error}</p>}
        </div>
        {draftEvents && draftEvents.length > 0 && (
          <div className="container mx-auto md:px-4 max-w-4xl mt-12 mb-14 md:mb-8">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-semibold">Saved Drafts</h2>
              <span className="text-sm text-muted-foreground">({draftEvents.length})</span>
            </div>

            {draftsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-3">
                {visibleDrafts?.map(draft => (
                  <Card key={draft.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium truncate">
                              {draft.title || 'Untitled Event'}
                            </h3>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                draft.isFree
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                              }`}
                            >
                              {draft.isFree ? 'Free' : 'Paid'}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {draft.startDate && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(draft.startDate)}
                              </span>
                            )}
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() => draft.slug && handleContinueEditing(draft.slug)}
                            >
                              <Pencil className="w-4 h-4 mr-2" />
                              Continue Editing
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="cursor-pointer text-destructive"
                              onClick={() => handleDeleteClick(draft.id)}
                              disabled={deleteLoading || selectedDraftId === draft.id}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete Draft
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {draftEvents.length > VISIBLE_DRAFTS && (
                  <div className="flex justify-center mt-4">
                    <Button variant="outline" onClick={() => setShowAllDrafts(prev => !prev)}>
                      {showAllDrafts ? 'Show less' : 'Show more'}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!draftsLoading && (!draftEvents || draftEvents.length === 0) && (
          <div className="container mx-auto px-4 max-w-4xl mt-12 mb-8">
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Draft Events</h3>
                <p className="text-muted-foreground text-sm">
                  You don&lsquo;t have any saved drafts. Create a new event to get started.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Draft Event?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete &quot;
                {draftToDelete?.title || 'this event'}&quot;? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleDeleteCancel} disabled={deleteLoading}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  if (eventType === 'free') {
    return <FreeEventForm />;
  }

  if (eventType === 'paid') {
    return <PaidEventForm onBack={handleBackToSelection} />;
  }

  return null;
});

StepEventFormNew.displayName = 'StepEventFormNew';

export default StepEventFormNew;
