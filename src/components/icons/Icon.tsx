import { ComponentProps } from 'react';

export interface IconProps extends ComponentProps<'svg'> {
  size?: number | string;
  color?: string;
}

export const Icon = ({
  size = 24,
  color = 'currentColor',
  className = '',
  children,
  ...props
}: IconProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox={props.viewBox || '0 0 24 24'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
};
