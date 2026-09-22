import { Icon, IconProps } from './Icon';

export const SmileyIcon = ({ color = '#FCD228', ...props }: IconProps) => {
  return (
    <Icon {...props}>
      <path
        d="M20 36.6666C29.2047 36.6666 36.6666 29.2047 36.6666 19.9999C36.6666 10.7952 29.2047 3.33325 20 3.33325C10.7952 3.33325 3.33331 10.7952 3.33331 19.9999C3.33331 29.2047 10.7952 36.6666 20 36.6666Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 23.3333C13.3333 23.3333 15.8333 26.6666 20 26.6666C24.1666 26.6666 26.6666 23.3333 26.6666 23.3333"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 15H15.0167"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 15H25.0167"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};
