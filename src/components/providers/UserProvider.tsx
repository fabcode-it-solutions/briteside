'use client';

import { useUserInitialization } from '@/hooks/useUserInitialization';

interface UserProviderProps {
  children: React.ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  useUserInitialization();
  return <>{children}</>;
};
