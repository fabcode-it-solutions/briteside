/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect, useCallback, useRef, memo } from 'react';
import {
  Image as ImageIcon,
  Video,
  FileAudio,
  FileText,
  Trash2,
  Upload as UploadIcon,
  CheckCircle2,
  Loader2,
  X,
  AlertCircle,
  Info,
  Copy,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './Dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './tabs';
import { Button } from './Button';
import { Card } from './Card';
import { Separator } from './Separator';
import { Popover, PopoverTrigger, PopoverContent } from './PopOver';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './AlertDialog';
import { useUpload } from '@/hooks/useUpload';
import { useToast } from '@/contexts/ToastContext';
import { MediaFile } from '@/types/media.types';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export type MediaType = 'image' | 'video' | 'audio' | 'document';
type MediaTypeFilter = 'all' | MediaType;

export interface MediaPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (files: MediaFile[]) => void;
  maxSelection?: number;
  allowedTypes?: MediaType[];
  folder?: string;
  mode?: 'select' | 'manage';
}

export type FetchMediaParams = {
  limit: number;
  offset: number;
  mediaType?: MediaType;
  folder?: string;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_LIMIT = 50;

const MEDIA_ICON_MAP: Record<string, React.ReactNode> = {
  image: <ImageIcon className="h-4 w-4" />,
  video: <Video className="h-4 w-4" />,
  audio: <FileAudio className="h-4 w-4" />,
  document: <FileText className="h-4 w-4" />,
};

const ACCEPT_MAP: Record<MediaType, string> = {
  image: 'image/*',
  video: 'video/*',
  audio: 'audio/*',
  document: '.pdf,.doc,.docx,.txt',
};

const FILTER_BUTTONS: { type: MediaTypeFilter; label: string; icon?: React.ReactNode }[] = [
  { type: 'all', label: 'All' },
  { type: 'image', label: 'Images', icon: <ImageIcon className="h-4 w-4 mr-2" /> },
  { type: 'video', label: 'Videos', icon: <Video className="h-4 w-4 mr-2" /> },
  { type: 'audio', label: 'Audio', icon: <FileAudio className="h-4 w-4 mr-2" /> },
  { type: 'document', label: 'Documents', icon: <FileText className="h-4 w-4 mr-2" /> },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
}

function getMediaIcon(type: string): React.ReactNode {
  return MEDIA_ICON_MAP[type] ?? <FileText className="h-4 w-4" />;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface FileInfoPopoverProps {
  file: MediaFile;
  onCopyUrl: (url: string) => void;
}

const FileInfoPopover = memo(({ file, onCopyUrl }: FileInfoPopoverProps) => (
  <Popover>
    <PopoverTrigger asChild>
      <button
        className="absolute top-2 left-2 z-10 p-1 bg-background rounded-full hover:bg-muted transition-colors"
        onClick={e => e.stopPropagation()}
        aria-label="View properties"
        title="Properties"
      >
        <Info className="h-4 w-4 text-muted-foreground" />
      </button>
    </PopoverTrigger>

    <PopoverContent className="w-[520px] p-2">
      <Card className="flex gap-4 items-start p-4">
        <div className="w-40 h-40 bg-muted rounded-md overflow-hidden flex items-center justify-center flex-shrink-0">
          <FilePreview file={file} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h4 className="text-base font-semibold text-foreground truncate">
                {file.originalName}
              </h4>
              <p className="text-sm text-muted-foreground mt-1 truncate">
                {file.mimetype || file.mediaType}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">Used</div>
              <div className="text-sm font-semibold text-foreground">{file.referenceCount}</div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            {[
              { label: 'Size', value: formatFileSize(file.size) },
              { label: 'Extension', value: file.extension },
              { label: 'Folder', value: file.folder },
              { label: 'Created', value: new Date(file.createdAt).toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
                <div className="text-sm font-semibold text-foreground">{value}</div>
              </div>
            ))}
            <div className="col-span-2">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">
                Last accessed
              </div>
              <div className="text-sm font-semibold text-foreground">
                {new Date(file.lastAccessedAt).toLocaleString()}
              </div>
            </div>
          </div>

          {file.properties && Object.keys(file.properties).length > 0 && (
            <div className="mt-3">
              <div className="text-sm font-semibold text-foreground mb-2">Properties</div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(file.properties).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-xs text-muted-foreground">{k}</span>
                    <span className="text-sm font-medium text-foreground">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator className="my-3" />

          <Button
            size="sm"
            variant="outline"
            onClick={e => {
              e.stopPropagation();
              onCopyUrl(file.url);
            }}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy URL
          </Button>
        </div>
      </Card>
    </PopoverContent>
  </Popover>
));
FileInfoPopover.displayName = 'FileInfoPopover';

// Renders appropriate preview based on media type
const FilePreview = memo(({ file }: { file: MediaFile }) => {
  switch (file.mediaType) {
    case 'image':
      return <img src={file.url} alt={file.originalName} className="w-full h-full object-cover" />;
    case 'video':
      return <video src={file.url} controls className="w-full h-full object-cover" />;
    case 'audio':
      return (
        <div className="w-full p-4 text-center">
          <FileAudio className="h-8 w-8 mx-auto text-muted-foreground" />
          <audio controls src={file.url} className="w-full mt-2" />
        </div>
      );
    default:
      return (
        <div className="p-4 text-center">
          <FileText className="h-8 w-8 mx-auto text-muted-foreground" />
          <p className="text-xs mt-2 truncate">{file.originalName}</p>
        </div>
      );
  }
});
FilePreview.displayName = 'FilePreview';

interface MediaCardProps {
  file: MediaFile;
  isSelected: boolean;
  mode: 'select' | 'manage';
  isDeletingFile: boolean;
  onSelect: (file: MediaFile) => void;
  onDelete: (file: MediaFile) => void;
  onCopyUrl: (url: string) => void;
}

const MediaCard = memo(
  ({ file, isSelected, mode, isDeletingFile, onSelect, onDelete, onCopyUrl }: MediaCardProps) => {
    const canDelete = file.referenceCount === 1 && !isDeletingFile;

    return (
      <Card
        className={cn(
          'relative cursor-pointer transition-all hover:shadow-lg m-1',
          isSelected && 'ring-2 ring-primary'
        )}
        onClick={() => onSelect(file)}
      >
        {isSelected && (
          <div className="absolute top-2 right-2 z-10">
            <CheckCircle2 className="h-6 w-6  text-primary dark:text-white bg-background rounded-full" />
          </div>
        )}

        <FileInfoPopover file={file} onCopyUrl={onCopyUrl} />

        {/* Thumbnail */}
        <div className="aspect-square bg-muted rounded-t-lg overflow-hidden relative">
          {file.mediaType === 'image' ? (
            <img src={file.url} alt={file.originalName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {file.mediaType === 'video' ? (
                <Video className="h-12 w-12 text-muted-foreground" />
              ) : (
                getMediaIcon(file.mediaType)
              )}
            </div>
          )}

          {mode === 'manage' && (
            <button
              className={cn(
                'absolute bottom-2 left-2 z-10 p-1 rounded-full transition-colors',
                canDelete
                  ? 'bg-destructive/90 hover:bg-destructive'
                  : 'bg-destructive/40 opacity-60 pointer-events-none'
              )}
              onClick={e => {
                e.stopPropagation();
                onDelete(file);
              }}
              disabled={!canDelete}
              aria-label={
                canDelete ? 'Delete file' : `Can't delete — used in ${file.referenceCount} places`
              }
              title={
                canDelete
                  ? 'Delete file'
                  : `Can't delete — used in ${file.referenceCount} places. Remove it from the posts/pages where it's used first.`
              }
            >
              <Trash2 className="h-4 w-4 text-primary" />
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-2">
          <div className="flex items-center gap-1 mb-1">
            {getMediaIcon(file.mediaType)}
            <p className="text-xs font-medium truncate flex-1">{file.originalName}</p>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatFileSize(file.size)}</span>
            {file.referenceCount > 0 && (
              <span
                className={cn(
                  'text-xs px-1 rounded',
                  file.referenceCount === 1 ? 'bg-muted' : 'bg-yellow-100 text-yellow-800'
                )}
                title={
                  file.referenceCount > 1
                    ? `Used in ${file.referenceCount} places — remove references before deleting`
                    : undefined
                }
              >
                Used {file.referenceCount}x
              </span>
            )}
          </div>
        </div>
      </Card>
    );
  }
);
MediaCard.displayName = 'MediaCard';

// ─── Main Component ────────────────────────────────────────────────────────────

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onOpenChange,
  onSelect,
  maxSelection = 1,
  allowedTypes = ['image', 'video', 'audio', 'document'],
  folder,
  mode = 'select',
}) => {
  const { fetchMyFiles, deleteFile, uploadFiles, isLoadingLibrary, isDeletingFile, libraryError } =
    useUpload();
  const { success, error: showError } = useToast();

  const [activeTab, setActiveTab] = useState<'media' | 'upload'>('media');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<MediaFile[]>([]);
  const [typeFilter, setTypeFilter] = useState<MediaTypeFilter>('all');
  const [deleteConfirmFile, setDeleteConfirmFile] = useState<MediaFile | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalFiles, setTotalFiles] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const offset = (currentPage - 1) * PAGE_LIMIT;

  // ── Data fetching ────────────────────────────────────────────────────────────

  const loadMediaFiles = useCallback(async () => {
    try {
      const params: FetchMediaParams = { limit: PAGE_LIMIT, offset };
      if (typeFilter !== 'all') params.mediaType = typeFilter;
      if (folder) params.folder = folder;

      const response = await fetchMyFiles(params);
      setMediaFiles(response.files);
      setTotalFiles(response.total);
      setHasMore(response.hasMore);
    } catch (error) {
      console.error('Failed to load media files:', error);
    }
  }, [fetchMyFiles, typeFilter, folder, offset]);

  useEffect(() => {
    if (open && activeTab === 'media') loadMediaFiles();
  }, [open, activeTab, loadMediaFiles]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setSelectedFiles([]);
      setTypeFilter('all');
      setCurrentPage(1);
      setUploadingFiles([]);
      setActiveTab('media');
    }
  }, [open]);

  // ── Selection ────────────────────────────────────────────────────────────────

  const handleFileSelect = useCallback(
    (file: MediaFile) => {
      if (maxSelection === 1) {
        setSelectedFiles([file]);
        return;
      }
      setSelectedFiles(prev => {
        const alreadySelected = prev.some(f => f.id === file.id);
        if (alreadySelected) return prev.filter(f => f.id !== file.id);
        if (maxSelection && prev.length >= maxSelection) return prev;
        return [...prev, file];
      });
    },
    [maxSelection]
  );

  const handleConfirm = useCallback(() => {
    onSelect(selectedFiles);
    onOpenChange(false);
  }, [onSelect, selectedFiles, onOpenChange]);

  // ── Deletion ─────────────────────────────────────────────────────────────────

  const handleDeleteFile = useCallback(
    (file: MediaFile) => {
      if (file.referenceCount !== 1) {
        showError(
          'Cannot delete file',
          `This media is used in ${file.referenceCount} places. Remove it from those posts/groups/pages first, then try again.`
        );
        return;
      }
      setDeleteConfirmFile(file);
    },
    [showError]
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteConfirmFile) return;
    if (deleteConfirmFile.referenceCount !== 1) {
      showError(
        'Cannot delete file',
        `This media is used in ${deleteConfirmFile.referenceCount} places. Remove it from those posts/groups/pages first, then try again.`
      );
      setDeleteConfirmFile(null);
      return;
    }

    try {
      await deleteFile(deleteConfirmFile.id);
      setMediaFiles(prev => prev.filter(f => f.id !== deleteConfirmFile.id));
      setSelectedFiles(prev => prev.filter(f => f.id !== deleteConfirmFile.id));
      setTotalFiles(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to delete file:', error);
      loadMediaFiles();
    } finally {
      setDeleteConfirmFile(null);
    }
  }, [deleteConfirmFile, deleteFile, loadMediaFiles, showError]);

  // ── Upload ───────────────────────────────────────────────────────────────────

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setUploadingFiles(Array.from(e.target.files));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files) setUploadingFiles(Array.from(e.dataTransfer.files));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => e.preventDefault(), []);

  const removeUploadingFile = useCallback(
    (index: number) => setUploadingFiles(prev => prev.filter((_, i) => i !== index)),
    []
  );

  const handleUpload = useCallback(async () => {
    if (!uploadingFiles.length) return;
    setIsUploading(true);
    try {
      await uploadFiles(uploadingFiles, folder);
      setUploadingFiles([]);
      setActiveTab('media');
      await loadMediaFiles();
    } catch (error) {
      console.error('Failed to upload files:', error);
    } finally {
      setIsUploading(false);
    }
  }, [uploadingFiles, uploadFiles, folder, loadMediaFiles]);

  // ── Clipboard ────────────────────────────────────────────────────────────────

  const handleCopyUrl = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        success('Link Copied', 'URL copied to clipboard');
      } catch {
        showError('Copy Failed', 'Failed to copy URL to clipboard');
      }
    },
    [success, showError]
  );

  // ── Derived values ────────────────────────────────────────────────────────────

  const filteredFiles = mediaFiles.filter(f => allowedTypes.includes(f.mediaType as MediaType));
  const startIndex = offset + 1;
  const endIndex = Math.min(offset + filteredFiles.length, totalFiles);
  const acceptString = allowedTypes.map(t => ACCEPT_MAP[t]).join(',');

  const setFilterAndReset = useCallback((type: MediaTypeFilter) => {
    setTypeFilter(type);
    setCurrentPage(1);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-visible flex flex-col">
          <DialogHeader>
            <DialogTitle>Media Picker</DialogTitle>
          </DialogHeader>

          <Tabs
            value={activeTab}
            onValueChange={v => setActiveTab(v as 'media' | 'upload')}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="media">Media Library</TabsTrigger>
              <TabsTrigger value="upload">Upload</TabsTrigger>
            </TabsList>

            {/* ── Media Library Tab ── */}
            <TabsContent value="media" className="flex-1 flex flex-col overflow-hidden mt-4">
              {/* Filter Buttons */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {FILTER_BUTTONS.filter(
                  btn => btn.type === 'all' || allowedTypes.includes(btn.type as MediaType)
                ).map(btn => (
                  <Button
                    key={btn.type}
                    variant={typeFilter === btn.type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterAndReset(btn.type)}
                  >
                    {btn.icon}
                    {btn.label}
                  </Button>
                ))}
              </div>

              {libraryError && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive rounded-lg flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span>{libraryError}</span>
                </div>
              )}

              <div className="flex-1 overflow-y-auto">
                {isLoadingLibrary ? (
                  <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : filteredFiles.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">
                      {typeFilter === 'all'
                        ? 'Your media library is empty'
                        : `No ${typeFilter} files found`}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {typeFilter === 'all'
                        ? 'Upload your first file to get started'
                        : `Try uploading some ${typeFilter} files or change the filter`}
                    </p>
                    <Button onClick={() => setActiveTab('upload')}>
                      <UploadIcon className="h-4 w-4 mr-2" />
                      Upload Files
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {filteredFiles.map(file => (
                      <MediaCard
                        key={file.id}
                        file={file}
                        isSelected={selectedFiles.some(f => f.id === file.id)}
                        mode={mode}
                        isDeletingFile={isDeletingFile}
                        onSelect={handleFileSelect}
                        onDelete={handleDeleteFile}
                        onCopyUrl={handleCopyUrl}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Pagination */}
              {!isLoadingLibrary && filteredFiles.length > 0 && (
                <div className="mt-4 flex items-center justify-between border-t pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {startIndex}–{endIndex} of {totalFiles} files
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => p - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => p + 1)}
                      disabled={!hasMore}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── Upload Tab ── */}
            <TabsContent value="upload" className="flex-1 flex flex-col overflow-hidden mt-4">
              <div className="flex-1 flex flex-col">
                <div
                  className={cn(
                    'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
                    uploadingFiles.length > 0
                      ? 'border-muted'
                      : 'border-border hover:border-primary'
                  )}
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    hidden
                    accept={acceptString}
                    aria-label="Upload files"
                    onChange={handleFileInputChange}
                  />
                  <UploadIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Click to upload or drag and drop</h3>
                  <p className="text-sm text-muted-foreground">
                    Supported types: {allowedTypes.join(', ')}
                  </p>
                </div>

                {uploadingFiles.length > 0 && (
                  <div className="mt-4 flex-1 overflow-y-auto">
                    <h4 className="text-sm font-medium mb-2">
                      Selected Files ({uploadingFiles.length})
                    </h4>
                    <div className="space-y-2">
                      {uploadingFiles.map((file, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          <div className="flex-shrink-0">
                            {file.type.startsWith('image/') ? (
                              <ImageIcon className="h-8 w-8 text-muted-foreground" />
                            ) : file.type.startsWith('video/') ? (
                              <Video className="h-8 w-8 text-muted-foreground" />
                            ) : (
                              <FileText className="h-8 w-8 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                          {!isUploading && (
                            <button
                              onClick={() => removeUploadingFile(i)}
                              className="flex-shrink-0 p-1 hover:bg-background rounded"
                              aria-label="Remove file"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <Button className="w-full mt-4" onClick={handleUpload} disabled={isUploading}>
                      {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Uploading…
                        </>
                      ) : (
                        <>
                          <UploadIcon className="h-4 w-4 mr-2" />
                          Upload {uploadingFiles.length} File{uploadingFiles.length > 1 ? 's' : ''}
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="border-t pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={selectedFiles.length === 0}>
              Select{selectedFiles.length > 0 && ` (${selectedFiles.length})`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteConfirmFile}
        onOpenChange={open => !open && setDeleteConfirmFile(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteConfirmFile?.originalName}&quot;?
              {deleteConfirmFile && deleteConfirmFile.referenceCount !== 1 ? (
                <span className="block mt-2 text-destructive font-medium">
                  This file is used in {deleteConfirmFile.referenceCount} place
                  {deleteConfirmFile.referenceCount !== 1 ? 's' : ''} and cannot be deleted here.
                </span>
              ) : (
                <span className="block mt-2 text-muted-foreground">
                  Deleting will decrement the reference count and mark the file for removal after
                  the grace period.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive hover:bg-destructive/90"
              disabled={deleteConfirmFile?.referenceCount !== 1 || isDeletingFile}
            >
              {isDeletingFile ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting…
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
};
