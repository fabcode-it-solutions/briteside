'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';

const Cookies = () => {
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
          <h1 className="text-xl font-semibold">Cookie Policy</h1>
        </div>
      </header>

      {/* Content */}
      <main className="container py-12 max-w-[1400px] mx-auto px-[2rem]">
        <div className="max-w-3xl mx-auto prose prose-neutral dark:prose-invert">
          <h1>Cookie Policy</h1>
          <p className="text-muted-foreground">Last updated: December 2024</p>

          <h2>1. What Are Cookies?</h2>
          <p>
            Cookies are small text files that are stored on your device when you visit a website.
            They are widely used to make websites work more efficiently and provide information to
            website owners.
          </p>

          <h2>2. How We Use Cookies</h2>
          <p>Briteside uses cookies to:</p>
          <ul>
            <li>Keep you signed in to your account</li>
            <li>Remember your preferences and settings</li>
            <li>Understand how you use our platform</li>
            <li>Improve our services based on usage data</li>
            <li>Provide personalized content and recommendations</li>
          </ul>

          <h2>3. Types of Cookies We Use</h2>

          <h3>Essential Cookies</h3>
          <p>
            These cookies are necessary for the website to function properly. They enable core
            functionality such as security, account authentication, and user preferences.
          </p>

          <h3>Analytics Cookies</h3>
          <p>
            These cookies help us understand how visitors interact with our website by collecting
            and reporting information anonymously. This helps us improve our services.
          </p>

          <h3>Functional Cookies</h3>
          <p>
            These cookies enable enhanced functionality and personalization, such as remembering
            your language preference or region.
          </p>

          <h3>Marketing Cookies</h3>
          <p>
            These cookies may be set by our advertising partners to build a profile of your
            interests and show you relevant ads on other sites.
          </p>

          <h2>4. Managing Cookies</h2>
          <p>
            You can control and manage cookies in various ways. Most web browsers allow you to
            manage cookie settings through their preferences. You can:
          </p>
          <ul>
            <li>Delete all cookies from your browser</li>
            <li>Block all cookies from being set</li>
            <li>Allow only certain websites to set cookies</li>
            <li>Block third-party cookies</li>
          </ul>
          <p>
            Please note that blocking cookies may impact your experience on Briteside and other
            websites.
          </p>

          <h2>5. Third-Party Cookies</h2>
          <p>
            Some cookies are placed by third-party services that appear on our pages. We do not
            control these cookies. Please refer to the respective third-party privacy policies for
            more information.
          </p>

          <h2>6. Updates to This Policy</h2>
          <p>
            We may update this Cookie Policy from time to time. Any changes will be posted on this
            page with an updated revision date.
          </p>

          <h2>7. Contact Us</h2>
          <p>
            If you have questions about our use of cookies, please{' '}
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

export default Cookies;
