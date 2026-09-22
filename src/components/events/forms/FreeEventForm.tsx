/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */

// 'use client';

// import React, { useState, useCallback } from 'react';
// import { useForm, SubmitHandler } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import { useRouter } from 'next/navigation';
// import {
//   Calendar,
//   Image as ImageIcon,
//   Users,
//   Upload,
// } from 'lucide-react';
// import { useImageUpload } from '@/hooks/useImageUpload';
// import { useCategories } from '@/hooks/useCategories';
// import { useCreateEvent } from '@/hooks/useEvents';
// import { apiClient } from '@/lib/api-client';
// import { formatEventDateTime, parseCsvEmails } from '@/utils/eventUtils';
// import ImageUpload from '@/components/ui/ImageUpload';
// import MediaUpload, { MediaItem } from '@/components/ui/MediaUpload';
// import InviteFollowers from './InviteFollowers';
// import { FreeEventSchema } from '@/types/event';
// import EnhancedVenueSelector from './EnhancedVenueSelector';
// import ShareInGroups from './ShareInGroups';

// import { Venue } from '@/types/venue';
// import { useUserStore } from '@/stores/userStore';
// import OrganizerOnboardingSection from '../OrganizerOnboardingSection';
// import { useToast } from '@/contexts/ToastContext';

// type FreeEventInput = z.infer<typeof FreeEventSchema>;

// const FreeEventForm = React.memo(() => {
//   const router = useRouter();
// const toast = useToast();
//   const [error, setError] = useState<string | null>(null);
//   const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
//   const [invitedFollowers, setInvitedFollowers] = useState<string[]>([]);
//   const [eventMedia, setEventMedia] = useState<MediaItem[]>([]);
//   const [isPrivate, setIsPrivate] = useState(false);
//   const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
//   const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
//   const [promotionMessage, setPromotionMessage] = useState('');
//   const [organizerCreated, setOrganizerCreated] = useState(false);

//   const isOrganizer = useUserStore((s) => s.isOrganizer());

//   const { uploadFile, uploading: imageUploading } = useImageUpload();
//   const { categories, loading: categoriesLoading } = useCategories();
//   const { createEvent, loading: createLoading } = useCreateEvent();

//   const form = useForm<FreeEventInput>({
//     // @ts-expect-error: Unreachable code error
//     resolver: zodResolver(FreeEventSchema),
//     defaultValues: {
//       eventType: 'public',
//       isFree: true,
//       capacity: 50,
//     },
//   });

//   // Ensure max attendees does not exceed venue capacity
//   const handleCapacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     let value = Number(e.target.value);
//     if (
//       selectedVenue &&
//       selectedVenue.capacity &&
//       value > selectedVenue.capacity
//     ) {
//       value = selectedVenue.capacity;
//     }
//     form.setValue('capacity', value);
//   };

//   const {
//     register,
//     handleSubmit,
//     formState: { errors},
//   } = form;

//   const onSubmit: SubmitHandler<FreeEventInput> = async (data) => {
//     await handleEventSubmit(data, 'published');
//   };

//   const handleDraft = async (data: FreeEventInput) => {
//     await handleEventSubmit(data, 'draft');
//   };

//   const handleEventSubmit = async (
//     data: FreeEventInput,
//     status: 'draft' | 'published'
//   ) => {
//     try {
//       setError(null);

//       let coverImageUrl: string | undefined;
//       if (selectedImageFile) {
//         coverImageUrl = await uploadFile(selectedImageFile, 'event');
//       }

//       // Upload additional media files
//       const mediaUrls: Array<{ url: string; caption: string; type: string }> =
//         [];
//       for (const media of eventMedia) {
//         if (media.file) {
//           try {
//             const mediaUrl = await uploadFile(media.file, 'event');
//             mediaUrls.push({
//               url: mediaUrl,
//               caption: media.caption,
//               type: media.type,
//             });
//           } catch (error) {
//             console.error('Failed to upload media:', error);
//             // Continue with other uploads
//           }
//         }
//       }

//       const eventData = {
//         title: data.title,
//         description: data.description,
//         categoryId: data.categoryId || null,
//         eventType: isPrivate ? 'private' : 'public',
//         eventStatus: status,
//         isFree: true,
//         startDate: formatEventDateTime(data.startDate, data.startTime),
//         endDate: formatEventDateTime(data.startDate, data.endTime),
//         capacity: data.capacity,
//         venueId: selectedVenue?.id || null,
//         coverImageUrl,
//         media: mediaUrls.length > 0 ? mediaUrls : undefined,
//         invitations: invitedFollowers.length > 0 ? invitedFollowers : undefined,
//       };

//       const organizerId = useUserStore.getState().getOrganizerId();
//       if (!organizerId) {
//         throw new Error('Organizer profile required to create events');
//       }

//       const event = await createEvent(eventData, organizerId);

//       // Promote event in selected groups if any
//       if (selectedGroups.length > 0) {
//         try {
//           await apiClient.post(`/groups/events/${event.id}/promote`, {
//             groupIds: selectedGroups,
//             message: promotionMessage.trim(),
//           });
//         } catch (promoteErr) {
//           console.error('Failed to promote event in groups:', promoteErr);
//           // Continue with navigation even if promotion fails
//         }
//       }
//    toast.success(status === 'draft'? 'Event saved as draft successfully': 'Event published successfully ');
//       setTimeout(() => {
//         router.push(`/events/${event.id}`);
//       }, 1000);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : 'An error occurred');
//     }
//   };

//   const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0];
//     if (file && file.type === 'text/csv') {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const text = e.target?.result as string;
//         const emails = parseCsvEmails(text);
//         if (emails.length > 0) {
//           alert(`Added ${emails.length} email invites from CSV`);
//           setInvitedFollowers((prev) => [...prev, ...emails]);
//         }
//       };
//       reader.readAsText(file);
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto">
//       {!isOrganizer && !organizerCreated && (
//         <OrganizerOnboardingSection
//           onSuccess={() => setOrganizerCreated(true)}
//         />
//       )}
//       <div className="mb-8">
//         <h1 className="text-2xl font-bold text-gray-900 mb-2">
//           Create Free Event
//         </h1>
//         <p className="text-gray-600">
//           Create a free community event with no admission fees
//         </p>
//       </div>
//       <div className="bg-white rounded-xl shadow-sm border border-input p-6">
//         <label className="block text-sm font-medium text-gray-700 mb-2">
//           Event Image
//         </label>
//         <div className="flex gap-4">
//           <div className="">
//             <ImageUpload
//               className="!h-[128px] w-[160px]"
//               uploadText=""
//               descriptionText="Upload An Image "
//               onFileSelect={setSelectedImageFile}
//               previewFile={selectedImageFile}
//               onRemove={() => setSelectedImageFile(null)}
//               disabled={createLoading || imageUploading}
//               currentImageCss="!h-[128px] w-[160px]  rounded-lg overflow-hidden"
//               changeButtonCss="text-xs"
//               removeButtonCss="text-xs"
//             />
//           </div>
//           <div className="flex flex-col gap-2 ">
//             <button className="flex items-center justify-center px-4 py-2 rounded-[10px] border border-[#e2deed] leading-6 h-min gap-2 text-sm">
//               <ImageIcon className="h-4 w-4" /> Design With AI
//             </button>
//             <div className="text-sm font-sans text-[#797986]">
//               Create a custom event image using AI
//             </div>
//           </div>
//         </div>
//         <div className="mb-6">
//           <div className="flex items-center justify-between mb-4"></div>
//         </div>

//         {error && (
//           <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
//             <p className="text-red-700 text-sm">{error}</p>
//           </div>
//         )}
//         {/* @ts-expect-error: Unreachable code error */}
//         <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Event Title *
//             </label>
//             <input
//               {...register('title')}
//               type="text"
//               placeholder="Enter event title"
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             />
//             {errors.title && (
//               <p className="mt-1 text-sm text-red-600">
//                 {errors.title.message}
//               </p>
//             )}
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Description
//             </label>
//             <textarea
//               {...register('description')}
//               rows={4}
//               placeholder="Describe your event"
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             />
//             {errors.description && (
//               <p className="mt-1 text-sm text-red-600">
//                 {errors.description.message}
//               </p>
//             )}
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Category
//             </label>
//             <select
//               {...register('categoryId')}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               disabled={categoriesLoading}
//             >
//               <option value="">
//                 {categoriesLoading
//                   ? 'Loading categories...'
//                   : 'Select a category'}
//               </option>
//               {categories.map((category) => (
//                 <option key={category.id} value={category.id}>
//                   {category.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <EnhancedVenueSelector
//             selectedVenue={selectedVenue}
//             onVenueSelect={setSelectedVenue}
//           />

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 <Calendar className="inline w-4 h-4 mr-1" />
//                 Event Date *
//               </label>
//               <input
//                 {...register('startDate')}
//                 type="date"
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Start Time *
//               </label>
//               <input
//                 {...register('startTime')}
//                 type="time"
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 End Time *
//               </label>
//               <input
//                 {...register('endTime')}
//                 type="time"
//                 className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               />
//             </div>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               <Users className="inline w-4 h-4 mr-1" />
//               Maximum Attendees *
//             </label>
//             <input
//               {...register('capacity', { valueAsNumber: true })}
//               type="number"
//               min={1}
//               max={selectedVenue?.capacity || undefined}
//               placeholder={
//                 selectedVenue?.capacity
//                   ? `Max ${selectedVenue.capacity}`
//                   : 'Enter maximum number of attendees'
//               }
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               onChange={handleCapacityChange}
//               value={form.watch('capacity')}
//             />
//             {selectedVenue?.capacity && (
//               <p className="mt-1 text-xs text-gray-500">
//                 Venue capacity: {selectedVenue.capacity}
//               </p>
//             )}
//             {errors.capacity && (
//               <p className="mt-1 text-sm text-red-600">
//                 {errors.capacity.message}
//               </p>
//             )}
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Additional Details
//             </label>
//             <textarea
//               {...register('additionalDetails')}
//               rows={3}
//               placeholder="Any additional information about the event"
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             />
//           </div>

//           <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
//             <div>
//               <label className="block text-sm font-medium text-gray-700">
//                 Private Event
//               </label>
//               <p className="text-xs text-gray-500">
//                 Only invited guests can see and join this event
//               </p>
//             </div>
//             <label className="relative inline-flex items-center cursor-pointer">
//               <input
//                 type="checkbox"
//                 checked={isPrivate}
//                 onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                   setIsPrivate(e.target.checked)
//                 }
//                 className="sr-only peer"
//               />
//               <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//             </label>
//           </div>

//           {/* Event Status removed. Buttons below control status. */}

//           <InviteFollowers
//             onInvitesChange={useCallback((userIds: string[]) => {
//               setInvitedFollowers(userIds);
//             }, [])}
//             selectedUserIds={invitedFollowers}
//           />

//           <div>
//             <h4 className="text-sm font-medium text-gray-700 mb-2">
//               Bulk Invite via CSV
//             </h4>
//             <div className="flex items-center gap-4">
//               <input
//                 type="file"
//                 accept=".csv"
//                 onChange={handleCsvUpload}
//                 className="hidden"
//                 id="csv-upload"
//               />
//               <label
//                 htmlFor="csv-upload"
//                 className="cursor-pointer inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
//               >
//                 <Upload className="h-4 w-4 mr-2" />
//                 Upload CSV
//               </label>
//               <span className="text-sm text-gray-500">
//                 Upload a CSV file with email addresses
//               </span>
//             </div>
//           </div>

//           <MediaUpload
//             media={eventMedia}
//             onMediaChange={setEventMedia}
//             maxItems={10}
//             disabled={createLoading || imageUploading}
//           />

//           <ShareInGroups
//             selectedGroups={selectedGroups}
//             onGroupsChange={setSelectedGroups}
//             promotionMessage={promotionMessage}
//             onMessageChange={setPromotionMessage}
//           />

//           <div className="flex justify-end space-x-4 pt-6 border-t border-input">
//             <button
//               type="button"
//               onClick={() => router.back()}
//               className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="button"
//               disabled={
//                 createLoading ||
//                 imageUploading ||
//                 (!isOrganizer && !organizerCreated)
//               }
//               className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
//               onClick={handleSubmit((data) =>
//                 handleDraft(data as unknown as FreeEventInput)
//               )}
//             >
//               Save as Draft
//             </button>
//             <button
//               type="submit"
//               disabled={
//                 createLoading ||
//                 imageUploading ||
//                 (!isOrganizer && !organizerCreated)
//               }
//               className="px-6 py-2 bg-green-600  text-primary dark:text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               Publish Event
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// });

// FreeEventForm.displayName = 'FreeEventForm';

// export default FreeEventForm;
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Resolver, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Form } from '@/components/ui/Form';
import { toast } from 'sonner';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useCategories } from '@/hooks/useCategories';
import { useCreateEvent } from '@/hooks/useEvents';
import { useGroupsList } from '@/hooks/useGroups';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { apiClient } from '@/lib/api-client';
import { parseCsvEmails } from '@/utils/eventUtils';
import { Venue } from '@/types/venue';
import { useUserStore } from '@/stores/userStore';
import { useToast } from '@/contexts/ToastContext';
import { MediaItem } from '@/components/ui/MediaUpload';
import { FreeEventSchema, VenueProfile } from '@/types/event';
import MerchandiseForm, { Merchandise } from './MerchandiseForm';
import HostTypeSelector from './freeEvent/HostTypeSelector';
import CoverImageUploader from './freeEvent/CoverImageUploader';
import CategorySelector from './freeEvent/CategorySelector';
import EventBasicInfo from './freeEvent/EventBasicInfo';
import EventHighlights from './freeEvent/EventHighlights';
import EventSessionsManager, { RecurrenceRule } from './freeEvent/EventSessions';
import VenueAndCapacity from './freeEvent/VenueAndCapacity';
import VenueProfileEditor from './freeEvent/VenueProfileEditor';
import EventSettingsToggles from './freeEvent/EventSettingsToggles';
import AdditionalMediaUploader from './freeEvent/AdditionalMedia';
import {
  AlertCircle,
  DollarSign,
  ExternalLink,
  Loader2,
  Plus,
  Trash,
  Upload,
  Wallet,
  Youtube,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import InviteFollowers from './InviteFollowers';
import { UnsavedChangesDialog } from '@/components/ui/UnsavedChangesDialog';
import ShareInGroups from './ShareInGroups';
import OrganizerRequiredModal from '@/components/organizer/profile/OrganizerRequiredModal';
import { EventTypeSelector } from './paidEvent/EventTypeSelector';
import { VirtualDetails } from '@/types/event';

export interface EventSession {
  id: string;
  title?: string;
  description?: string;
  date: Date | undefined;
  startTime: string;
  endTime: string;
  endDate: Date | undefined;
}

type EnhancedFreeEventFormData = z.infer<typeof FreeEventSchema>;

// ── YouTube URL regex (mirrors the one in FreeEventSchema) ───────────────────
const YOUTUBE_URL_REGEX =
  /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[a-zA-Z0-9_\-&=?]+$/;

// ── Recurring session generator ───────────────────────────────────────────────
function generateRecurringSessions(
  rule: RecurrenceRule,
  title: string,
  description: string
): Array<{ title: string; description: string; date: string; startTime: string; endTime: string }> {
  const sessions: Array<{
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
  }> = [];

  const [sh, sm] = rule.startTime.split(':').map(Number);
  const [eh, em] = rule.endTime.split(':').map(Number);

  const [year, month, day] = rule.startDate.split('-').map(Number);
  let current = new Date(year, month - 1, day);

  const sessionTitle = title || 'Untitled Event';
  const sessionDescription = description || '';

  if (rule.type === 'daily') {
    for (let i = 0; i < rule.occurrences; i++) {
      const startDT = new Date(current);
      startDT.setHours(sh, sm, 0, 0);
      const endDT = new Date(current);
      endDT.setHours(eh, em, 0, 0);
      sessions.push({
        title: sessionTitle,
        description: sessionDescription,
        date: current.toISOString(),
        startTime: startDT.toISOString(),
        endTime: endDT.toISOString(),
      });
      current = new Date(current);
      current.setDate(current.getDate() + rule.interval);
    }
  } else if (rule.type === 'weekly') {
    const targetDays = rule.daysOfWeek ?? [];
    if (targetDays.length === 0) return sessions;
    let collected = 0;
    const cursor = new Date(current);
    while (collected < rule.occurrences) {
      const dow = cursor.getDay();
      if (targetDays.includes(dow)) {
        const startDT = new Date(cursor);
        startDT.setHours(sh, sm, 0, 0);
        const endDT = new Date(cursor);
        endDT.setHours(eh, em, 0, 0);
        sessions.push({
          title: sessionTitle,
          description: sessionDescription,
          date: new Date(cursor).toISOString(),
          startTime: startDT.toISOString(),
          endTime: endDT.toISOString(),
        });
        collected++;
      }
      if (collected < rule.occurrences) {
        cursor.setDate(cursor.getDate() + 1);
        if (cursor.getDay() === 0 && rule.interval > 1) {
          cursor.setDate(cursor.getDate() + (rule.interval - 1) * 7);
        }
      }
    }
  } else if (rule.type === 'monthly') {
    const targetDay = rule.dayOfMonth ?? 1;
    for (let i = 0; i < rule.occurrences; i++) {
      const occurrence = new Date(current.getFullYear(), current.getMonth(), targetDay);
      const lastDay = new Date(occurrence.getFullYear(), occurrence.getMonth() + 1, 0).getDate();
      occurrence.setDate(Math.min(targetDay, lastDay));
      const startDT = new Date(occurrence);
      startDT.setHours(sh, sm, 0, 0);
      const endDT = new Date(occurrence);
      endDT.setHours(eh, em, 0, 0);
      sessions.push({
        title: sessionTitle,
        description: sessionDescription,
        date: occurrence.toISOString(),
        startTime: startDT.toISOString(),
        endTime: endDT.toISOString(),
      });
      current = new Date(current.getFullYear(), current.getMonth() + rule.interval, 1);
    }
  }

  return sessions;
}

const CreateFreeEvent = () => {
  const router = useRouter();
  const toastContext = useToast();
  const user = useUserStore(s => s.user);
  const userId = user?.id;
  const isOrganizer = useUserStore(s => s.isOrganizer());

  const [error, setError] = useState<string | null>(null);
  const [coverImages, setCoverImages] = useState<MediaItem[]>([]);
  const [invitedFollowers, setInvitedFollowers] = useState<string[]>([]);
  const [csvImportedEmails, setCsvImportedEmails] = useState<string[]>([]);
  const [eventMedia, setEventMedia] = useState<MediaItem[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [venueProfileData, setVenueProfileData] = useState<Partial<VenueProfile>>({});
  const [isVenueProfileModalOpen, setIsVenueProfileModalOpen] = useState(false);

  /** True only when all required venue profile fields are filled */
  const venueProfileFilled =
    !!venueProfileData.description &&
    !!venueProfileData.contactEmail &&
    (venueProfileData.amenities?.length ?? 0) > 0;

  const handleVenueProfileChange = useCallback((profile: Partial<VenueProfile>) => {
    setVenueProfileData(profile);
  }, []);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [promotionMessage, setPromotionMessage] = useState('');
  const [organizerCreated, setOrganizerCreated] = useState(false);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [hostType, setHostType] = useState<'organizer' | 'group'>('organizer');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [merchandise, setMerchandise] = useState<Merchandise[]>([]);
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);
  const [modalDismissed, setModalDismissed] = useState(false);
  const [eventLocationType, setEventLocationType] = useState<'in-person' | 'virtual'>('in-person');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [virtualPlatform, setVirtualPlatform] = useState<string>('');
  const [virtualDetails, setVirtualDetails] = useState<Partial<VirtualDetails>>({});

  // ── YouTube URL state ─────────────────────────────────────────────────────
  const [youtubeVideoUrl, setYoutubeVideoUrl] = useState<string>('');
  const [youtubeUrlError, setYoutubeUrlError] = useState<string>('');

  // ── Recurrence rule state ─────────────────────────────────────────────────
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule | null>(null);

  const [eventSessions, setEventSessions] = useState<EventSession[]>([
    {
      id: '1',
      title: '',
      description: '',
      date: undefined,
      startTime: '',
      endTime: '',
      endDate: undefined,
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [validationErrors, setValidationErrors] = useState<{
    coverImages?: string;
    categories?: string;
    sessions?: string;
    groupId?: string;
    capacity?: string;
    title?: string;
    invitations?: string;
    youtubeVideoUrl?: string;
    venueProfile?: string;
  }>({});

  const { uploadFile, uploading: imageUploading } = useImageUpload();
  const { categories, loading: categoriesLoading } = useCategories();
  const { createEvent, loading: createLoading } = useCreateEvent();
  const [csvUploadStatus, setCsvUploadStatus] = useState<{
    show: boolean;
    count: number;
    duplicates: number;
  }>({ show: false, count: 0, duplicates: 0 });
  const { groups, loading: groupsLoading } = useGroupsList({
    tab: 'myGroups',
    userId,
    isAuthenticated: !!userId,
  });

  const form = useForm<EnhancedFreeEventFormData>({
    resolver: zodResolver(FreeEventSchema) as Resolver<EnhancedFreeEventFormData>,
    defaultValues: {
      title: '',
      description: '',
      venueId: '',
      attendReason: '',
      groupId: '',
      categoryIds: [],
      eventHighlights: [],
      eventType: 'public',
      eventStatus: 'draft',
      eventMode: 'in_person',
      hostedBy: 'organizer',
      isFree: true,
      showAttendeeCount: false,
      youtubeVideoUrl: '',
      isChatEnabled: true,
      showLikeCount: true,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const hasChanges =
      coverImages.length > 0 ||
      selectedCategories.length > 0 ||
      form.getValues('title') !== '' ||
      form.getValues('description') !== '' ||
      eventMedia.length > 0 ||
      highlights.length > 0 ||
      eventSessions.some(s => s.title || s.description || s.date) ||
      merchandise.length > 0 ||
      invitedFollowers.length > 0 ||
      recurrenceRule !== null ||
      youtubeVideoUrl.trim() !== ''; // ← track youtube url changes too

    setHasUnsavedChanges(hasChanges);
  }, [
    coverImages,
    selectedCategories,
    eventMedia,
    highlights,
    eventSessions,
    merchandise,
    invitedFollowers,
    recurrenceRule,
    youtubeVideoUrl,
    form,
  ]);

  const {
    allowNavigation,
    blockNavigation,
    showDialog,
    setShowDialog,
    handleNavigation,
    pendingNavigationRef,
  } = useUnsavedChanges({
    hasUnsavedChanges,
    enabled: !isSubmitting && !isSavingDraft,
  });

  const handleSaveAsDraftFromDialog = async () => {
    setIsSavingDraft(true);
    try {
      await handleDraft();
      allowNavigation();
      setHasUnsavedChanges(false);
      setShowDialog(false);
      setTimeout(() => {
        if (pendingNavigationRef.current) {
          pendingNavigationRef.current();
          pendingNavigationRef.current = null;
        } else {
          router.back();
        }
      }, 100);
    } catch (error) {
      console.error('Failed to save draft:', error);
      blockNavigation();
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleDiscardChanges = () => {
    allowNavigation();
    setHasUnsavedChanges(false);
    setShowDialog(false);
    setTimeout(() => {
      if (pendingNavigationRef.current) {
        pendingNavigationRef.current();
        pendingNavigationRef.current = null;
      } else {
        router.back();
      }
    }, 0);
  };

  const handleCancelNavigation = () => {
    blockNavigation();
    setShowDialog(false);
    pendingNavigationRef.current = null;
  };

  // ── YouTube URL handlers ──────────────────────────────────────────────────
  const validateYoutubeUrl = (url: string): string => {
    if (!url.trim()) return ''; // optional field — empty is always fine
    if (!YOUTUBE_URL_REGEX.test(url.trim()))
      return 'Please enter a valid YouTube URL (e.g. youtube.com/watch?v=... or youtu.be/...)';
    return '';
  };

  const handleYoutubeUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setYoutubeVideoUrl(val);
    // Sync into react-hook-form so Zod can also validate it
    form.setValue('youtubeVideoUrl', val, { shouldValidate: true });
    // Update local inline error for real-time feedback
    setYoutubeUrlError(validateYoutubeUrl(val));
    // Clear the summary-level error as user types
    if (validateYoutubeUrl(val) === '') {
      setValidationErrors(prev => ({ ...prev, youtubeVideoUrl: undefined }));
    }
  };

  const handleCapacityChange = (value: number) => {
    const max = venueProfileData.capacity ?? 50000;
    form.setValue('capacity', Math.min(value, max));
  };

  const handleHostTypeChange = (type: 'organizer' | 'group') => {
    setHostType(type);
    form.setValue('hostedBy', type);
    if (type === 'organizer') {
      setSelectedGroupId('');
      form.setValue('groupId', undefined);
    }
  };

  const handleGroupSelect = (groupId: string) => {
    setSelectedGroupId(groupId);
    form.setValue('groupId', groupId);
    if (groupId) {
      setValidationErrors(prev => ({ ...prev, groupId: undefined }));
    }
  };

  const handleCategoryToggle = (categoryId: string) => {
    const isSelected = selectedCategories.includes(categoryId);
    let newCategories: string[];
    if (isSelected) {
      newCategories = selectedCategories.filter(id => id !== categoryId);
    } else if (selectedCategories.length < 3) {
      newCategories = [...selectedCategories, categoryId];
    } else {
      return;
    }
    setSelectedCategories(newCategories);
    form.setValue('categoryIds', newCategories);
    if (newCategories.length > 0) {
      setValidationErrors(prev => ({ ...prev, categories: undefined }));
    }
  };

  const handleCoverImageFromPicker = useCallback((items: MediaItem[]) => {
    setCoverImages(prev => {
      const combined = [...prev, ...items].slice(0, 5);
      if (combined.length > 0) setValidationErrors(p => ({ ...p, coverImages: undefined }));
      return combined;
    });
  }, []);

  const handleMediaFromPicker = useCallback((items: MediaItem[]) => {
    setEventMedia(prev => [...prev, ...items]);
  }, []);

  const handleCoverImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach(file => {
      if (coverImages.length >= 5) {
        toast.error('Maximum 5 cover images allowed');
        return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        const newMedia: MediaItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: e.target?.result as string,
          caption: '',
          type: 'image',
        };
        setCoverImages(prev => {
          const updated = [...prev, newMedia];
          if (updated.length > 0) {
            setValidationErrors(prev => ({ ...prev, coverImages: undefined }));
          }
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        const newMedia: MediaItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: e.target?.result as string,
          caption: '',
          type: file.type.startsWith('video/') ? 'video' : 'image',
        };
        setEventMedia(prev => [...prev, newMedia]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeCoverImage = (id: string) => setCoverImages(prev => prev.filter(m => m.id !== id));
  const removeMedia = (id: string) => setEventMedia(prev => prev.filter(m => m.id !== id));

  const updateMediaCaption = (id: string, caption: string) =>
    setEventMedia(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));

  const updateCoverImageCaption = (id: string, caption: string) =>
    setCoverImages(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));

  const addHighlight = () => {
    if (highlights.length < 5) setHighlights(prev => [...prev, '']);
  };
  const removeHighlight = (index: number) =>
    setHighlights(prev => prev.filter((_, i) => i !== index));
  const updateHighlight = (index: number, value: string) => {
    if (value.length <= 30) setHighlights(prev => prev.map((h, i) => (i === index ? value : h)));
  };

  const addSession = () => {
    setEventSessions(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        title: '',
        description: '',
        date: undefined,
        startTime: '',
        endTime: '',
        endDate: undefined,
      },
    ]);
  };

  const removeSession = (id: string) => {
    if (eventSessions.length > 1) setEventSessions(prev => prev.filter(s => s.id !== id));
  };

  const updateSession = (id: string, field: keyof EventSession, value: any) => {
    setEventSessions(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, [field]: value } : s));
      if (updated.some(s => s.date && s.startTime && s.endTime)) {
        setValidationErrors(prev => ({ ...prev, sessions: undefined }));
      }
      return updated;
    });
  };

  const handleRecurrenceChange = (rule: RecurrenceRule | null) => {
    setRecurrenceRule(rule);
    if (rule) setValidationErrors(prev => ({ ...prev, sessions: undefined }));
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'text/csv') {
      toast.error('Please upload a valid CSV file');
      event.target.value = '';
      return;
    }
    setIsUploadingCsv(true);
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target?.result as string;
        const emails = parseCsvEmails(text);
        if (emails.length === 0) {
          toast.error('No valid email addresses found in CSV file');
          setIsUploadingCsv(false);
          return;
        }
        const existingEmails = new Set(invitedFollowers);
        const newEmails = emails.filter(email => !existingEmails.has(email));
        const duplicateCount = emails.length - newEmails.length;
        setInvitedFollowers(prev => [...prev, ...newEmails]);
        setCsvImportedEmails(newEmails);
        setCsvUploadStatus({ show: true, count: newEmails.length, duplicates: duplicateCount });
        if (newEmails.length > 0) {
          toast.success(
            `Successfully added ${newEmails.length} email${newEmails.length !== 1 ? 's' : ''} from CSV${
              duplicateCount > 0
                ? ` (${duplicateCount} duplicate${duplicateCount !== 1 ? 's' : ''} skipped)`
                : ''
            }`
          );
        } else if (duplicateCount > 0) {
          toast.info('All emails from CSV were already in your invite list');
        }
        setTimeout(() => setCsvUploadStatus({ show: false, count: 0, duplicates: 0 }), 5000);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        toast.error('Failed to parse CSV file. Please check the format.');
      } finally {
        setIsUploadingCsv(false);
      }
    };
    reader.onerror = () => {
      toast.error('Failed to read CSV file. Please try again.');
      setIsUploadingCsv(false);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const onMerchandiseChange = (updatedMerchandise: Merchandise[]) =>
    setMerchandise(updatedMerchandise);

  const onInvitesChange = useCallback((userIds: string[]) => {
    setInvitedFollowers(userIds);
  }, []);

  // ── Date/time validation ──────────────────────────────────────────────────
  const validateDateTime = (
    date: Date,
    startTime: string,
    endTime: string,
    endDate: Date | undefined
  ): { valid: boolean; error?: string } => {
    if (!date || !startTime || !endTime)
      return { valid: false, error: 'Date and times are required' };

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const sessionDate = new Date(date);
    sessionDate.setHours(0, 0, 0, 0);

    if (sessionDate < now) return { valid: false, error: 'Session date cannot be in the past' };

    const [startHour, startMin] = startTime.split(':').map(Number);

    if (sessionDate.getTime() === now.getTime()) {
      const currentMinutes = new Date().getHours() * 60 + new Date().getMinutes();
      if (startHour * 60 + startMin <= currentMinutes)
        return { valid: false, error: 'Start time cannot be in the past' };
    }

    const [endHour, endMin] = endTime.split(':').map(Number);
    const resolvedEndDate = endDate ?? date;

    const startDateTime = new Date(date);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(resolvedEndDate);
    endDateTime.setHours(endHour, endMin, 0, 0);

    if (endDateTime <= startDateTime)
      return { valid: false, error: 'End date/time must be after start date/time' };

    return { valid: true };
  };

  // ── Form-level validation (called on publish & draft) ─────────────────────
  const validateForm = (): { isValid: boolean; errors: typeof validationErrors } => {
    const errors: typeof validationErrors = {};
    let isValid = true;

    if (coverImages.length === 0) {
      errors.coverImages = 'At least 1 cover image is required';
      isValid = false;
    }

    const title = form.getValues('title');
    if (!title || title.length === 0) {
      errors.title = 'Please add event title';
      isValid = false;
    }

    if (selectedCategories.length === 0) {
      errors.categories = 'Please select at least 1 category';
      isValid = false;
    }

    if (hostType === 'group' && !selectedGroupId) {
      errors.groupId = 'Please select a group to host this event';
      isValid = false;
    }

    if (recurrenceRule) {
      // sessions will be auto-generated — no manual check needed
    } else {
      const validSessions = eventSessions.filter(s => s.date && s.startTime && s.endTime);
      if (validSessions.length === 0) {
        errors.sessions = 'At least one session with date and time is required';
        isValid = false;
      }
    }

    if (eventLocationType === 'virtual') {
      if (!virtualPlatform) {
        errors.sessions = 'Please select a virtual platform';
        isValid = false;
      } else if (virtualPlatform === 'other') {
        if (!virtualDetails.platformName || !virtualDetails.meetingLink) {
          errors.sessions = 'Platform name and meeting link are required';
          isValid = false;
        }
      } else if (!virtualDetails.meetingLink) {
        errors.sessions = 'Meeting link is required for virtual events';
        isValid = false;
      }
    }

    // ── Venue profile required when venue is selected ────────────────────
    if (eventLocationType === 'in-person' && selectedVenue && !venueProfileFilled) {
      errors.venueProfile = 'Please add venue details for this event';
      isValid = false;
    }

    // ── YouTube URL validation ─────────────────────────────────────────────
    const ytError = validateYoutubeUrl(youtubeVideoUrl);
    if (ytError) {
      errors.youtubeVideoUrl = ytError;
      isValid = false;
    }

    return { isValid, errors };
  };

  // ── Main submit handler ───────────────────────────────────────────────────
  const handleEventSubmit = async (
    data: EnhancedFreeEventFormData,
    status: 'draft' | 'published'
  ) => {
    try {
      setIsSubmitting(true);
      setLoadingMessage(status === 'draft' ? 'Saving draft...' : 'Creating event...');

      if (hostType === 'group' && !selectedGroupId)
        throw new Error('Please select a group to host this event');

      // ── Guard: block submit if YouTube URL is invalid ──────────────────
      const ytError = validateYoutubeUrl(youtubeVideoUrl);
      if (ytError) {
        setYoutubeUrlError(ytError);
        throw new Error(ytError);
      }

      const formatDateTime = (date: Date, timeString: string): string => {
        const [hours, minutes] = timeString.split(':');
        const newDate = new Date(date);
        newDate.setHours(parseInt(hours, 10));
        newDate.setMinutes(parseInt(minutes, 10));
        newDate.setSeconds(0);
        newDate.setMilliseconds(0);
        return newDate.toISOString();
      };

      // Cover images: items from picker have no file — use preview (URL) directly
      const coverImageUrls: string[] = [];
      for (const media of coverImages) {
        if (!media.file) {
          // Already uploaded via media picker — preview holds the URL
          coverImageUrls.push(media.preview);
        } else {
          try {
            const imageUrl = await uploadFile(media.file, 'event');
            coverImageUrls.push(imageUrl);
          } catch (error) {
            console.error('Failed to upload cover image:', error);
            throw new Error('Failed to upload one or more cover images. Please try again.');
          }
        }
      }

      if (coverImageUrls.length === 0) throw new Error('At least 1 cover image is required');

      if (eventMedia.length > 0) setLoadingMessage('Uploading additional media...');

      // Additional media: items from picker have no file — use preview (URL) directly
      const mediaUrls: Array<{ url: string; caption: string; type: string }> = [];
      for (const media of eventMedia) {
        if (!media.file) {
          mediaUrls.push({ url: media.preview, caption: media.caption, type: media.type });
        } else {
          try {
            const mediaUrl = await uploadFile(media.file, 'event');
            mediaUrls.push({ url: mediaUrl, caption: media.caption, type: media.type });
          } catch (error) {
            console.error('Failed to upload media:', error);
          }
        }
      }

      setLoadingMessage('Preparing event details...');

      let formattedSessions: Array<{
        title: string;
        description: string;
        date: string;
        startTime: string;
        endTime: string;
      }>;

      if (recurrenceRule) {
        formattedSessions = generateRecurringSessions(
          recurrenceRule,
          data.title,
          data.description ?? ''
        );
        if (formattedSessions.length === 0)
          throw new Error(
            'Could not generate sessions from the recurrence rule. Please check your settings.'
          );
      } else {
        formattedSessions = eventSessions
          .filter(s => s.date && s.startTime && s.endTime)
          .map(session => {
            const validation = validateDateTime(
              session.date!,
              session.startTime,
              session.endTime,
              session.endDate
            );
            if (!validation.valid)
              throw new Error(`Session validation failed: ${validation.error}`);
            try {
              const resolvedEndDate = session.endDate ?? session.date!;
              return {
                title: session.title || data.title || 'Untitled Event',
                description: session.description || data.description || '',
                date: session.date!.toISOString(),
                startTime: formatDateTime(session.date!, session.startTime),
                endTime: formatDateTime(resolvedEndDate, session.endTime),
              };
            } catch (err) {
              console.error('Error formatting session:', err);
              throw new Error('Invalid date or time format in session');
            }
          });

        if (formattedSessions.length === 0)
          throw new Error('At least one session with valid date and time is required');
      }

      const eventData = {
        title: data.title,
        description: data.description,
        categoryIds: selectedCategories,
        eventType: data.eventType,
        isChatEnabled: data.isChatEnabled ?? true,
        eventStatus: status,
        eventMode: eventLocationType === 'in-person' ? 'in_person' : 'virtual',
        virtualDetails:
          eventLocationType === 'virtual' && virtualPlatform
            ? {
                virtualPlatform,
                ...(virtualDetails.meetingLink ? { meetingLink: virtualDetails.meetingLink } : {}),
                ...(virtualPlatform === 'other' && virtualDetails.platformName
                  ? { platformName: virtualDetails.platformName }
                  : {}),
                ...(virtualDetails.accessInstructions
                  ? { accessInstructions: virtualDetails.accessInstructions }
                  : {}),
              }
            : undefined,
        isFree: true,
        capacity: data.capacity,
        venueId: selectedVenue?.id || null,
        venueProfile: selectedVenue && venueProfileFilled ? venueProfileData : undefined,
        attendReason: data.attendReason,
        eventHighlights: highlights.filter(h => h.trim()),
        showAttendeeCount: data.showAttendeeCount,
        groupId: hostType === 'group' ? selectedGroupId : null,
        hostedBy: hostType,
        coverImages: coverImageUrls,
        sessions: formattedSessions,
        ...(recurrenceRule ? { recurrenceRule } : {}),
        merchandise,
        media: mediaUrls.length > 0 ? mediaUrls : undefined,
        // Only send if non-empty and valid
        youtubeVideoUrl: youtubeVideoUrl.trim() || undefined,
        invitations: invitedFollowers.length > 0 ? invitedFollowers : undefined,
        showLikeCount: data.showLikeCount ?? true,
        presetId: selectedPresetId ?? undefined,
      };

      const organizerId = useUserStore.getState().getOrganizerId();
      if (!organizerId) throw new Error('Organizer profile required to create events');

      setLoadingMessage(status === 'draft' ? 'Saving draft...' : 'Publishing event...');
      const event = await createEvent(eventData, organizerId);

      if (selectedGroups.length > 0) {
        setLoadingMessage('Promoting event to groups...');
        try {
          await apiClient.post(`/groups/events/${event.id}/promote`, {
            groupIds: selectedGroups,
            message: promotionMessage.trim(),
          });
        } catch (promoteErr) {
          console.error('Failed to promote event in groups:', promoteErr);
        }
      }

      setHasUnsavedChanges(false);
      allowNavigation();

      toastContext.success(
        status === 'draft' ? 'Event saved as draft successfully' : 'Event published successfully'
      );

      setTimeout(() => router.push(`/events/${event.slug}`), 1000);
    } catch (err) {
      console.error('ERROR in handleEventSubmit:', err);
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      toastContext.error(errorMessage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
      setLoadingMessage('');
    }
  };

  const onSubmit = async (data: EnhancedFreeEventFormData) => {
    const validation = validateForm();
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      setError('Please fix the errors below');
      toastContext.error('Please fix validation errors before publishing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationErrors({});
    setError(null);
    await handleEventSubmit(data, 'published');
  };

  const handleDraft = async () => {
    const minimalErrors: typeof validationErrors = {};
    if (coverImages.length === 0) minimalErrors.coverImages = 'At least 1 cover image is required';
    if (selectedCategories.length === 0)
      minimalErrors.categories = 'Please select at least 1 category';

    // Also validate YouTube URL on draft save
    const ytError = validateYoutubeUrl(youtubeVideoUrl);
    if (ytError) minimalErrors.youtubeVideoUrl = ytError;

    if (Object.keys(minimalErrors).length > 0) {
      setValidationErrors(minimalErrors);
      setError('Please fix the errors below');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toastContext.error('Please fix validation errors before saving draft');
      throw new Error('Validation failed');
    }
    setValidationErrors({});
    setError(null);
    const data = form.getValues();
    await handleEventSubmit(data as EnhancedFreeEventFormData, 'draft');
  };

  const showModal = !isOrganizer && !organizerCreated && !modalDismissed;

  return (
    <>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12  text-primary dark:text-white animate-spin" />
            {loadingMessage && (
              <p className="text-sm  text-primary dark:text-white font-medium">{loadingMessage}</p>
            )}
          </div>
        </div>
      )}

      <UnsavedChangesDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        onSaveAsDraft={handleSaveAsDraftFromDialog}
        onDiscardChanges={handleDiscardChanges}
        onCancel={handleCancelNavigation}
        isSaving={isSavingDraft}
      />

      <OrganizerRequiredModal
        open={showModal}
        onOpenChange={open => {
          if (!open) setModalDismissed(true);
        }}
        onContinue={() => router.push('/create-organizer-profile')}
      />

      <div className="container mx-auto px-4 max-sm:px-0 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Create Free Event</h1>
          <p className="text-muted-foreground">
            Create a free community event with no admission fees
          </p>
        </div>

        {!isOrganizer && !organizerCreated && modalDismissed && (
          <div
            className="flex items-center justify-between gap-4 p-4 rounded-xl text-sm mb-3"
            style={{
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.2)',
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" style={{ color: '#fbbf24' }} />
              <span className="font-medium" style={{ color: '#fcd34d' }}>
                You&rsquo;ll need an Organizer Profile before you can publish this event.
              </span>
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* ── Validation errors summary ── */}
            {(error || Object.values(validationErrors).some(Boolean)) && (
              <div className="p-4 bg-destructive/10 border-2 border-destructive rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
                    <span className=" text-primary dark:text-white text-xs font-bold">!</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-destructive mb-2">
                      {error || 'Please fix the following errors:'}
                    </h4>
                    {Object.values(validationErrors).some(Boolean) && (
                      <ul className="space-y-1">
                        {Object.entries(validationErrors).map(([key, value]) =>
                          value ? (
                            <li
                              key={key}
                              className="text-sm text-destructive flex items-center gap-2"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                              {value}
                            </li>
                          ) : null
                        )}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Host Section */}
            <div className="space-y-2">
              <HostTypeSelector
                hostType={hostType}
                selectedGroupId={selectedGroupId}
                groups={groups}
                groupsLoading={groupsLoading}
                onHostTypeChange={handleHostTypeChange}
                onGroupSelect={handleGroupSelect}
                selectedPresetId={selectedPresetId}
                onPresetChange={setSelectedPresetId}
              />
              {validationErrors.groupId && (
                <p className="text-sm text-destructive flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {validationErrors.groupId}
                </p>
              )}
            </div>

            <EventTypeSelector
              eventLocationType={eventLocationType}
              virtualPlatform={virtualPlatform}
              virtualDetails={virtualDetails}
              onLocationTypeChange={type => {
                setEventLocationType(type);
                if (type === 'in-person') {
                  setVirtualPlatform('');
                  setVirtualDetails({});
                }
              }}
              onVirtualPlatformChange={setVirtualPlatform}
              onVirtualDetailsChange={setVirtualDetails}
              excludePlatforms={['briteside']}
            />

            {/* Cover Images */}
            <div className="space-y-2">
              <CoverImageUploader
                coverImages={coverImages}
                onUpload={handleCoverImageUpload}
                onRemove={removeCoverImage}
                disabled={createLoading || imageUploading}
                onCaptionUpdate={updateCoverImageCaption}
                onMediaSelect={handleCoverImageFromPicker}
              />
              {validationErrors.coverImages && (
                <p className="text-sm text-destructive flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {validationErrors.coverImages}
                </p>
              )}
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <CategorySelector
                categories={categories}
                selectedCategories={selectedCategories}
                onCategoryToggle={handleCategoryToggle}
              />
              {validationErrors.categories && (
                <p className="text-sm text-destructive flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {validationErrors.categories}
                </p>
              )}
            </div>

            {/* Basic Info */}
            <div>
              <EventBasicInfo form={form} error={error} />
              {validationErrors.title && (
                <p className="text-sm text-destructive flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {validationErrors.title}
                </p>
              )}
            </div>
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-3">
              <div>
                <h3 className="text-base font-semibold flex items-center gap-2">
                  YouTube Video Link
                  <span className="text-xs font-normal text-muted-foreground ml-1">(optional)</span>
                </h3>
              </div>

              <div className="space-y-1.5">
                <input
                  type="url"
                  placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
                  value={youtubeVideoUrl}
                  onChange={handleYoutubeUrlChange}
                  className={`w-full rounded-md border bg-background px-3 py-2 text-sm transition-colors outline-none
                    focus:ring-2 focus:ring-ring focus:ring-offset-1
                    ${
                      youtubeUrlError || validationErrors.youtubeVideoUrl
                        ? 'border-destructive focus:ring-destructive'
                        : 'border-input'
                    }`}
                />

                {/* Real-time inline error */}
                {youtubeUrlError && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {youtubeUrlError}
                  </p>
                )}

                {/* Summary-level error (only shown when no inline error is already visible) */}
                {validationErrors.youtubeVideoUrl && !youtubeUrlError && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.youtubeVideoUrl}
                  </p>
                )}
              </div>
            </div>
            {/* Highlights */}
            <EventHighlights
              highlights={highlights}
              onAdd={addHighlight}
              onRemove={removeHighlight}
              onUpdate={updateHighlight}
            />

            {/* Sessions */}
            <div className="space-y-2">
              <EventSessionsManager
                sessions={eventSessions}
                onAdd={addSession}
                onRemove={removeSession}
                onUpdate={updateSession}
                onRecurrenceChange={handleRecurrenceChange}
              />
              {validationErrors.sessions && (
                <p className="text-sm text-destructive flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                  {validationErrors.sessions}
                </p>
              )}
            </div>

            {/* Venue & Capacity */}
            {/* Venue & Capacity - Only for In-Person Events */}
            {eventLocationType === 'in-person' && (
              <div className="space-y-2">
                <VenueAndCapacity
                  form={form}
                  selectedVenue={selectedVenue}
                  onVenueSelect={venue => {
                    setSelectedVenue(venue);
                    form.setValue('venueId', venue?.id);
                    setValidationErrors(prev => ({ ...prev, capacity: undefined }));
                    if (venue) {
                      setIsVenueProfileModalOpen(true);
                      setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                    }
                  }}
                  onCapacityChange={handleCapacityChange}
                  onEditProfile={() => {
                    setIsVenueProfileModalOpen(true);
                    setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                  }}
                  venueProfileFilled={venueProfileFilled}
                />
                {validationErrors.capacity && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.capacity}
                  </p>
                )}
                {validationErrors.venueProfile && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.venueProfile}
                  </p>
                )}

                {/* Venue Profile Modal */}
                {selectedVenue && (
                  <VenueProfileEditor
                    isOpen={isVenueProfileModalOpen}
                    onClose={() => setIsVenueProfileModalOpen(false)}
                    onSave={profile => {
                      handleVenueProfileChange(profile);
                      setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                    }}
                    initialProfile={venueProfileFilled ? (venueProfileData as VenueProfile) : null}
                    venueName={selectedVenue.name}
                  />
                )}
              </div>
            )}

            {/* Event Settings */}
            <EventSettingsToggles form={form} />

            {/* Additional Media */}
            <AdditionalMediaUploader
              media={eventMedia}
              onUpload={handleMediaUpload}
              onRemove={removeMedia}
              onCaptionUpdate={updateMediaCaption}
              disabled={createLoading || imageUploading}
              onMediaSelect={handleMediaFromPicker}
            />

            {/* Merchandise */}
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Event Buy-Ups
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    List event merchandise, special packages and offers for sale at your event
                  </p>
                </div>
              </div>
              <MerchandiseForm
                merchandise={merchandise}
                onMerchandiseChange={onMerchandiseChange}
              />
            </div>

            {merchandise.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Payout</CardTitle>
                  <CardDescription>
                    Connect your bank account to receive payments from ticket sales
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Wallet className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Receive payouts securely</p>
                        <p className="text-sm text-muted-foreground">
                          Connect with Stripe to receive funds directly to your bank account
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="bg-primary hover:bg-primary/90"
                      onClick={() => window.open('https://connect.stripe.com/setup', '_blank')}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Account
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <ShareInGroups
              selectedGroups={selectedGroups}
              onGroupsChange={setSelectedGroups}
              promotionMessage={promotionMessage}
              onMessageChange={setPromotionMessage}
            />

            {/* Invite People */}
            <Card>
              <CardHeader>
                <CardTitle>Invite People</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InviteFollowers onInvitesChange={onInvitesChange} />
                {validationErrors.invitations && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.invitations}
                  </p>
                )}

                <div>
                  <h4 className="font-medium mb-2">Bulk Invite via CSV</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Upload a CSV file with email addresses to invite multiple people at once
                  </p>
                  <div className="flex flex-col gap-3">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCsvUpload}
                      className="hidden"
                      id="csv-upload"
                      disabled={isUploadingCsv}
                    />
                    <div className="flex flex-wrap gap-2">
                      <label
                        htmlFor="csv-upload"
                        className={`cursor-pointer inline-flex items-center w-full justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 ${
                          isUploadingCsv ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {isUploadingCsv ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload CSV
                          </>
                        )}
                      </label>
                    </div>

                    {isUploadingCsv && (
                      <div className="p-3 bg-accent border border-input rounded-md">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 text-accent-foreground animate-spin" />
                          <p className="text-sm text-[#A6A6A6] dark:text-blue-100">
                            Processing CSV file...
                          </p>
                        </div>
                      </div>
                    )}

                    {csvUploadStatus.show && !isUploadingCsv && (
                      <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-md animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex items-start gap-2">
                          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 flex items-center justify-center mt-0.5">
                            <span className=" text-primary dark:text-white text-xs font-bold">
                              ✓
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-green-900 dark:text-green-100">
                              CSV uploaded successfully!
                            </p>
                            <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                              Added {csvUploadStatus.count} new email
                              {csvUploadStatus.count !== 1 ? 's' : ''} to invite list
                              {csvUploadStatus.duplicates > 0 && (
                                <span className="ml-1">
                                  ({csvUploadStatus.duplicates} duplicate
                                  {csvUploadStatus.duplicates !== 1 ? 's' : ''} skipped)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {invitedFollowers.length > 0 && (
                      <div className="p-3 bg-transparent border border-input rounded-md flex justify-between items-center">
                        <p className="text-sm font-medium  text-primary dark:text-white flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                          Total: {invitedFollowers.length}{' '}
                          {invitedFollowers.length === 1 ? 'person' : 'people'} will be invited
                        </p>
                        {csvImportedEmails.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setInvitedFollowers(prev =>
                                prev.filter(email => !csvImportedEmails.includes(email))
                              );
                              setCsvImportedEmails([]);
                            }}
                            className="h-10"
                          >
                            <Trash color="red" />
                          </Button>
                        )}
                      </div>
                    )}

                    {csvImportedEmails.length === 0 && !isUploadingCsv && !csvUploadStatus.show && (
                      <div className="p-3 bg-muted/50 rounded-md border space-y-2 sm:space-y-0 sm:flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium">CSV Example (downloadable)</p>
                          <p className="text-xs text-muted-foreground">
                            One email per line, no headers
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const csv = Array.from(
                              { length: 10 },
                              (_, i) => `user${i + 1}@example.com`
                            ).join('\n');
                            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'emails-demo.csv';
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                        >
                          Download example CSV
                          <ExternalLink className="h-3 w-3 ml-2" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleDraft}
                  disabled={
                    createLoading ||
                    imageUploading ||
                    isSubmitting ||
                    (!isOrganizer && !organizerCreated)
                  }
                >
                  {isSavingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save as Draft'
                  )}
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  onClick={async () => {
                    const validation = validateForm();
                    if (!validation.isValid) {
                      setValidationErrors(validation.errors);
                      setError('Please fix the errors below');
                      toastContext.error('Please fix validation errors before publishing');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      return;
                    }
                    setValidationErrors({});
                    setError(null);
                    const formValues = form.getValues();
                    await handleEventSubmit(formValues as EnhancedFreeEventFormData, 'published');
                  }}
                  disabled={
                    createLoading ||
                    imageUploading ||
                    isSubmitting ||
                    (!isOrganizer && !organizerCreated)
                  }
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    'Publish Event'
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
};

export default CreateFreeEvent;
