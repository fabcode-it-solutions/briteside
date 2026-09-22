import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { CheckCircle } from 'lucide-react';

const ComparisonSection = () => {
  return (
    // <section className="py-24 bg-muted/30 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
    //   <div className="container max-w-[1400px] mx-auto px-[2rem] max-mb-md:px-4">
    //     <div className="text-center mb-16 max-mb-md:mb-6">
    //       <h2 className="text-3xl md:text-4xl font-bold mb-4">
    //         Stop losing money to other platforms
    //       </h2>
    //       <p className="text-muted-foreground max-w-2xl mx-auto">
    //         Algorithms bury your content. Ads steal attention. Followers don&apos;t convert to
    //         income. The old model is broken — and you&apos;re tired of playing a rigged game.
    //       </p>
    //     </div>

    //     {/* Desktop Grid / Mobile Snap Scroll */}
    //     <div className="md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6 max-w-6xl mx-auto">
    //       <div className="md:contents flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4 md:overflow-visible md:snap-none scrollbar-hide">
    //         {/* Intro */}
    //         <div className="snap-center flex-shrink-0 w-[85vw] max-w-[320px] md:w-auto md:max-w-none">
    //           <Card className="border-destructive/30 bg-destructive/5 h-full">
    //             <CardContent className="p-6">
    //               <div className="text-destructive font-semibold mb-2">Intro</div>
    //               <div className="text-4xl font-bold text-destructive">70%</div>
    //               <div className="text-sm text-muted-foreground mb-4">What you keep</div>
    //               <ul className="space-y-2 text-sm text-muted-foreground">
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   30% platform fee
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   No social feed
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   Video calls only
    //                 </li>
    //               </ul>
    //             </CardContent>
    //           </Card>
    //         </div>

    //         {/* Cameo */}
    //         <div className="snap-center flex-shrink-0 w-[85vw] max-w-[320px] md:w-auto md:max-w-none">
    //           <Card className="border-destructive/30 bg-destructive/5 h-full">
    //             <CardContent className="p-6">
    //               <div className="text-destructive font-semibold mb-2">Cameo</div>
    //               <div className="text-4xl font-bold text-destructive">75%</div>
    //               <div className="text-sm text-muted-foreground mb-4">What you keep</div>
    //               <ul className="space-y-2 text-sm text-muted-foreground">
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   25% platform fee
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   No social feed
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   Video messages only
    //                 </li>
    //               </ul>
    //             </CardContent>
    //           </Card>
    //         </div>

    //         {/* Patreon */}
    //         <div className="snap-center flex-shrink-0 w-[85vw] max-w-[320px] md:w-auto md:max-w-none">
    //           <Card className="border-destructive/30 bg-destructive/5 h-full">
    //             <CardContent className="p-6">
    //               <div className="text-destructive font-semibold mb-2">Patreon</div>
    //               <div className="text-4xl font-bold text-destructive">88%</div>
    //               <div className="text-sm text-muted-foreground mb-4">What you keep</div>
    //               <ul className="space-y-2 text-sm text-muted-foreground">
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   8-12% platform fee
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   No social discovery
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
    //                   No direct 1:1 sessions
    //                 </li>
    //               </ul>
    //             </CardContent>
    //           </Card>
    //         </div>

    //         {/* Briteside */}
    //         <div className="snap-center flex-shrink-0 w-[85vw] max-w-[320px] md:w-auto md:max-w-none">
    //           <Card className="border-primary/30 bg-primary/5 relative overflow-hidden h-full">
    //             <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-xs font-medium">
    //               Best
    //             </div>
    //             <CardContent className="p-6">
    //               <div className=" text-primary dark:text-white font-semibold mb-2">Briteside</div>
    //               <div className="text-4xl font-bold text-primary">95%</div>
    //               <div className="text-sm text-muted-foreground mb-4">What you keep</div>
    //               <ul className="space-y-2 text-sm">
    //                 <li className="flex items-start gap-2">
    //                   <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
    //                   Only 5% fee
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
    //                   Built-in social feed
    //                 </li>
    //                 <li className="flex items-start gap-2">
    //                   <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
    //                   1:1 video + messages
    //                 </li>
    //               </ul>
    //             </CardContent>
    //           </Card>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </section>
    <section className="py-24 bg-muted/30">
      <div className="container max-w-[1400px] mx-auto px-8 lg:px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Stop losing money to other platforms
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Algorithms bury your content. Ads steal attention. Followers don&apos;t convert to
            income. The old model is broken — and you&apos;re tired of playing a rigged game.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {/* Intro */}
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-6">
              <div className="text-destructive font-semibold mb-2">Intro</div>
              <div className="text-4xl font-bold text-destructive">70%</div>
              <div className="text-sm text-muted-foreground mb-4">What you keep</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  30% platform fee
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  No social feed
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  Video calls only
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Cameo */}
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-6">
              <div className="text-destructive font-semibold mb-2">Cameo</div>
              <div className="text-4xl font-bold text-destructive">75%</div>
              <div className="text-sm text-muted-foreground mb-4">What you keep</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  25% platform fee
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  No social feed
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  Video messages only
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Patreon */}
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-6">
              <div className="text-destructive font-semibold mb-2">Patreon</div>
              <div className="text-4xl font-bold text-destructive">88%</div>
              <div className="text-sm text-muted-foreground mb-4">What you keep</div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  8-12% platform fee
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  No social discovery
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                  No direct 1:1 sessions
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Briteside */}
          <Card className="border-primary/30 bg-primary/5 relative overflow-hidden">
            <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-xs font-medium">
              Best
            </div>
            <CardContent className="p-6">
              <div className=" text-primary dark:text-white font-semibold mb-2">Briteside</div>
              <div className="text-4xl font-bold text-primary">95%</div>
              <div className="text-sm text-muted-foreground mb-4">What you keep</div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
                  Only 5% fee
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
                  Built-in social feed
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4  text-primary dark:text-white mt-0.5 flex-shrink-0" />
                  1:1 video + messages
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default ComparisonSection;
