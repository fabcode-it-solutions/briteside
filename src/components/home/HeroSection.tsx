/* eslint-disable @next/next/no-img-element */
// app/components/EventHero.tsx
'use client';

import Image from 'next/image';
import { ArrowRightIcon, StarIcon } from '../icons';
import { cn } from '@/utils/global';
import { Button } from '../ui/Button';
import Link from 'next/link';
import { Card, CardContent } from '../ui/Card';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';

export default function EventHero() {
  return (
    // <section
    //   className={cn(
    //     "relative overflow-hidden",
    //     "xl:h-[1000px] lg:h-[800px] md:h-[600px] h-[550px]"
    //   )}
    // >
    //   <video
    //     src="/videos/hero-section.mp4"
    //     autoPlay
    //     loop
    //     playsInline
    //     muted
    //     className="absolute w-full h-full object-cover rounded-[50px]"
    //   ></video>
    //   <div
    //     className={cn(
    //       "relative z-10 w-full h-full flex flex-col justify-center",
    //       "lg:w-[84%] xl:w-[58%] bg-black/20 md:bg-transparent",
    //       "p-6 md:p-12 lg:pl-[140px] xl:pl-[175px]"
    //     )}
    //   >
    //     <div className="flex-1 text-left flex flex-col justify-center">
    //       <h1 className="text-2xl font-bold  text-primary dark:text-white sm:text-3xl md:text-4xl lg:text-5xl capitalize leading-tight">
    //         Gokiro connects you with your favorite people, places to go, things
    //         to do!
    //       </h1>
    //       <p className="mt-4 text-base text-gray-200 sm:text-lg md:text-xl max-w-xl">
    //         Control your entire social life in one platform.
    //       </p>

    //       {/* CTA */}
    //       <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-start">
    //         <button className="inline-flex items-center rounded-full bg-yellow-400 px-6 py-3 font-semibold text-black shadow hover:bg-yellow-500 transition">
    //           Get Started <ArrowRightIcon className="ml-2 h-5 w-5" />
    //         </button>
    //       </div>

    //       {/* Community & Rating */}
    //       <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-start">
    //         {/* Community Avatars */}
    //         <div className="flex items-center -space-x-2">
    //           <Image
    //             src="/images/communitiy-1.jpg"
    //             alt="Community member"
    //             width={40}
    //             height={40}
    //             className="h-[40px] w-[40px] rounded-[10px] border-2 border-white"
    //           />
    //           <Image
    //             src="/images/communitiy-2.jpg"
    //             alt="Community member"
    //             width={40}
    //             height={40}
    //             className="h-[40px] w-[40px] rounded-[10px] border-2 border-white"
    //           />
    //           <Image
    //             src="/images/communitiy-3.jpg"
    //             alt="Community member"
    //             width={40}
    //             height={40}
    //             className="h-[40px] w-[40px] rounded-[10px] border-2 border-white"
    //           />
    //         </div>
    //         <p className="capitalize">
    //           <span className="block text-[16px] font-medium  text-primary dark:text-white leading-[normal]">
    //             500+
    //           </span>
    //           <span className="text-[14px] font-normal text-gray-200 leading-[normal]">
    //             Active Communities
    //           </span>
    //         </p>

    //         {/* Rating */}
    //         <div className="flex items-center gap-2 sm:ml-6">
    //           <span className="flex h-[40px] w-[40px] rounded-[10px] items-center justify-center bg-[#222] text-black font-bold">
    //             <StarIcon
    //               className="h-[16px] w-[16px]"
    //               color="#FCD228"
    //               size={16}
    //               viewBox="0 0 16 16"
    //             />
    //           </span>
    //           <p className="capitalize">
    //             <span className="block text-[16px] font-medium  text-primary dark:text-white leading-[normal]">
    //               4.8
    //             </span>
    //             <span className="text-[14px] font-normal text-gray-200 leading-[normal]">
    //               Trustpilot & App Store
    //             </span>
    //           </p>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </section>

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-secondary/10" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />

      <div className="max-w-[1400px] px-[2rem] relative z-10 py-24 max-des-xs:py-[60px] lg:py-32 mx-auto max-mb-xl:py-[30px]">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 max-mb-xl:space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold ">
              A Social Marketplace for{' '}
              <span className="bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
                Human Connection
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg">
              Briteside offers a complete platform for connecting with your favorite people
              (including celebrities), discovering events, and joining communities.
            </p>

            <ul className="space-y-2 text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Algorithm free social feed
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Less Ads
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                More connections
              </li>
            </ul>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/pre-launch"
                className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md px-8 w-full sm:w-auto gap-2"
              >
                Reserve Your Username
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-arrow-right h-4 w-4"
                  data-lov-id="src/pages/LandingPage.tsx:119:42"
                  data-lov-name="ArrowRight"
                  data-component-path="src/pages/LandingPage.tsx"
                  data-component-line="119"
                  data-component-file="LandingPage.tsx"
                  data-component-name="ArrowRight"
                  data-component-content="%7B%22className%22%3A%22h-4%20w-4%22%7D"
                >
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </Link>
            </div>

            {/* <div className="flex items-center justify-center md:justify-start gap-8 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">10K+</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">500+</div>
                <div className="text-sm text-muted-foreground">Events Monthly</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">50+</div>
                <div className="text-sm text-muted-foreground">Cities</div>
              </div>
            </div> */}
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <video
                src="/assets/video/hero-video-L0EvZF98.mp4"
                loop
                autoPlay
                muted
                playsInline
                className="w-full h-[500px] object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <Card className="bg-card/90 backdrop-blur-sm border-none">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <Heart className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold">Thousands are signing up</div>
                      <div className="text-sm text-muted-foreground">
                        Build meaningful connections
                      </div>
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
