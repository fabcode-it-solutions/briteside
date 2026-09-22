'use client';

import { forwardRef } from 'react';
import { PhoneInput as BasePhoneInput, PhoneInputRefType } from 'react-international-phone';
import 'react-international-phone/style.css';

interface PhoneInputProps {
  value?: string;
  onChange?: (phone: string) => void;
  error?: string;
  placeholder?: string;
  className?: string; // This is for your custom wrapper styling
}

const PhoneInput = forwardRef<PhoneInputRefType, PhoneInputProps>(
  ({ error, value, onChange, placeholder, className = '' }, ref) => {
    return (
      <div className="space-y-1">
        <div
          className={`flex items-center w-full rounded-md border border-input transition-all duration-200 bg-transparent ${
            error
              ? 'border-red-500 ring-1 ring-red-500'
              : 'focus-within:outline-none focus-within:border-green-500 focus-within:ring-0'
          }`}
        >
          <BasePhoneInput
            ref={ref}
            defaultCountry="us"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            inputClassName={`w-full !border-0 !border-l !border-l-border focus:ring-0 px-3 py-2 !h-10 text-base md:text-sm !bg-transparent placeholder:text-muted-foreground !text-foreground !rounded-r-md ${className}`}
            countrySelectorStyleProps={{
              buttonClassName: `px-3 !border-0 !h-10 hover:bg-muted transition-colors !px-[6px] !bg-transparent !rounded-l-md`,
              dropdownStyleProps: {
                className: '',
              },
            }}
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

PhoneInput.displayName = 'PhoneInput';

export default PhoneInput;
