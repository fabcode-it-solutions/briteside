import { cn } from '@/utils/global';
import React from 'react';
import { CircleRightArrowIcon, SmileyIcon } from '../icons';
import { eventBenefits, groupBenefits } from '@/data/static-data';

const BenefitsSection = () => {
  return (
    <div className="py-[50px] px-[28px]">
      <div className="section-heading mb-[32px] xl:mb-[50ox]">
        <h2
          className={cn(
            'text-center text-[24px] lg:text-[32px] font-bold text-black',
            'mb-[10px] font-bold capitalize leading-[normal]'
          )}
        >
          Connect Through Events & Groups
        </h2>
        <p className="text-center text-[18px] lg:text-[20] leading-[30px] capitalize">
          <span className="block">Find your tribe, share experiences, and build</span>
          <span className="block">lasting bonds.</span>
        </p>
      </div>
      <div className="xl:max-w-[1500px] md:max-w-[1200px] mx-auto bg-secondary-black rounded-[20px]">
        <div className="grid grid-cols-1 md:grid-cols-2 relative">
          {/* Vertical Divider */}
          <div className="hidden md:block absolute top-6 bottom-6 left-1/2 w-px bg-gray-300" />

          {/* Event Benefits */}
          <div className="xl:py-[70px] xl:px-[60px] py-[40px] px-[25px]">
            <div className="flex">
              <h3
                className={cn(
                  'xl:text-[28px] lg:text-[24px] text-[20px] capitalize',
                  'font-bold  text-primary dark:text-white mb-6 text-center md:text-left leading-[normal]'
                )}
              >
                Event Benefits
              </h3>
              <SmileyIcon viewBox="0 0 40 40" className="w-[40px] h-[40px] ml-auto" />
            </div>
            <ul className="space-y-4">
              {eventBenefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start xl:gap-5 gap-3">
                  <CircleRightArrowIcon
                    viewBox="0 0 40 40"
                    className="shrink-0 w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 xl:w-10 xl:h-10"
                  />
                  <p className=" text-primary dark:text-white lg:text-[20px] text-[16px] capitalize leading-[normal] xl:mb-[32px] md:mb-[24px]">
                    <span className="font-semibold">{benefit.title} </span>
                    {benefit.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Group Benefits */}
          <div className="xl:py-[70px] xl:px-[60px] py-[40px] px-[25px]">
            <div className="flex">
              <h3
                className={cn(
                  'xl:text-[28px] lg:text-[24px] text-[20px] capitalize',
                  'font-bold  text-primary dark:text-white mb-6 text-center md:text-left leading-[normal]'
                )}
              >
                Group Benefits
              </h3>
              <SmileyIcon viewBox="0 0 40 40" className="w-[40px] h-[40px] ml-auto" />
            </div>
            <ul className="space-y-4">
              {groupBenefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start xl:gap-5 gap-3">
                  <CircleRightArrowIcon
                    viewBox="0 0 40 40"
                    className="shrink-0 w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 xl:w-10 xl:h-10"
                  />
                  <p className=" text-primary dark:text-white lg:text-[20px] text-[16px] capitalize leading-[normal] xl:mb-[32px] md:mb-[24px]">
                    <span className="font-semibold">{benefit.title} </span>
                    {benefit.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BenefitsSection;
