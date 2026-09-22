// 'use client';

// import { useAuth } from '@/contexts/AuthContext';
// import { useSocialApi } from '@/hooks/useSocialApi';
// import { useSocialConversations } from '@/hooks/useSocialChat';
// import { apiClient } from '@/lib/api-client';
// import { Story, StoryGroup } from '@/types/social';
// import React, { useEffect, useState } from 'react';
// import StoryModal from './StoryModal';
// import StoryTray from './StoryTray';
// import {
//   Carousel,
//   CarouselContent,
//   CarouselItem,
//   CarouselNext,
//   CarouselPrevious,
// } from '@/components/ui/Carouse';
// import { useRouter } from 'next/navigation';

// interface Conversation {
//   id: string;
//   userAId: string;
//   userBId: string;
//   secondUser?: {
//     id: string;
//     username?: string;
//     firstName?: string;
//     lastName?: string;
//     image?: string;
//   };
// }

// export default function Stories() {
//   const { getStories, deleteStory, viewStory } = useSocialApi();
//   const { user: currentUser } = useAuth();
//   const { startConversation, conversations } = useSocialConversations();
//   // storiesData: StoryGroup[] from API
//   const [storiesData, setStoriesData] = useState<StoryGroup[]>([]);
//   const [open, setOpen] = useState(false);
//   const [activeStoryIdx, setActiveStoryIdx] = useState(0);
//   const [conversationId, setConversationId] = useState<string | null>(null);
//   const router = useRouter();

//   // 🔹 Fetch stories
//   useEffect(() => {
//     (async () => {
//       try {
//         const data = await getStories();
//         setStoriesData(Array.isArray(data) ? data : []);
//       } catch (err) {
//         console.error('Failed to load stories:', err);
//         setStoriesData([]);
//       }
//     })();
//   }, [getStories]);

//   // Flatten all stories for modal
//   const [flatStories, setFlatStories] = useState<Story[]>([]);
//   const [activeGroupIdx, setActiveGroupIdx] = useState<number>(0);
//   const openStory = (groupIdx: number, storyIdx: number) => {
//     setActiveGroupIdx(groupIdx);
//     setActiveStoryIdx(storyIdx);
//     setOpen(true);
//     // Prepare flat stories for modal (current group only)
//     const group = storiesData[groupIdx];
//     setFlatStories(group?.stories || []);
//   };

//   // Story start: mark as viewed if not viewed yet
//   // Accepts either (index) or (story, index) depending on StoriesLib
//   const handleStoryStart = async ( storyIndex?: number) => {
//     let index: number | undefined = undefined;

//     if (typeof storyIndex === 'number') {
//       index = storyIndex;
//     }

//     if (typeof index !== 'number' || index < 0) return;

//     const currentStory = flatStories[index];
//     if (!currentStory) return;

//     if (!currentStory.isViewed) {
//       try {
//         await viewStory(currentStory.id);
//         setFlatStories(prev => prev.map((s, i) => (i === index ? { ...s, isViewed: true } : s)));
//       } catch (err) {
//         const error = err as { response?: { status?: number } };
//         if (error?.response?.status === 410 || error?.response?.status === 403) {
//           // Remove/hide story and continue
//           setFlatStories(prev => prev.filter((_, i) => i !== index));
//           return;
//         }
//         console.error('Failed to mark story as viewed:', err);
//       }
//     }

//     setActiveStoryIdx(index);
//   };

//   // Delete story
//   const handleDelete = async () => {
//     const s = flatStories[activeStoryIdx];
//     if (!s) return;

//     // Close modal immediately to prevent library from accessing invalid state
//     setOpen(false);

//     try {
//       await deleteStory(s.id);
//       const updated = flatStories.filter((st: Story) => st.id !== s.id);

//       // Update states after modal is closed
//       setFlatStories(updated);

//       // Adjust activeStoryIdx for next time modal opens
//       if (updated.length > 0 && activeStoryIdx >= updated.length) {
//         setActiveStoryIdx(updated.length - 1);
//       }

//       // Refresh storiesData
//       const refreshed = await getStories();
//       setStoriesData(Array.isArray(refreshed) ? refreshed : []);
//     } catch (err) {
//       console.error('Failed to delete story:', err);
//     }
//   };

//   // Story creation now lives in `/create-story` route; form will call `useSocialApi().createStory` and redirect to `/social`.
//   // The inline file input and upload logic have been removed to centralize UX in a dedicated page.

//   // Create SeeMore component factory to capture current story data
//   const createSeeMore = (storyData: Story, storyIndex: number) => {
//     // Don't show reply option if current user is viewing their own story
//     const storyOwnerId = storyData.userId || storiesData[activeGroupIdx]?.user?.id;
//     const isOwnStory = storyOwnerId === currentUser?.id;
//     // Owners should not see the reply seeMore; deletion is handled via modal trash button
//     if (isOwnStory) return null;

//     const SeeMoreComponent: React.FC<{
//       story?: Story;
//       action?: (action: string) => void;
//     }> = ({ action }) => {
//       const [reply, setReply] = useState('');
//       const [sending, setSending] = useState(false);

//       const handleReply = async () => {
//         if (!reply.trim() || sending) return;

//         setSending(true);
//         try {
//           // Get the story owner's user ID from our captured data
//           const storyOwnerId = storyData.userId || storiesData[activeGroupIdx]?.user?.id;

//           if (!storyOwnerId) {
//             console.error('Story owner ID not found');
//             return;
//           }

//           // Try to find an existing conversation locally first
//           let currentConversationId = conversationId;
//           if (!currentConversationId) {
//             const existing = (conversations as Conversation[])?.find((c: Conversation) => {
//               // Match by user ids or secondUser payload
//               return (
//                 c.userAId === storyOwnerId ||
//                 c.userBId === storyOwnerId ||
//                 c.secondUser?.id === storyOwnerId
//               );
//             });

//             if (existing) {
//               currentConversationId = existing.id;
//               setConversationId(currentConversationId);
//             } else {
//               // Create (or get) conversation from server
//               const conversation = await startConversation(storyOwnerId);
//               currentConversationId = conversation.id;
//               setConversationId(currentConversationId);
//             }
//           }

//           // Post message directly using apiClient to avoid stale hook closures
//           const payload = {
//             messageType: 'text',
//             content: reply,
//             metadata: {
//               storyId: storyData.id,
//               replyToStory: true,
//               storyUrl: storyData.mediaUrl,
//               storyType: storyData.mediaType,
//               storyIndex: storyIndex,
//               expired: storyData.expiresAt,
//             },
//           };

//           await apiClient.post(
//             `/socialChat/conversations/${currentConversationId}/messages`,
//             payload
//           );

//           setReply(''); // Clear the input after sending
//           // Close the See More view if action is available
//           if (typeof action === 'function') {
//             action('close');
//           }
//         } catch (error) {
//           console.error('Failed to send story reply:', error);
//           // You could show a toast notification here
//         } finally {
//           setSending(false);
//         }
//       };

//       const handleKeyDown = (e: React.KeyboardEvent) => {
//         if (e.key === 'Enter' && !sending) {
//           handleReply();
//         }
//         if (e.key === 'Escape' && typeof action === 'function') {
//           action('close');
//         }
//       };

//       return (
//         <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
//           <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm rounded-full px-4 py-3 shadow-lg">
//             <input
//               type="text"
//               value={reply}
//               onChange={e => setReply(e.target.value)}
//               onKeyDown={handleKeyDown}
//               placeholder="Reply to story..."
//               className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-500 text-sm"
//               autoFocus
//               disabled={sending}
//             />
//             <button
//               onClick={handleReply}
//               className="bg-blue-500 hover:bg-blue-600  text-primary dark:text-white p-2 rounded-full transition-colors duration-200 disabled:opacity-50"
//               disabled={!reply.trim() || sending}
//               aria-label="Send reply"
//             >
//               {sending ? (
//                 <svg
//                   className="w-4 h-4 animate-spin"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                   />
//                 </svg>
//               ) : (
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                   />
//                 </svg>
//               )}
//             </button>
//           </div>
//         </div>
//       );
//     };

//     return SeeMoreComponent;
//   };

//   const createSeeMoreCollapsed = (storyData: Story) => {
//     // Don't show reply button if current user is viewing their own story
//     const storyOwnerId = storyData.userId || storiesData[activeGroupIdx]?.user?.id;
//     const isOwnStory = storyOwnerId === currentUser?.id;

//     // No collapsed seeMore for owners (we provide a dedicated modal-trash delete control)
//     if (isOwnStory) return null;

//     const SeeMoreCollapsed: React.FC<{ toggleMore: () => void }> = ({ toggleMore }) => (
//       <div
//         onClick={toggleMore}
//         className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70  text-primary dark:text-white px-4 py-2 rounded-full cursor-pointer hover:bg-opacity-90 transition-all duration-200 flex items-center gap-2"
//       >
//         <span className="text-sm font-medium">Reply to Story</span>
//         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//         </svg>
//       </div>
//     );

//     return SeeMoreCollapsed;
//   };

//   // Prepare story items for StoriesLib
//   const storyItems =
//     flatStories.map((s: Story, index: number) => ({
//       url: s.mediaUrl,
//       type: s.mediaType === 'video' ? 'video' : 'image',
//       viewsCount: s.viewsCount || 0,
//       __storyId: s.id,
//       props:
//         s.mediaType === 'video'
//           ? {
//               autoPlay: true,
//               muted: true,
//               controls: true,
//               playsInline: true,
//               preload: 'auto',
//               style: { width: '100%', height: '100%', objectFit: 'contain' },
//             }
//           : {},
//       user: storiesData[activeGroupIdx]?.user,
//       isViewed: s.isViewed,
//       userId: s.userId,
//       seeMore: createSeeMore(s, index),
//       seeMoreCollapsed: createSeeMoreCollapsed(s),
//     })) || [];

//   return (
//     <div className="relative w-full py-4">
//       <div className="px-6 py-4  shadow-md rounded-lg">
//         <div className="flex items-center justify-between mb-3">
//           <div className="text-sm font-semibold">Stories</div>
//           <div>
//             <button
//               onClick={() => router.push('/create-story')}
//               className="inline-flex items-center gap-2 text-sm px-3 py-1 rounded-md bg-primary  text-primary dark:text-white hover:bg-primary/90"
//             >
//               Create Story
//             </button>
//           </div>
//         </div>

//         {/* Carousel of story groups */}
//         <Carousel
//           opts={{ align: 'center', loop: false }}
//           className="w-full max-w-6xl mx-auto relative"
//         >
//           <CarouselContent className="-ml-2">
//             {storiesData.map((group: StoryGroup, groupIdx: number) => (
//               <CarouselItem key={group.user?.id || groupIdx} className="basis-auto inline-block">
//                 <div onClick={() => openStory(groupIdx, 0)} className="cursor-pointer">
//                   <StoryTray user={group.user} hasUnviewed={group.hasUnviewed} />
//                 </div>
//               </CarouselItem>
//             ))}
//           </CarouselContent>

//           <CarouselPrevious className="hidden md:flex absolute -left-14 top-1/2 -translate-y-1/2" />
//           <CarouselNext className="hidden md:flex absolute -right-14 top-1/2 -translate-y-1/2" />
//         </Carousel>
//       </div>

//       {/* Story modal */}
//       <StoryModal
//         open={open && storyItems.length > 0 && activeStoryIdx < storyItems.length}
//         onClose={() => setOpen(false)}
//         storyItems={storyItems}
//         currentUser={currentUser}
//         handleDelete={handleDelete}
//         handleStoryStart={handleStoryStart}
//         activeStoryIdx={activeStoryIdx}
//       />
//     </div>
//   );
// }
