import React from 'react';
import { AddToCalendarButton as ATCButton } from 'add-to-calendar-button-react';

export interface AddToCalendarButtonProps {
  title: string;
  description?: string;
  location?: string;
  startDate: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  /**
   * IANA timezone string, e.g. "America/New_York".
   * Defaults to "currentBrowser" so the user's local timezone is used.
   */
  timeZone?: string;
  options?: (
    | 'Apple'
    | 'Google'
    | 'iCal'
    | 'Microsoft365'
    | 'MicrosoftTeams'
    | 'Outlook.com'
    | 'Yahoo'
  )[];
  label?: string;
  lightMode?: 'system' | 'dark' | 'light' | 'bodyScheme';
  buttonStyle?:
    | 'default'
    | 'simple'
    | '3d'
    | 'flat'
    | 'round'
    | 'neumorphism'
    | 'text'
    | 'date'
    | 'custom'
    | 'none';
  listStyle?: 'dropdown' | 'dropdown-static' | 'dropup-static' | 'overlay' | 'modal';
  size?: string;
  customCss?: string;
}

const AddToCalendarButton: React.FC<AddToCalendarButtonProps> = ({
  title,
  description,
  location,
  startDate,
  startTime,
  endDate,
  endTime,
  timeZone = 'currentBrowser',
  options = ['Apple', 'Google', 'iCal', 'Outlook.com', 'Yahoo', 'Microsoft365', 'MicrosoftTeams'],
  label = 'Add to Calendar',
  lightMode = 'bodyScheme',
  buttonStyle = 'date',
  listStyle = 'dropdown',
  size = '3',

  customCss = '/styles/calendar-button.css',
}) => {
  return (
    <ATCButton
      name={title}
      description={description}
      location={location}
      startDate={startDate}
      startTime={startTime}
      endDate={endDate ?? startDate}
      endTime={endTime}
      timeZone={timeZone}
      options={options}
      label={label}
      lightMode={lightMode}
      buttonStyle={buttonStyle}
      listStyle={listStyle}
      size={size}
      // hideIconButton
      hideBranding
      hideCheckmark
    />
  );
};

export default AddToCalendarButton;
