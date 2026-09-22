// import Link from 'next/link';
// import React, { ReactNode } from 'react';
// import { Button } from '../ui/Button';
// import { ArrowRight } from 'lucide-react';

// interface CTAButton {
//   label: string;
//   href: string;
//   variant?: 'default' | 'outline';
//   showArrow?: boolean;
// }

// interface CTASectionProps {
//   title: string;
//   description: string;
//   buttons: CTAButton[];
// }

// const CTASection = ({ title, description, buttons }: CTASectionProps) => {
//   return (
//     <section className="py-24 bg-primary/5 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
//       <div className="container text-center max-w-[1400px] mx-auto md:px-[2rem] max-mb-md:px-4 !px-8">
//         <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>

//         <p className="text-muted-foreground max-w-xl mx-auto mb-8">{description}</p>

//         <div className="flex flex-col sm:flex-row gap-4 justify-center">
//           {buttons.map((btn, index) => (
//             <Link
//               key={index}
//               href={btn.href}
//               className=" w-fit md:max-w-none mx-auto md:mx-0  inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 h-11 rounded-md gap-2 text-lg px-8 py-6"
//             >
//               {btn.label}
//               {btn.showArrow && <ArrowRight className="h-5 w-5" />}
//             </Link>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// };

// export default CTASection;

import Link from 'next/link';
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface CTAButton {
  label: string;
  href?: string;
  variant?: 'default' | 'outline';
  showArrow?: boolean;
}

interface CTASectionProps {
  title: string;
  description: string;
  buttons: CTAButton[];
}

const CTASection = ({ title, description, buttons }: CTASectionProps) => {
  const baseButtonClass =
    'w-fit md:max-w-none mx-auto md:mx-0 inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-11 rounded-md gap-2 text-lg px-8 py-6';

  const variantClasses = {
    outline:
      'border border-input  text-primary dark:text-white bg-background hover:bg-accent hover:text-accent-foreground',
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  };

  return (
    <section className="py-24 bg-primary/5 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="container text-center max-w-[1400px] mx-auto md:px-[2rem] max-mb-md:px-4 !px-8">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>

        <p className="text-muted-foreground max-w-xl mx-auto mb-8">{description}</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {buttons.map((btn, index) => (
            <Link key={index} href={btn.href || '#'}>
              <Button className={`${baseButtonClass} ${variantClasses[btn.variant || 'default']}`}>
                {btn.label}
                {btn.showArrow && <ArrowRight className="h-5 w-5" />}
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CTASection;
