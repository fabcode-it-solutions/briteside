'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

const Terms = () => {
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
          <h1 className="text-xl font-semibold">Terms of Service</h1>
        </div>
      </header>

      {/* Content */}
      <main className="container py-12 max-w-[1400px] mx-auto px-[2rem]">
        <div className="max-w-3xl mx-auto prose prose-neutral dark:prose-invert">
          <h1>Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: December 2024</p>

          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using Briteside, you agree to be bound by these Terms of Service. If you
            do not agree to these terms, please do not use our services.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Briteside is a social platform that enables users to discover and attend events, join
            groups, connect with creators through 1:1 video chats, and engage with a community of
            like-minded individuals.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            To access certain features of Briteside, you must create an account. You are responsible
            for maintaining the confidentiality of your account credentials and for all activities
            that occur under your account.
          </p>

          <h2>4. User Conduct</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use the service for any unlawful purpose</li>
            <li>Harass, abuse, or harm other users</li>
            <li>Post false or misleading information</li>
            <li>Violate the intellectual property rights of others</li>
            <li>Attempt to gain unauthorized access to our systems</li>
          </ul>

          <h2>5. Content</h2>
          <p>
            You retain ownership of content you post on Briteside. By posting content, you grant us
            a non-exclusive, worldwide, royalty-free license to use, display, and distribute your
            content in connection with our services.
          </p>

          <h2>6. Events and Bookings</h2>
          <p>
            Event organizers and creators set their own pricing and policies. Briteside is not
            responsible for the quality of events or services provided by third parties. Refund
            policies are determined by individual organizers and creators.
          </p>

          <h2>7. Payments</h2>
          <p>
            All payments are processed securely through our payment partners. You agree to pay all
            fees associated with your use of paid features, events, or services.
          </p>

          <h2>8. Termination</h2>
          <p>
            We reserve the right to suspend or terminate your account at any time for violations of
            these terms or for any other reason at our discretion.
          </p>

          <h2>9. Limitation of Liability</h2>
          <p>
            Briteside is provided &rdquo;as is&rdquo; without warranties of any kind. We are not
            liable for any indirect, incidental, or consequential damages arising from your use of
            our services.
          </p>

          <h2>10. Changes to Terms</h2>
          <p>
            We may update these terms from time to time. Continued use of Briteside after changes
            constitutes acceptance of the new terms.
          </p>

          <h2>11. Contact</h2>
          <p>
            If you have questions about these Terms of Service, please{' '}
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

export default Terms;
