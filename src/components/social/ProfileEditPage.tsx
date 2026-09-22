/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Camera,
  Globe,
  MapPin,
  User,
  Loader2,
  AlertCircle,
  Plus,
  X,
  Check,
  ChevronDown,
  ChevronUp,
  Cake,
} from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '../ui/Button';
import GoogleMap from '@/components/ui/GoogleMap';

type Gender = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say' | 'other';

type RawLocation = {
  lat: number;
  lng: number;
  address?: string;
  placeId?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
};

interface ProfileFormData {
  bio: string;
  website: string;
  location: string;
  status: string;
  gender: Gender | '';
  dob: string;
  coverImages: string[];
  isPublic: boolean;
}

const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const ImageUploadSlot = ({
  url,
  onUpload,
  onRemove,
  loading,
  index,
}: {
  url?: string;
  onUpload: (file: File, index: number) => void;
  onRemove: (index: number) => void;
  loading: boolean;
  index: number;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative group">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) onUpload(file, index);
          e.target.value = '';
        }}
      />
      {url ? (
        <div className="relative w-full aspect-[16/5] rounded-xl overflow-hidden border border-white/10">
          <img src={url} alt={`Cover ${index + 1}`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors"
            >
              <Camera className="w-4 h-4 text-primary" />
            </button>
            <button
              onClick={() => onRemove(index)}
              className="p-2 rounded-full bg-red-500/80 hover:bg-red-500 backdrop-blur-sm transition-colors"
            >
              <X className="w-4 h-4 text-primary" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="w-full aspect-[16/5] rounded-xl border-2 border-dashed border-white/15 hover:border-green-500/50 bg-white/[0.02] hover:bg-green-950/20 transition-all flex flex-col items-center justify-center gap-2 group/btn"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 text-primary/40 animate-spin" />
          ) : (
            <>
              <div className="w-8 h-8 rounded-full bg-white/[0.06] group-hover/btn:bg-green-900/40 flex items-center justify-center transition-colors">
                <Plus className="w-4 h-4 text-primary/40 group-hover/btn:text-green-400 transition-colors" />
              </div>
              <span className="text-[11px] text-primary/30 group-hover/btn:text-green-400/70 transition-colors">
                Add cover image
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

const LocationPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (location: string) => void;
}) => {
  const [showMap, setShowMap] = useState(false);
  const [pendingLocation, setPendingLocation] = useState<RawLocation | null>(null);

  const hasConfirmed = !!value;

  const handleMapPick = (loc: RawLocation) => {
    setPendingLocation(loc);
  };

  const handleConfirm = () => {
    if (!pendingLocation) return;
    const address =
      pendingLocation.address ??
      `${pendingLocation.lat.toFixed(5)}, ${pendingLocation.lng.toFixed(5)}`;
    onChange(address);
    setPendingLocation(null);
    setShowMap(false);
  };

  const handleChangePick = () => {
    setPendingLocation(null);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingLocation(null);
    onChange('');
  };

  const handleToggle = () => {
    if (showMap) setPendingLocation(null);
    setShowMap(v => !v);
  };

  return (
    <div className="space-y-2">
      {/* Trigger row */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && handleToggle()}
        className="flex items-center gap-2 w-full rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm cursor-pointer hover:bg-white/[0.07] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        <MapPin
          className={`h-4 w-4 shrink-0 ${hasConfirmed ? 'text-green-400' : 'text-primary/30'}`}
        />
        <span
          className={`flex-1 truncate text-sm ${hasConfirmed ? ' text-primary dark:text-white font-medium' : 'text-primary/30'}`}
        >
          {hasConfirmed ? value : showMap ? 'Picking location…' : 'Pick a location on the map…'}
        </span>
        {hasConfirmed && !showMap && (
          <button
            type="button"
            onClick={handleClear}
            className="ml-auto shrink-0 text-primary/30 hover: text-primary dark:text-white transition-colors"
            aria-label="Clear location"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {showMap ? (
          <ChevronUp className="h-4 w-4 text-primary/30 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-primary/30 shrink-0" />
        )}
      </div>

      {/* Confirmed address hint */}
      {hasConfirmed && !showMap && (
        <p className="text-[11px] text-primary/40 truncate px-1">{value}</p>
      )}

      {/* Map panel */}
      {showMap && (
        <div className="space-y-2 mt-1">
          {/* Step indicators */}
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                !pendingLocation
                  ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                  : 'bg-white/[0.04] text-primary/30 border border-transparent line-through'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  !pendingLocation ? 'bg-green-500 text-primary' : 'bg-white/10 text-primary/30'
                }`}
              >
                1
              </span>
              Select on map
            </div>
            <ChevronDown className="h-3 w-3 text-primary/20 rotate-[-90deg] shrink-0" />
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                pendingLocation
                  ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                  : 'bg-white/[0.04] text-primary/30 border border-transparent opacity-50'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  pendingLocation ? 'bg-green-500 text-primary' : 'bg-white/10 text-primary/30'
                }`}
              >
                2
              </span>
              Confirm location
            </div>
          </div>

          {/* Map */}
          <div className="rounded-lg overflow-hidden border border-white/10">
            <GoogleMap searchable draggableMarker onLocationSelect={handleMapPick} />
          </div>

          {/* Pending confirmation banner */}
          {pendingLocation ? (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2.5">
              <MapPin className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-emerald-400">
                  📍 Location selected — ready to confirm
                </p>
                <p className="text-xs text-emerald-500 mt-0.5 truncate">
                  {pendingLocation.address ??
                    `${pendingLocation.lat.toFixed(5)}, ${pendingLocation.lng.toFixed(5)}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleChangePick}
                  className="text-xs text-emerald-400 hover:text-emerald-200 underline underline-offset-2 transition-colors"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500 hover:bg-emerald-600  text-primary dark:text-white transition-colors"
                >
                  <Check className="h-3 w-3" />
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs bg-white/[0.03] border border-white/[0.07] text-primary/40">
              <MapPin className="h-3.5 w-3.5 shrink-0 opacity-70" />
              <span>
                Click anywhere on the map or drag the pin to select your location, then confirm it.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Field = ({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[13px] font-semibold text-primary/70">{label}</label>
    {children}
    {hint && !error && <p className="text-[11px] text-primary/30">{hint}</p>}
    {error && (
      <p className="text-[11px] text-red-400 flex items-center gap-1">
        <AlertCircle className="w-3 h-3" /> {error}
      </p>
    )}
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-white/[0.07] bg-[#111] p-5 flex flex-col gap-4">
    <h2 className="text-[13px] font-bold text-primary/40 uppercase tracking-wider">{title}</h2>
    {children}
  </div>
);
interface ProfileEditPageProps {
  initialProfile?: Partial<
    ProfileFormData & {
      user?: { firstName?: string; lastName?: string; image?: string; dob?: string };
    }
  >;
  onSaved?: () => void;
}

const ProfileEditPage = ({ initialProfile, onSaved }: ProfileEditPageProps) => {
  const router = useRouter();
  const { updateProfile } = useSocialApi();
  const { uploadFile, uploading: imageUploading } = useImageUpload();
  const toast = useToast();

  const [form, setForm] = useState<ProfileFormData>({
    bio: initialProfile?.bio ?? '',
    website: initialProfile?.website ?? '',
    location: initialProfile?.location ?? '',
    status: initialProfile?.status ?? '',
    gender: (initialProfile?.gender as Gender) ?? '',
    //  age: initialProfile?.age ? String(initialProfile.age) : '',
    dob: initialProfile?.user?.dob ?? initialProfile?.dob ?? '',
    coverImages: Array.isArray(initialProfile?.coverImages)
      ? initialProfile.coverImages.filter(Boolean)
      : [],
    isPublic: initialProfile?.isPublic ?? true,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ProfileFormData, string>>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  useEffect(() => {
    if (!initialProfile) return;
    setForm(prev => ({
      ...prev,
      bio: initialProfile.bio ?? prev.bio,
      website: initialProfile.website ?? prev.website,
      location: initialProfile.location ?? prev.location,
      status: initialProfile.status ?? prev.status,
      gender: (initialProfile.gender as Gender) ?? prev.gender,
      // age: initialProfile.age ? String(initialProfile.age) : prev.age,
      dob: initialProfile.user?.dob ?? (initialProfile as any).dob ?? prev.dob,
      coverImages:
        Array.isArray(initialProfile.coverImages) &&
        initialProfile.coverImages.filter(Boolean).length > 0
          ? initialProfile.coverImages.filter(Boolean)
          : prev.coverImages,
      isPublic: initialProfile.isPublic ?? prev.isPublic,
    }));
  }, [initialProfile]);

  const set = useCallback(<K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Partial<Record<keyof ProfileFormData, string>> = {};

    if (form.bio.length > 500) errs.bio = 'Bio must be 500 characters or less';
    if (form.website && !/^https?:\/\/.+/.test(form.website))
      errs.website = 'Must start with http:// or https://';
    if (form.location.length > 500) errs.location = 'Location must be 100 characters or less';
    // if (form.age) {
    //   const n = Number(form.age);
    //   if (!Number.isInteger(n) || n < 13 || n > 120) errs.age = 'Age must be between 13 and 120';
    // }
    if (form.dob) {
      const d = new Date(form.dob);
      if (isNaN(d.getTime()) || d > new Date()) errs.dob = 'Please enter a valid date of birth';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [form]);

  const handleImageUpload = useCallback(
    async (file: File, index: number) => {
      setUploadingIdx(index);
      try {
        const url = await uploadFile(file, 'profile');
        setForm(f => {
          const imgs = [...f.coverImages];
          imgs[index] = url;
          return { ...f, coverImages: imgs };
        });
      } catch {
        toast.error('Image upload failed. Please try again.');
      } finally {
        setUploadingIdx(null);
      }
    },
    [uploadFile, toast]
  );

  const handleRemoveImage = useCallback((index: number) => {
    setForm(f => {
      const imgs = [...f.coverImages];
      imgs.splice(index, 1);
      return { ...f, coverImages: imgs };
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);

    try {
      await updateProfile({
        bio: form.bio || undefined,
        website: form.website || undefined,
        location: form.location !== '' ? form.location : null,
        status: form.status || undefined,
        gender: form.gender || undefined,
        //  age: form.age ? Number(form.age) : undefined,
        dob: form.dob || undefined,
        coverImages:
          form.coverImages.length > 0 ? form.coverImages : (initialProfile?.coverImages ?? []),
        isPublic: form.isPublic,
      } as any);

      toast.success('Profile updated successfully!');
      onSaved?.();
      router.back();
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [form, validate, updateProfile, onSaved, toast, router, initialProfile]);

  const calculateAge = (dob: string) => {
    if (!dob) return null;

    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDiff = today.getMonth() - birthDate.getMonth();

    // adjust if birthday hasn't occurred yet this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* ── Header ── */}
      <div className="z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex gap-5 items-center">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-primary/60 hover: text-primary dark:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[14px]">Back</span>
          </button>
          <h1 className="text-[24px] font-bold text-primary">Edit Profile</h1>
        </div>
      </div>

      {/* ── Form ── */}
      <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
        {/* Cover Image */}
        <Section title="Cover Image">
          <p className="text-[12px] text-primary/35 -mt-2">
            Add a cover image for your profile banner.
          </p>
          <ImageUploadSlot
            index={0}
            url={form.coverImages[0]}
            onUpload={handleImageUpload}
            onRemove={handleRemoveImage}
            loading={uploadingIdx === 0 && imageUploading}
          />
        </Section>

        {/* About */}
        <Section title="About">
          <Field label="Bio" hint="Tell people a little about yourself" error={errors.bio}>
            <Textarea
              value={form.bio}
              onChange={e => set('bio', e.target.value)}
              placeholder="Write a short bio..."
              rows={4}
              className={errors.bio ? 'border-red-500/60' : ''}
            />
          </Field>
        </Section>

        {/* Details */}
        <Section title="Details">
          <Field label="Website" error={errors.website}>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                value={form.website}
                onChange={e => set('website', e.target.value)}
                placeholder="https://yoursite.com"
                type="url"
                className={`pl-9 ${errors.website ? 'border-red-500/60' : ''}`}
              />
            </div>
          </Field>

          <Field label="Location" error={errors.location}>
            <LocationPicker value={form.location} onChange={v => set('location', v)} />
          </Field>
        </Section>

        {/* Personal */}
        <Section title="Personal">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Gender">
              <Select value={form.gender} onValueChange={v => set('gender', v as Gender)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Date of Birth" error={errors.dob}>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                {/* <Input
                  value={form.age}
                  onChange={e => set('age', e.target.value)}
                  placeholder="e.g. 25"
                  type="number"
                  min={13}
                  max={120}
                  className={`pl-9 ${errors.age ? 'border-red-500/60' : ''}`}
                /> */}
                <Input
                  value={form.dob}
                  onChange={e => set('dob', e.target.value)}
                  type="date"
                  className={`pl-9 scheme-dark ${errors.dob ? 'border-red-500/60' : ''}`}
                />
              </div>
              <p className="text-[11px] text-primary/30 flex items-center gap-1">
                <Cake className="w-2.75 h-2.75" />
                <span className="mt-0.75">
                  Followers will be notified when it&apos;s your birthday.
                </span>
              </p>
            </Field>
          </div>
        </Section>

        {/* Bottom save */}
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving...
            </>
          ) : (
            'Save Changes'
          )}
        </Button>
      </div>
    </div>
  );
};

export default ProfileEditPage;
