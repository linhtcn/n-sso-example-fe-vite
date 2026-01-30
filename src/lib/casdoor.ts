import Sdk from 'casdoor-js-sdk';

/** Backend server URL for SDK server calls (signinPath). */
export const ServerUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

/**
 * Casdoor SDK configuration.
 *
 * Note:
 * - `signinPath` should point to your backend API that exchanges `{ code, state }` for tokens.
 * - In this example app, that endpoint is `POST /api/v1/auth/callback`.
 */
export const sdkConfig = {
  serverUrl: import.meta.env.VITE_CASDOOR_ENDPOINT || 'http://127.0.0.1',
  clientId: import.meta.env.VITE_CASDOOR_CLIENT_ID || '',
  appName: import.meta.env.VITE_CASDOOR_APPLICATION_NAME || '',
  organizationName: import.meta.env.VITE_CASDOOR_ORGANIZATION_NAME || '',
  redirectPath: '/callback',
  signinPath: '/api/v1/auth/callback',
};

export const CasdoorSDK = new Sdk(sdkConfig);
