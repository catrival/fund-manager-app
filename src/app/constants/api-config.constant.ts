/** Base URL for the AWS Fund API. */
export const API_BASE_URL = 'https://kadcm2mnej.execute-api.us-east-1.amazonaws.com';

/** API Endpoints. */
export const API_ENDPOINTS = {
  /** Get all available funds */
  FUNDS: `${API_BASE_URL}/funds`,
} as const;

/** HTTP Configuration defaults. */
export const HTTP_CONFIG = {
  /** Default timeout for HTTP requests in milliseconds */
  TIMEOUT: 30000,
  /** Default retry attempts for failed requests */
  RETRY_ATTEMPTS: 3,
} as const;
