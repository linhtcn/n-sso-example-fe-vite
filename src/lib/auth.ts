import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
const API_URL = `${API_BASE_URL}/api/v1`;

export interface User {
  owner: string;
  name: string;
  id: string;
  type: string;
  displayName: string;
  email: string;
  phone?: string;
  avatar?: string;
  roles?: string[];
  permissions?: string[];
  isAdmin?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

const getAuthHeaders = (accessToken: string) => ({
  Authorization: `Bearer ${accessToken}`,
});

/**
 * Get user roles and permissions
 */
export async function getUserPermissions(accessToken: string) {
  const response = await axios.get(`${API_URL}/user/permissions`, {
    headers: getAuthHeaders(accessToken),
  });
  return response.data;
}

/**
 * Refresh access token
 */
export async function refreshToken(refreshToken: string): Promise<AuthTokens> {
  const response = await axios.post(`${API_URL}/auth/refresh`, {
    refreshToken,
  });
  return response.data;
}

/**
 * Logout - call backend to invalidate session
 */
export async function logout(accessToken: string) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await axios.post(
      `${API_URL}/auth/logout`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        withCredentials: true,
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);
    return response.data;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'CanceledError' || error.code === 'ECONNABORTED') {
      console.error('Logout timeout - continuing with local logout');
    }
    throw error;
  }
}

/**
 * Storage helpers
 */
export const storage = {
  setTokens(tokens: AuthTokens) {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(tokens.user));
  },

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  },

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  },

  getUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
};
