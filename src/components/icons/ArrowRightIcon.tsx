import { Icon, IconProps } from './Icon';

export const ArrowRightIcon = ({ color = 'currentColor', ...props }: IconProps) => {
  return (
    <Icon {...props}>
      <path
        d="M5 12H19M19 12L12 5M19 12L12 19"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};
