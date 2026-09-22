// /**
//  * Utility functions for generating HTTP headers
//  */

// export const createBaseHeaders = (): Record<string, string> => ({
//   "Content-Type": "application/json",
//   "ngrok-skip-browser-warning": "true",
// });

// export const createAuthHeaders = (token: string): Record<string, string> => ({
//   ...createBaseHeaders(),
//   Authorization: `Bearer ${token}`,
// });

// export const createUploadHeaders = (token?: string): Record<string, string> => {
//   const headers: Record<string, string> = {
//     "ngrok-skip-browser-warning": "true",
//   };

//   if (token) {
//     headers.Authorization = `Bearer ${token}`;
//   }

//   return headers;
// };

/**
 * Utility functions for generating HTTP headers
 */

// Added csrfToken parameter
export const createBaseHeaders = (csrfToken?: string | null): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  };

  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  return headers;
};

export const createAuthHeaders = (
  token: string,
  csrfToken?: string | null
): Record<string, string> => ({
  ...createBaseHeaders(csrfToken),
  Authorization: `Bearer ${token}`,
});

export const createUploadHeaders = (token?: string): Record<string, string> => {
  const headers: Record<string, string> = {
    'ngrok-skip-browser-warning': 'true',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};
