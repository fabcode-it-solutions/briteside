import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 🔹 Skip static & auth routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/api/auth') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // =========================================================
  // ✅ 1️⃣ FRONTEND PAGE PROTECTION
  // =========================================================

  const protectedPages = [
    '/admin',
    '/create-story',
    '/create-post',
    '/events/create',
    '/create-group',
    '/profile',
    '/organizer',
    '/create-event',
    '/create-organizer-profile',
  ];

  const isProtectedPage = protectedPages.some(route => pathname.startsWith(route));

  if (isProtectedPage) {
    const authToken = request.cookies.get('auth_token')?.value;

    if (!authToken) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // =========================================================
  // ✅ 2️⃣ API ROUTE PROTECTION
  // =========================================================

  if (pathname.startsWith('/api/')) {
    const protectedRoutes = [
      '/api/tickets/purchase',
      '/api/events/join',
      '/api/organizer/members',
      '/api/user/tickets',
    ];

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (isProtectedRoute) {
      const authHeader = request.headers.get('authorization');
      const token = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : request.cookies.get('auth_token')?.value;

      if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/session`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const sessionData = await response.json();
        const userId = sessionData.data?.user?.id;

        if (!userId) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-user-id', userId);
        requestHeaders.set('authorization', `Bearer ${token}`);

        return NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });
      } catch (error) {
        console.error('Auth validation error:', error);
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
