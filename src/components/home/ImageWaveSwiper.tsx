'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { cn } from '@/utils/global';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '@/data/static-data';

// Duplicate images for seamless looping
const LOOP_IMAGES = [...IMAGES, ...IMAGES];

export default function ImageWaveMotion() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(30); // default

  useEffect(() => {
    if (trackRef.current) {
      const trackWidth = trackRef.current.scrollWidth / 2; // half, since we duplicated
      const speed = 80; // pixels per second (tweak for desired smoothness)
      const newDuration = trackWidth / speed;
      setDuration(newDuration);
    }
  }, []);

  return (
    <section className="relative bg-gradient-to-b from-[#FFFFFF] to-[#FCD22833]/20 overflow-hidden rounded-[50px]">
      <div className="py-[50px] px-[28px]">
        <h2
          className={cn(
            'text-center text-[24px] lg:text-[32px] font-bold text-black',
            'mb-[10px] capitalize leading-[normal]'
          )}
        >
          Real people, true connections
        </h2>
        <p className="text-center text-[18px] lg:text-[20px] leading-[30px] capitalize">
          <span className="block">Where meaningful connections turn into</span>
          <span className="block">lasting memories.</span>
        </p>

        <div className="relative w-full overflow-hidden mt-12 py-[50px]">
          <motion.div
            ref={trackRef}
            className="flex gap-6"
            animate={{ x: ['0%', '-50%'] }}
            transition={{
              ease: 'linear',
              duration,
              repeat: Infinity,
            }}
          >
            {LOOP_IMAGES.map((src, idx) => (
              <div
                key={idx}
                className={cn(
                  'xl:w-[350px] xl:h-[500px] lg:w-[300px] lg:h-[400px] md:w-[250px] md:h-[350px] w-[180px] h-[250px]',
                  'relative overflow-hidden rounded-[20px] flex-shrink-0',
                  'transition-transform hover:scale-105',
                  `${idx % 2 === 0 ? 'translate-y-4' : '-translate-y-4'}`
                )}
              >
                <Image src={src} alt={`Gallery image ${idx + 1}`} fill className="object-cover" />
                <div className="absolute bottom-0 left-0 right-0 bg-white/4 p-3 backdrop-blur-[3.5px] rounded-b-[20px]">
                  <p className=" text-primary dark:text-white xl:text-[28px] lg:text-[24px] md:text-[20px] text-[16px] font-semibold text-center capitalize">
                    {
                      ['Music', 'Technology', 'Sports', 'Wellness', 'Travel', 'Art', 'Fashion'][
                        idx % 7
                      ]
                    }
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
