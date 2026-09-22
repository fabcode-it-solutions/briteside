import type { Metadata } from 'next';
import LiveViewer from '@/components/live/LiveViewer';

interface Props {
  params: Promise<{ id: string }>;
}

// ── Fetch livestream data server-side for metadata ────────────────────────────
async function getLivestreamMeta(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api';
    const res = await fetch(`${baseUrl}/livestream/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.stream ?? null;
  } catch {
    return null;
  }
}

// ── generateMetadata ──────────────────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const stream = await getLivestreamMeta(id);

  // Fallback when stream not found or fetch failed
  if (!stream) {
    return {
      title: 'Live Stream | Gokiro',
      description: 'Watch live streams on Gokiro.',
    };
  }

  const hostName = stream.user?.username
    ? `@${stream.user.username}`
    : `${stream.user?.firstName ?? ''} ${stream.user?.lastName ?? ''}`.trim();

  const title = `${stream.title} — ${hostName} is Live | Gokiro`;
  const description =
    stream.description ||
    `${hostName} is streaming live on Gokiro. Join now and watch "${stream.title}".`;

  const avatarUrl: string | undefined = stream.user?.image ?? undefined;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gokiro.com';
  const pageUrl = `${siteUrl}/live/${id}`;

  // OG image — use host avatar if available, else a generic live image
  const ogImages = avatarUrl
    ? [{ url: avatarUrl, width: 400, height: 400, alt: hostName }]
    : [{ url: `${siteUrl}/og-live.png`, width: 1200, height: 630, alt: 'Gokiro Live' }];

  return {
    title,
    description,

    // Open Graph — shows rich preview when shared on Facebook, iMessage, Slack etc.
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'Gokiro',
      type: 'website',
      images: ogImages,
    },

    // Twitter Card — shows rich preview on X / Twitter
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImages.map(img => img.url),
    },

    // Canonical URL
    alternates: {
      canonical: pageUrl,
    },

    // Prevent indexing of ended streams (good for SEO hygiene)
    robots:
      stream.status === 'ended' ? { index: false, follow: false } : { index: true, follow: true },
  };
}

// ── Page component ────────────────────────────────────────────────────────────
export default async function LivePage({ params }: Props) {
  const { id } = await params;
  return <LiveViewer livestreamId={id} />;
}
