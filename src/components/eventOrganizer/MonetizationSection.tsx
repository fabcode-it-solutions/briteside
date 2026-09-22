import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ReactNode } from 'react';

interface Feature {
  title: string;
  description: string;
}

interface MonetizationSectionProps {
  badgeIcon: ReactNode;
  badgeText: string;
  title: string;
  description: string;
  features: Feature[];
  image?: string;
  cta?: {
    label: string;
    href: string;
  };
  rightContent?: ReactNode;
}

export const MonetizationSection = ({
  badgeIcon,
  badgeText,
  title,
  description,
  features,
  image,
  cta,
  rightContent,
}: MonetizationSectionProps) => {
  return (
    <section className="py-24 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container max-w-[1400px] mx-auto px-[2rem]">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              {badgeIcon}
              {badgeText}
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mt-6">{title}</h2>

            <p className="text-lg text-muted-foreground mt-6">{description}</p>

            <ul className="space-y-4 mt-6">
              {features.map(item => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6  text-primary dark:text-white flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-muted-foreground">{item.description}</div>
                  </div>
                </li>
              ))}
            </ul>

            {cta && (
              <Link href={cta.href}>
                <Button variant="outline" className="gap-2">
                  {cta.label}
                </Button>
              </Link>
            )}
          </div>

          {/* Right */}
          <div>
            {image && (
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                {/* Next.js Image optional */}
                <img src={image} alt="Section visual" className="w-full h-[400px] object-cover" />
              </div>
            )}

            {rightContent && (
              <Card className="bg-muted/50">
                <CardContent className="p-8">{rightContent}</CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
