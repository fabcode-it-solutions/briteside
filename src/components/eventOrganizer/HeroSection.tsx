/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import React from 'react';

interface HeroPromoSectionProps {
  badgeText: string;
  title: string;
  highlight: string;
  price: string;
  priceSubtitle: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaLink?: string;
  secondaryCtaText?: string;
  imageUrl?: string;
  video?: string;
  stats: {
    value: string;
    label: string;
  }[];
  highlightCardTitle: string;
  highlightCardSubtitle: string;
  trendingIcon?: React.ReactNode;
}

export function HeroPromoSection({
  badgeText,
  title,
  highlight,
  price,
  priceSubtitle,
  description,
  primaryCtaText,
  primaryCtaLink,
  secondaryCtaText,
  imageUrl,
  video,
  secondaryCtaLink,
  trendingIcon,
  stats,
  highlightCardTitle,
  highlightCardSubtitle,
}: HeroPromoSectionProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-background to-primary/10" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/40 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />

      <div className="container re   lg:py-32   max-w-[1400px] px-[2rem] max-mb-xl:py-[30px]  relative z-10 py-24 max-des-xs:py-[96px]  mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-8 max-mb-md:space-y-4 max-tab-md:space-y-5">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              {badgeText}
            </div>

            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold">
              {title}
              <span className="bg-gradient-to-r from-primary to-primary/70 text-transparent bg-clip-text">
                {' '}
                {highlight}{' '}
              </span>
            </h1>

            <div className="flex items-center max-[425px]:flex-col max-[425px]:items-start gap-3 max-sm:gap-1  max-mb-md:items-center">
              <div className="text-3xl max-sm:text-2xl md:text-4xl font-bold text-primary">
                {price}
              </div>
              <div className="text-lg text-muted-foreground">{priceSubtitle}</div>
            </div>

            <p className="text-xl text-muted-foreground max-sm:text-[20px]">{description}</p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href={primaryCtaLink}>
                <Button
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'gap-2 sm:text-lg text-md px-8 py-6'
                  )}
                >
                  {primaryCtaText} <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              {secondaryCtaText && (
                <Link href={secondaryCtaLink || ''}>
                  <Button
                    variant="outline"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'lg' }),
                      'gap-2 sm:text-lg text-md px-8 py-6 bg-transparent'
                    )}
                  >
                    {secondaryCtaText}
                  </Button>
                </Link>
              )}
            </div>

            {/* <div className="flex items-center gap-8 max-[425px]:gap-2 pt-4 justify-center md:justify-start">
              {stats.map((stat, index) => (
                <React.Fragment key={stat.label}>
                  <div className="text-center">
                    <div
                      className={`text-3xl font-bold ${
                        index === 0 ? 'text-primary' : 'text-foreground'
                      }`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-sm  text-muted-foreground">{stat.label}</div>
                  </div>

                  // Divider except last item 
                  {index !== stats.length - 1 && <div className="h-12 w-px bg-border" />}
                </React.Fragment>
              ))}
            </div> */}
          </div>
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              {video ? (
                <video
                  src={video}
                  className="w-full h-[500px] object-cover"
                  loop
                  playsInline
                  muted
                  autoPlay
                />
              ) : imageUrl ? (
                <img src={imageUrl} alt="Section image" className="w-full h-[500px] object-cover" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6">
                <Card className="bg-card/90 backdrop-blur-sm border-none">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                      {trendingIcon}
                    </div>
                    <div>
                      <div className="font-semibold">{highlightCardTitle}</div>
                      <div className="text-sm text-muted-foreground">{highlightCardSubtitle}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
