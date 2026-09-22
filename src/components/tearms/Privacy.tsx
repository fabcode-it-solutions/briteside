'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container flex h-16 items-center gap-4 max-w-[1400px] mx-auto px-[2rem]">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Privacy Policy</h1>
        </div>
      </header>

      {/* Content */}
      <main className="container py-12  max-w-[1400px] mx-auto px-[2rem]">
        <div className="max-w-3xl mx-auto prose prose-neutral dark:prose-invert">
          <h1>Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: December 2024</p>

          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly to us, including:</p>
          <ul>
            <li>Account information (name, email, password)</li>
            <li>Profile information (bio, photos, interests)</li>
            <li>Content you post (events, messages, comments)</li>
            <li>Payment information for transactions</li>
            <li>Communications with us</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide, maintain, and improve our services</li>
            <li>Process transactions and send related information</li>
            <li>Send you technical notices and support messages</li>
            <li>Respond to your comments and questions</li>
            <li>Personalize your experience</li>
            <li>Detect and prevent fraud and abuse</li>
          </ul>

          <h2>3. Information Sharing</h2>
          <p>We may share your information with:</p>
          <ul>
            <li>Other users (based on your privacy settings)</li>
            <li>Service providers who assist our operations</li>
            <li>Law enforcement when required by law</li>
            <li>Other parties with your consent</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>
            We implement appropriate security measures to protect your personal information.
            However, no method of transmission over the internet is 100% secure, and we cannot
            guarantee absolute security.
          </p>

          <h2>5. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access and update your personal information</li>
            <li>Delete your account and associated data</li>
            <li>Opt out of marketing communications</li>
            <li>Request a copy of your data</li>
          </ul>

          <h2>6. Cookies</h2>
          <p>
            We use cookies and similar technologies to collect information about your browsing
            activities. See our{' '}
            <Link href="/cookies" className=" text-primary dark:text-white hover:underline">
              Cookie Policy
            </Link>{' '}
            for more details.
          </p>

          <h2>7. Children&apos;s Privacy</h2>
          <p>
            Briteside is not intended for children under 13. We do not knowingly collect personal
            information from children under 13.
          </p>

          <h2>8. Changes to This Policy</h2>
          <p>
            We may update this privacy policy from time to time. We will notify you of any changes
            by posting the new policy on this page.
          </p>

          <h2>9. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy, please{' '}
            <Link href="/contact" className=" text-primary dark:text-white hover:underline">
              contact us
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
};

export default Privacy;
