/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  ArrowLeft,
  QrCode,
  Download,
  Info,
  Eye,
  EyeOff,
  Copy,
  Video,
  Clock,
  Link2,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import QRCode from '@/components/ui/QRCode';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Separator } from '../ui/Separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/Dialog';
import TicketShareButton from './TicketShareButton';
import { EventWithDetails, ticket as TicketType, VirtualDetails } from '@/types/event';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import AddToCalendarButton from '../wallet/AddToCalender';

interface TicketPageProps {
  tickets: TicketType[];
  event: EventWithDetails;
  virtualDetails?: VirtualDetails;
}

// ── Date helpers for add-to-calendar-button-react ───────────────────────────
/** Returns "YYYY-MM-DD" */
const toDateStr = (d: Date): string => d.toISOString().split('T')[0];
/** Returns "HH:MM" in 24-hour format */
const toTimeStr = (d: Date): string =>
  d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const TicketPage = ({ event, tickets, virtualDetails }: TicketPageProps) => {
  const router = useRouter();

  // Handle nested event object structure
  const eventData = (event as any).event || event;

  const [currentTicketIndex, setCurrentTicketIndex] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [showMeetingLink, setShowMeetingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-2">Ticket Not Found</h1>
        <p className="text-muted-foreground mb-4">
          The ticket you&rsquo;re looking for doesn&rsquo;t exist.
        </p>
        <Button onClick={() => router.back()}>Back to Profile</Button>
      </div>
    );
  }

  const currentTicket = tickets[currentTicketIndex];
  const sessions = Array.isArray((eventData as any).sessions) ? (eventData as any).sessions : [];
  let parsedQr: any = null;
  try {
    parsedQr = currentTicket?.qrCode ? JSON.parse(currentTicket.qrCode) : null;
  } catch {
    parsedQr = null;
  }
  let selectedSession =
    sessions.length && (currentTicket as any)?.eventScheduleId
      ? sessions.find((s: any) => s.id === (currentTicket as any).eventScheduleId)
      : null;
  if (!selectedSession && sessions.length) {
    const candidateStart = parsedQr?.sessionStartTime || parsedQr?.eventStartDate;
    if (candidateStart) {
      const candidateStartMs = new Date(candidateStart).getTime();
      selectedSession =
        sessions.find((s: any) => new Date(s.startTime).getTime() === candidateStartMs) || null;
    }
  }
  const qrStart = parsedQr?.sessionStartTime || parsedQr?.eventStartDate;
  const qrEnd = parsedQr?.sessionEndTime || null;
  const displayStart = selectedSession?.startTime || qrStart || (eventData as any).startDate;
  const displayEnd = selectedSession?.endTime || qrEnd || null;

  // ── Resolved dates for Add to Calendar ──────────────────────────────────
  const calStartDate = displayStart ? new Date(displayStart) : null;
  const calEndDate = displayEnd ? new Date(displayEnd) : calStartDate;
  const calLocation = eventData.venue?.name
    ? [eventData.venue.name, eventData.venue.address, eventData.venue.city, eventData.venue.state]
        .filter(Boolean)
        .join(', ')
    : undefined;

  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return 'Date TBD';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Date TBD';
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString?: string | Date) => {
    if (!dateString) return 'Time TBD';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Time TBD';
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: string) => {
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum === 0) return 'Free';
    return `$${priceNum.toFixed(2)}`;
  };

  const nextTicket = () => {
    setCurrentTicketIndex(prev => (prev + 1) % tickets.length);
  };

  const prevTicket = () => {
    setCurrentTicketIndex(prev => (prev - 1 + tickets.length) % tickets.length);
  };

  const handleShowQRCode = () => {
    setShowQRModal(true);
  };

  const convertImageToBase64 = async (img: HTMLImageElement): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (img.src.startsWith('data:')) {
        resolve(img.src);
        return;
      }

      const tryCanvas = () => {
        if (img.complete && img.naturalHeight !== 0) {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0);
              const dataUrl = canvas.toDataURL('image/png');
              resolve(dataUrl);
              return true;
            }
          } catch (e) {
            console.warn('Direct canvas conversion failed (likely tainted):', e);
          }
        }
        return false;
      };

      const tryProxyFetch = () => {
        const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(img.src)}`;
        fetch(proxyUrl)
          .then(res => {
            if (!res.ok) throw new Error('Proxy fetch failed');
            return res.blob();
          })
          .then(blob => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = () => {
              console.warn('FileReader failed, using original src');
              resolve(img.src);
            };
            reader.readAsDataURL(blob);
          })
          .catch(err => {
            console.warn('Proxy fetch failed, using original src:', err);
            resolve(img.src);
          });
      };

      if (!tryCanvas()) {
        tryProxyFetch();
      }
    });
  };

  const cropImageToCover = async (img: HTMLImageElement): Promise<string> => {
    const getProxyUrl = (src: string) => {
      if (src.startsWith('data:')) return src;
      return `/api/proxy-image?url=${encodeURIComponent(src)}`;
    };

    try {
      const response = await fetch(getProxyUrl(img.src));
      if (!response.ok) throw new Error('Proxy fetch failed');

      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);

      const containerWidth = img.offsetWidth || bitmap.width;
      const containerHeight = img.offsetHeight || bitmap.height;

      const canvas = document.createElement('canvas');
      canvas.width = containerWidth;
      canvas.height = containerHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error('No context');

      const sourceRatio = bitmap.width / bitmap.height;
      const targetRatio = containerWidth / containerHeight;

      let sx, sy, sWidth, sHeight;

      if (sourceRatio > targetRatio) {
        sHeight = bitmap.height;
        sWidth = sHeight * targetRatio;
        sx = (bitmap.width - sWidth) / 2;
        sy = 0;
      } else {
        sWidth = bitmap.width;
        sHeight = sWidth / targetRatio;
        sx = 0;
        sy = (bitmap.height - sHeight) / 2;
      }

      ctx.drawImage(bitmap, sx, sy, sWidth, sHeight, 0, 0, containerWidth, containerHeight);
      return canvas.toDataURL('image/png');
    } catch (e) {
      console.warn('Proxy crop failed, falling back to original src:', e);
      return img.src;
    }
  };

  const captureTicketToCanvas = async (element: HTMLElement): Promise<HTMLCanvasElement> => {
    const originalImages = element.getElementsByTagName('img');
    const imageMap = new Map<string, string>();

    Array.from(originalImages).forEach((img, i) => {
      const id = `img-${i}`;
      img.setAttribute('data-pdf-id', id);
    });

    for (const img of Array.from(originalImages)) {
      try {
        let base64;
        if (img.classList.contains('ticket-cover-image')) {
          base64 = await cropImageToCover(img);
        } else {
          base64 = await convertImageToBase64(img);
        }

        const id = img.getAttribute('data-pdf-id');
        if (id) imageMap.set(id, base64);
      } catch (error) {
        console.warn('Failed to convert image:', error);
      }
    }

    const clone = element.cloneNode(true) as HTMLElement;
    clone.classList.add('pdf-capture-mode');

    const PDF_WIDTH = 800;

    clone.style.position = 'fixed';
    clone.style.left = '0';
    clone.style.top = '0';
    clone.style.zIndex = '-9999';
    clone.style.width = `${PDF_WIDTH}px`;
    clone.style.height = 'auto';
    clone.style.backgroundColor = '#ffffff';
    clone.style.opacity = '0';

    document.body.appendChild(clone);

    const pdfHeight = clone.scrollHeight;
    clone.style.height = `${pdfHeight}px`;

    for (const [id, base64] of imageMap) {
      const clonedImg = clone.querySelector(`img[data-pdf-id="${id}"]`) as HTMLImageElement;

      if (clonedImg) {
        clonedImg.src = base64;
        clonedImg.removeAttribute('crossorigin');

        if (clonedImg.classList.contains('ticket-cover-image')) {
          if (base64 && base64.startsWith('data:')) {
            clonedImg.style.objectFit = 'fill';
            clonedImg.style.width = '100%';
            clonedImg.style.height = '100%';
            clonedImg.classList.remove('object-cover');
          }
        } else {
          clonedImg.style.objectFit = 'cover';
        }
      }
    }

    Array.from(originalImages).forEach(img => {
      img.removeAttribute('data-pdf-id');
    });

    const originalCanvases = element.querySelectorAll('canvas');
    const clonedCanvases = clone.querySelectorAll('canvas');

    Array.from(originalCanvases).forEach((canvas, index) => {
      const clonedCanvas = clonedCanvases[index];
      if (clonedCanvas) {
        const ctx = clonedCanvas.getContext('2d');
        if (ctx) {
          clonedCanvas.width = canvas.width;
          clonedCanvas.height = canvas.height;
          ctx.drawImage(canvas, 0, 0);
        }
      }
    });

    const cloneImages = Array.from(clone.getElementsByTagName('img'));
    await Promise.all(
      cloneImages.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
          setTimeout(resolve, 2000);
        });
      })
    );

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      allowTaint: false,
      foreignObjectRendering: false,
      imageTimeout: 0,
      width: PDF_WIDTH,
      height: pdfHeight,
      windowWidth: PDF_WIDTH,
      onclone: clonedDoc => {
        const clonedEl = clonedDoc.querySelector('.pdf-capture-mode') as HTMLElement;
        if (clonedEl) {
          clonedEl.style.opacity = '1';
        }
      },
      ignoreElements: element => {
        return element.classList?.contains('no-print') || false;
      },
    });

    document.body.removeChild(clone);
    return canvas;
  };

  const getPdfStyleOverride = () => `
    .pdf-capture-mode,
    .pdf-capture-mode * {
      color: rgb(0, 0, 0) !important;
      border-color: rgb(229, 231, 235) !important;
      box-sizing: border-box !important;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji" !important;
      line-height: 1.4 !important;
    }
    .pdf-capture-mode {
      padding: 24px !important;
      background: #ffffff !important;
    }
    .pdf-capture-mode .shadow, 
    .pdf-capture-mode .shadow-sm, 
    .pdf-capture-mode [class*="shadow"] {
      box-shadow: none !important;
    }
    .pdf-capture-mode .rounded-lg,
    .pdf-capture-mode .rounded-xl {
      border-radius: 12px !important;
      overflow: hidden !important;
      border: 1px solid #e5e7eb !important;
    }
    .pdf-capture-mode .p-6 { padding: 16px !important; }
    .pdf-capture-mode .p-4 { padding: 12px !important; }
    .pdf-capture-mode h1 { font-size: 22px !important; margin: 0 0 12px !important; }
    .pdf-capture-mode h3 { font-size: 16px !important; margin: 0 0 8px !important; }
    .pdf-capture-mode .text-sm { font-size: 12px !important; }
    .pdf-capture-mode .text-xs { font-size: 11px !important; }
    .pdf-capture-mode .pdf-visible {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      visibility: visible !important;
    }
    .pdf-capture-mode .text-primary,
    .pdf-capture-mode [class*="text-primary"] {
      color: rgb(59, 130, 246) !important;
    }
    .pdf-capture-mode .text-muted-foreground,
    .pdf-capture-mode [class*="text-muted-foreground"] {
      color: rgb(107, 114, 128) !important;
    }
    .pdf-capture-mode .text-green-600,
    .pdf-capture-mode [class*="text-green-600"] {
      color: rgb(22, 163, 74) !important;
    }
    .pdf-capture-mode .text-gray-600,
    .pdf-capture-mode [class*="text-gray-600"] {
      color: rgb(75, 85, 99) !important;
    }
    .pdf-capture-mode .bg-card,
    .pdf-capture-mode [class*="bg-card"] {
      background-color: rgb(255, 255, 255) !important;
    }
    .pdf-capture-mode .bg-primary,
    .pdf-capture-mode [class*="bg-primary"] {
      background-color: rgb(59, 130, 246) !important;
    }
    .pdf-capture-mode .bg-gray-900,
    .pdf-capture-mode [class*="bg-gray-900"] {
      background-color: rgb(17, 24, 39) !important;
    }
    .pdf-capture-mode .bg-black\\/80,
    .pdf-capture-mode [class*="bg-black"] {
      background-color: rgba(0, 0, 0, 0.8) !important;
    }
    .pdf-capture-mode .bg-black\\/20 {
      background-color: rgba(0, 0, 0, 0.1) !important;
    }
    .pdf-capture-mode .border,
    .pdf-capture-mode [class*="border"] {
      border-color: rgb(229, 231, 235) !important;
    }
    .pdf-capture-mode .h-48,
    .pdf-capture-mode [class*="h-48"] {
      height: 192px !important;
    }
    .pdf-capture-mode .ticket-badge {
      position: absolute !important;
      z-index: 99 !important;
      opacity: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      background-color: #18181b !important;
      color: #ffffff !important;
      border: 1px solid rgba(255,255,255,0.2) !important;
      padding: 4px 8px !important;
      border-radius: 9999px !important;
      text-align: center !important;
    }
    .pdf-capture-mode .badge-category {
       top: 16px !important;
       left: 16px !important;
       right: auto !important;
    }
    .pdf-capture-mode .badge-type {
       top: 16px !important;
       right: 16px !important;
       left: auto !important;
    }
    .pdf-capture-mode .ticket-cover-image {
       object-fit: cover !important;
       width: 100% !important;
       height: 220px !important;
    }
    .pdf-capture-mode .grid-cols-2 {
      grid-template-columns: 1fr !important;
    }
    .pdf-capture-mode .gap-4 { gap: 12px !important; }
    .pdf-capture-mode .mb-6 { margin-bottom: 16px !important; }
    .pdf-capture-mode .scan-label { 
      margin-bottom: 12px !important; 
      display: block !important;
    }
    .pdf-capture-mode .qr-wrapper { 
      margin-top: 4px !important; 
      margin-bottom: 8px !important; 
      display: block !important;
    }
    /* Hide the add-to-calendar widget from PDF output */
    .pdf-capture-mode .atcb-button-wrapper,
    .pdf-capture-mode add-to-calendar-button {
      display: none !important;
    }
  `;

  const downloadSingleTicket = async () => {
    if (!ticketRef.current) return;

    setIsDownloading(true);

    const styleOverride = document.createElement('style');
    styleOverride.id = 'pdf-style-override';
    styleOverride.textContent = getPdfStyleOverride();
    document.head.appendChild(styleOverride);

    try {
      const canvas = await captureTicketToCanvas(ticketRef.current);

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png', 1.0);

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`ticket-${currentTicket.ticketCode}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to download ticket. Please try again.');
    } finally {
      const override = document.getElementById('pdf-style-override');
      if (override) override.remove();

      setIsDownloading(false);
      setShowDownloadOptions(false);
    }
  };

  const downloadAllTickets = async () => {
    setIsDownloading(true);

    const styleOverride = document.createElement('style');
    styleOverride.id = 'pdf-style-override';
    styleOverride.textContent = getPdfStyleOverride();
    document.head.appendChild(styleOverride);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;

      for (let i = 0; i < tickets.length; i++) {
        setCurrentTicketIndex(i);
        await new Promise(resolve => setTimeout(resolve, 500));

        if (!ticketRef.current) continue;

        const canvas = await captureTicketToCanvas(ticketRef.current);
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const imgData = canvas.toDataURL('image/png');

        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      }

      pdf.save(`${eventData.title}-all-tickets.pdf`);
      setCurrentTicketIndex(0);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to download tickets. Please try again.');
    } finally {
      const override = document.getElementById('pdf-style-override');
      if (override) override.remove();

      setIsDownloading(false);
      setShowDownloadOptions(false);
    }
  };

  const getCoverImage = () => {
    if (Array.isArray(eventData.coverImageUrl) && eventData.coverImageUrl.length > 0) {
      return eventData.coverImageUrl[0];
    }
    if (typeof eventData.coverImageUrl === 'string' && eventData.coverImageUrl) {
      return eventData.coverImageUrl;
    }
    if (Array.isArray(eventData.coverImages) && eventData.coverImages.length > 0) {
      return eventData.coverImages[0];
    }
    return '/assets/event placeholder.jpg';
  };

  const coverImage = getCoverImage();

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-6 p-4 mb-13 md:mb-0">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Profile
        </Button>

        {/* Ticket Navigation */}
        {tickets.length > 1 && (
          <div className="flex items-center justify-between p-4 bg-card rounded-lg border">
            <Button onClick={prevTicket} variant="outline" size="sm">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>

            <span className="text-sm font-medium">
              Ticket {currentTicketIndex + 1} of {tickets.length}
            </span>

            <Button onClick={nextTicket} variant="outline" size="sm">
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        <div ref={ticketRef} data-ticket-ref>
          {/* Ticket Header */}
          <Card>
            <CardContent className="p-0">
              <div className="relative h-48 rounded-t-lg overflow-hidden bg-white/100">
                <img
                  src={coverImage}
                  alt={eventData.title}
                  className="w-full h-full object-cover ticket-cover-image"
                />
                <div className="absolute inset-0 bg-black/20" />
                {eventData.category && (
                  <Badge className="absolute top-4 left-4 ticket-badge badge-category">
                    {eventData.category.name}
                  </Badge>
                )}
                {eventData.eventType && (
                  <Badge className="absolute top-4 right-4 bg-primary/90 capitalize ticket-badge badge-type">
                    {eventData.eventType}
                  </Badge>
                )}
              </div>

              <div className="p-6">
                <h1 className="text-2xl font-bold mb-4">{eventData.title}</h1>

                <div className="space-y-3 mb-6">
                  {/* ── Date & Time ── */}
                  <div className="flex items-start gap-3">
                    <div className="flex items-start gap-3 justify-between">
                      <Calendar className="h-5 w-5  text-primary dark:text-white mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{formatDate(displayStart)}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatTime(displayStart)}
                          {displayEnd ? ` - ${formatTime(displayEnd)}` : ''}
                        </div>
                      </div>
                    </div>
                    {calStartDate && (
                      <div className=" no-print">
                        <AddToCalendarButton
                          title={eventData.title}
                          description={eventData.description ?? undefined}
                          location={calLocation}
                          startDate={toDateStr(calStartDate)}
                          startTime={toTimeStr(calStartDate)}
                          endDate={calEndDate ? toDateStr(calEndDate) : undefined}
                          endTime={calEndDate ? toTimeStr(calEndDate) : undefined}
                          label="Add to Calendar"
                          size="2"
                          buttonStyle="default"
                        />
                      </div>
                    )}
                  </div>

                  {/* ── Venue ── */}
                  {eventData.venue?.name ? (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">{eventData.venue.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {eventData.venue.address}
                          {eventData.venue.city &&
                            eventData.venue.state &&
                            `, ${eventData.venue.city}, ${eventData.venue.state}`}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Online Event</div>
                        <div className="text-sm text-muted-foreground">
                          Location details will be shared closer to the event date
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Virtual Event Details ── */}
                  {eventData.eventMode === 'virtual' && virtualDetails && (
                    <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20 space-y-4">
                      <div className="flex items-center gap-2 text-primary">
                        <Video className="h-5 w-5" />
                        <span className="font-semibold">Virtual Event Details</span>
                      </div>

                      {(() => {
                        const meetingLink =
                          virtualDetails.virtualPlatform === 'briteside'
                            ? virtualDetails.briteVideoLink
                            : virtualDetails.meetingLink;

                        const isEventDay = (() => {
                          if (!displayStart) return false;
                          const today = new Date();
                          const eventDate = new Date(displayStart);
                          return (
                            today.getFullYear() === eventDate.getFullYear() &&
                            today.getMonth() === eventDate.getMonth() &&
                            today.getDate() === eventDate.getDate()
                          );
                        })();

                        const handleCopyLink = async () => {
                          try {
                            if (!meetingLink) return;
                            await navigator.clipboard.writeText(meetingLink);
                            setLinkCopied(true);
                            setTimeout(() => setLinkCopied(false), 2000);
                          } catch (err) {
                            console.error('Failed to copy link:', err);
                          }
                        };

                        return (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Link2 className="h-4 w-4 text-muted-foreground" />
                                <span>
                                  {virtualDetails.virtualPlatform === 'briteside'
                                    ? 'Briteside Meeting Link'
                                    : virtualDetails.platformName ||
                                      virtualDetails.virtualPlatform
                                        ?.replace('_', ' ')
                                        .replace(/\b\w/g, (l: string) => l.toUpperCase()) + ' Link'}
                                </span>
                              </div>
                              {meetingLink && (
                                <div className="flex items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowMeetingLink(!showMeetingLink)}
                                    className="h-8 w-8 p-0"
                                    title={showMeetingLink ? 'Hide link' : 'Show link'}
                                  >
                                    {showMeetingLink ? (
                                      <EyeOff className="h-4 w-4" />
                                    ) : (
                                      <Eye className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleCopyLink}
                                    className="h-8 w-8 p-0"
                                    title="Copy link"
                                  >
                                    {linkCopied ? (
                                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    ) : (
                                      <Copy className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>
                              )}
                            </div>
                            {meetingLink ? (
                              <>
                                <div
                                  className={`text-sm font-mono p-2 bg-background rounded border transition-all ${
                                    showMeetingLink ? '' : 'filter blur-sm select-none'
                                  }`}
                                >
                                  {showMeetingLink ? (
                                    <a
                                      href={meetingLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className=" text-primary dark:text-white hover:underline break-all"
                                    >
                                      {meetingLink}
                                    </a>
                                  ) : (
                                    <span className="text-muted-foreground">
                                      ••••••••••••••••••••••••••••••
                                    </span>
                                  )}
                                </div>
                                {!isEventDay && (
                                  <div className="flex items-start gap-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-200 dark:border-blue-800">
                                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                                    <p className="text-xs text-blue-700 dark:text-blue-300">
                                      You will be able to join the call on the event day session.
                                    </p>
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="text-sm p-3 bg-muted/50 rounded border border-dashed">
                                <p className="text-muted-foreground">
                                  Meeting link will be available closer to the event date. Check
                                  back later for access details.
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {virtualDetails.virtualPlatform === 'briteside' &&
                        virtualDetails.duration && (
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">Duration:</span>
                            <span className="font-medium">
                              {virtualDetails.duration >= 60
                                ? `${Math.floor(virtualDetails.duration / 60)} hour${
                                    virtualDetails.duration > 60 ? 's' : ''
                                  }${
                                    virtualDetails.duration % 60 > 0
                                      ? ` ${virtualDetails.duration % 60} min`
                                      : ''
                                  }`
                                : `${virtualDetails.duration} minutes`}
                            </span>
                          </div>
                        )}

                      {virtualDetails.accessInstructions && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <Info className="h-4 w-4 text-muted-foreground" />
                            <span>Access Instructions</span>
                          </div>
                          <p className="text-sm text-muted-foreground pl-6">
                            {virtualDetails.accessInstructions}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ── Action buttons ── */}
                <div className="flex flex-wrap gap-3 mb-6 no-print">
                  <Button className="flex-1" onClick={handleShowQRCode}>
                    <QrCode className="h-4 w-4 mr-2" />
                    Show QR Code
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDownloadOptions(true)}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <>
                        <div className="h-4 w-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </>
                    )}
                  </Button>

                  <TicketShareButton
                    ticketCode={currentTicket.ticketCode}
                    eventTitle={eventData.title}
                    eventSlug={eventData.slug}
                    variant="minimal"
                    size="md"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ticket Details */}
          <Card className="mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Ticket Details</h3>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-sm text-muted-foreground">Ticket Number</div>
                  <div className="font-mono text-sm">{currentTicket.ticketCode}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Holder Name</div>
                  <div className="font-medium">{currentTicket.holderName}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Price</div>
                  <div className="font-medium">{formatPrice(currentTicket.price)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div
                    className={`font-medium capitalize ${
                      currentTicket.status === 'active' ? 'text-green-600' : 'text-gray-600'
                    }`}
                  >
                    {currentTicket.status}
                  </div>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="mb-6">
                <div className="text-sm text-muted-foreground">Purchase Date</div>
                <div className="font-medium">{formatDate(currentTicket.purchasedAt)}</div>
              </div>

              {/* PDF Only QR Code */}
              <div className="hidden pdf-visible flex-col items-center justify-center pt-6 border-t mt-4">
                <div className="scan-label text-sm font-medium mb-3">Scan to Check-in</div>
                <div className="qr-wrapper mb-2">
                  <QRCode value={currentTicket.qrCode || currentTicket.ticketCode} size={150} />
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  {currentTicket.ticketCode}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Event Information */}
        {(eventData.description || eventData.organizer) && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3">Event Information</h3>
              {eventData.description && (
                <p className="text-muted-foreground mb-4">{eventData.description}</p>
              )}

              {eventData.organizer && (
                <div className="mb-4">
                  <div className="text-sm text-muted-foreground">Organizer</div>
                  <div className="font-medium">{eventData.organizer.businessName}</div>
                  {eventData.organizer.contactEmail && (
                    <div className="text-sm text-muted-foreground">
                      {eventData.organizer.contactEmail}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Event Rules */}
        {eventData.rules && eventData.rules.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Info className="h-5 w-5" />
                Important Information
              </h3>
              <ul className="space-y-2">
                {eventData.rules.map((rule: any, index: any) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-primary">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {eventData.termsConditions && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3">Terms & Conditions</h3>
              <p className="text-sm text-muted-foreground">{eventData.termsConditions}</p>
            </CardContent>
          </Card>
        )}

        {(eventData.isRefundable || eventData.refundPolicy) && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-3">Refund Policy</h3>
              {eventData.refundPolicy ? (
                <p className="text-sm text-muted-foreground">{eventData.refundPolicy}</p>
              ) : eventData.isRefundable ? (
                <p className="text-sm text-muted-foreground">
                  Refunds are available up to {eventData.refundCutoffDays} days before the event.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No refunds available for this event.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* QR Code Modal */}
      <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">{eventData.title}</DialogTitle>
            <DialogDescription className="text-center">
              Ticket Code: {currentTicket.ticketCode}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="bg-card p-6 rounded-lg">
              <QRCode value={currentTicket.qrCode} size={230} className="mx-auto" />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Download Options Modal */}
      <Dialog open={showDownloadOptions} onOpenChange={setShowDownloadOptions}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Download Tickets</DialogTitle>
            <DialogDescription>Choose which tickets you want to download as PDF</DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={downloadSingleTicket}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4 mr-2" />
              Download Current Ticket
            </Button>

            {tickets.length > 1 && (
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={downloadAllTickets}
                disabled={isDownloading}
              >
                <Download className="h-4 w-4 mr-2" />
                Download All Tickets ({tickets.length} tickets)
              </Button>
            )}

            {isDownloading && (
              <div className="text-sm text-center text-muted-foreground">
                Generating PDF, please wait...
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TicketPage;
