import { NextRequest } from 'next/server';

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
  firstName?: string;
  lastName?: string;
  name?: string;
  image?: string;
}

export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  try {
    // Get user ID from middleware-set header
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return null;
    }

    // User data is already validated by backend middleware
    // Return basic user info from headers if available
    const userEmail = request.headers.get('x-user-email');
    const userFirstName = request.headers.get('x-user-firstname');
    const userLastName = request.headers.get('x-user-lastname');

    if (userEmail) {
      return {
        id: userId,
        email: userEmail,
        roles: ['authenticated'], // Basic role, actual roles handled by backend
        firstName: userFirstName || undefined,
        lastName: userLastName || undefined,
        name: `${userFirstName || ''} ${userLastName || ''}`.trim(),
        image: undefined,
      };
    }

    return null;
  } catch (error) {
    console.error('Auth middleware error:', error);
    return null;
  }
}
