// import type { AuthResponse, SessionResponse, RegisterData } from "@/types/auth";
// import { createBaseHeaders, createAuthHeaders } from "@/lib/utils/headers";

// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// class BackendAuth {
//   private token: string | null = null;

//   constructor() {
//     if (typeof window !== "undefined") {
//       this.token = localStorage.getItem("auth_token");
//     }
//   }

//   async login(usernameOrEmailOrPhone: string, password: string): Promise<AuthResponse> {
//     const response = await fetch(`${API_BASE_URL}/auth/login`, {
//       method: "POST",
//       headers: createBaseHeaders(),
//       body: JSON.stringify({ identifier: usernameOrEmailOrPhone, password }),
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.error?.message || data.message || "Login failed");
//     }

//     // Store token
//     if (typeof window !== "undefined" && data.data.token) {
//       localStorage.setItem("auth_token", data.data.token);
//       this.token = data.data.token;
//     }

//     return data;
//   }

//   async register(userData: RegisterData): Promise<AuthResponse> {
//     const response = await fetch(`${API_BASE_URL}/auth/register`, {
//       method: "POST",
//       headers: createBaseHeaders(),
//       body: JSON.stringify(userData),
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(
//         data.error?.message || data.message || "Registration failed"
//       );
//     }

//     // Store token
//     if (typeof window !== "undefined" && data.data.token) {
//       localStorage.setItem("auth_token", data.data.token);
//       this.token = data.data.token;
//     }

//     return data;
//   }

//   async getSession(): Promise<SessionResponse | null> {
//     if (!this.token) {
//       return null;
//     }

//     try {
//       const response = await fetch(`${API_BASE_URL}/auth/session`, {
//         method: "GET",
//         headers: createAuthHeaders(this.token),
//       });

//       if (!response.ok) {
//         // Token might be expired, remove it
//         this.logout();
//         return null;
//       }

//       const data = await response.json();
//       return data;
//     } catch (error) {
//       console.error("Session fetch error:", error);
//       this.logout();
//       return null;
//     }
//   }

//   async logout(): Promise<void> {
//     try {
//       if (this.token) {
//         await fetch(`${API_BASE_URL}/auth/logout`, {
//           method: "POST",
//           headers: createAuthHeaders(this.token),
//         });
//       }
//     } catch (error) {
//       console.error("Logout error:", error);
//     } finally {
//       // Always clear local storage
//       if (typeof window !== "undefined") {
//         localStorage.removeItem("auth_token");
//       }
//       this.token = null;
//     }
//   }

//   getToken(): string | null {
//     return this.token;
//   }

//   isAuthenticated(): boolean {
//     return !!this.token;
//   }

//   initiateGoogleAuth(): void {
//     window.location.href = `${API_BASE_URL}/auth/google`;
//   }
// }

// export const backendAuth = new BackendAuth();

import type { AuthResponse, SessionResponse, RegisterData } from '@/types/auth';
import { createBaseHeaders, createAuthHeaders } from '@/lib/utils/headers';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class BackendAuth {
  private token: string | null = null;
  private refreshToken: string | null = null;
  private refreshPromise: Promise<string | null> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
      this.refreshToken = localStorage.getItem('refresh_token');
    }
  }

  private setCookie(name: string, value: string, days: number = 7) {
    if (typeof window === 'undefined') return;
    let expires = '';
    if (days) {
      const date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      expires = '; expires=' + date.toUTCString();
    }
    document.cookie = name + '=' + (value || '') + expires + '; path=/; Secure; SameSite=Strict';
  }

  private eraseCookie(name: string) {
    if (typeof window === 'undefined') return;
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
  }

  // Updated with csrfToken parameter
  async login(
    usernameOrEmailOrPhone: string,
    password: string,
    csrfToken: string | null
  ): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      // Pass csrfToken to your header utility
      headers: createBaseHeaders(csrfToken),
      body: JSON.stringify({ identifier: usernameOrEmailOrPhone, password }),
      credentials: 'include', // Important: Ensures cookies are sent/received
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Login failed');
    }

    if (typeof window !== 'undefined') {
      const access = data?.data?.tokens?.access;
      const refresh = data?.data?.tokens?.refresh;

      if (access?.token) {
        localStorage.setItem('auth_token', access.token);
        this.setCookie('auth_token', access.token);
        this.token = access.token;
        if (access.expires) localStorage.setItem('auth_token_expires', access.expires);
      } else if (data?.data?.token) {
        localStorage.setItem('auth_token', data.data.token);
        this.setCookie('auth_token', data.data.token);
        this.token = data.data.token;
      }

      if (refresh?.token) {
        localStorage.setItem('refresh_token', refresh.token);
        this.setCookie('refresh_token', refresh.token);
        this.refreshToken = refresh.token;
        if (refresh.expires) localStorage.setItem('refresh_token_expires', refresh.expires);
      }
    }

    return data;
  }

  // Updated with csrfToken parameter
  async register(userData: RegisterData, csrfToken: string | null): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: createBaseHeaders(csrfToken),
      body: JSON.stringify(userData),
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || data.message || 'Registration failed');
    }

    if (typeof window !== 'undefined') {
      const access = data?.data?.tokens?.access;
      const refresh = data?.data?.tokens?.refresh;

      if (access?.token) {
        localStorage.setItem('auth_token', access.token);
        this.setCookie('auth_token', access.token);
        this.token = access.token;
        if (access.expires) localStorage.setItem('auth_token_expires', access.expires);
      } else if (data?.data?.token) {
        localStorage.setItem('auth_token', data.data.token);
        this.setCookie('auth_token', data.data.token);
        this.token = data.data.token;
      }

      if (refresh?.token) {
        localStorage.setItem('refresh_token', refresh.token);
        this.setCookie('refresh_token', refresh.token);
        this.refreshToken = refresh.token;
        if (refresh.expires) localStorage.setItem('refresh_token_expires', refresh.expires);
      }
    }

    return data;
  }

  // Simple refresh: call refresh-token endpoint and update stored tokens
  async refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      if (!this.refreshToken) {
        throw new Error('Your session has expired. Please sign in again.');
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: createBaseHeaders(null),
        body: JSON.stringify({ refreshToken: this.refreshToken }),
        credentials: 'include',
      });

      if (!response.ok) {
        // Clear tokens and redirect to login
        this.logout(null);
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        throw new Error('Token refresh failed');
      }

      const data = await response.json();

      if (typeof window !== 'undefined') {
        const access = data.tokens?.access;
        const refresh = data.tokens?.refresh;

        if (access?.token) {
          localStorage.setItem('auth_token', access.token);
          this.setCookie('auth_token', access.token);
          this.token = access.token;
          if (access.expires) {
            localStorage.setItem('auth_token_expires', access.expires);
          }
        }

        if (refresh?.token) {
          localStorage.setItem('refresh_token', refresh.token);
          this.setCookie('refresh_token', refresh.token);
          this.refreshToken = refresh.token;
          if (refresh.expires) {
            localStorage.setItem('refresh_token_expires', refresh.expires);
          }
        }
      }

      return this.token;
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  async getSession(): Promise<SessionResponse | null> {
    if (!this.token) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/session`, {
        method: 'GET',
        headers: createAuthHeaders(this.token),
      });

      if (!response.ok) {
        this.logout(null); // Passing null since GET usually clears session via cookie
        return null;
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Session fetch error:', error);
      this.logout(null);
      return null;
    }
  }

  // Updated with optional csrfToken parameter
  async logout(csrfToken: string | null): Promise<void> {
    try {
      if (this.token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: createAuthHeaders(this.token, csrfToken),
          credentials: 'include',
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        this.eraseCookie('auth_token');
        this.eraseCookie('refresh_token');
      }
      this.token = null;
      this.refreshToken = null;
      this.refreshPromise = null;
    }
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  initiateOAuth(provider: 'google' | 'facebook' | 'apple', returnTo?: string): void {
    const url = new URL(`${API_BASE_URL}/auth/${provider}`);
    if (returnTo) {
      url.searchParams.set('returnTo', returnTo);
    }
    window.location.href = url.toString();
  }

  initiateGoogleAuth(): void {
    this.initiateOAuth('google');
  }

  initiateFacebookAuth(): void {
    this.initiateOAuth('facebook');
  }

  initiateAppleAuth(): void {
    this.initiateOAuth('apple');
  }
}

export const backendAuth = new BackendAuth();
