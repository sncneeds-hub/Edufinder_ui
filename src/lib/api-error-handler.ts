/**
 * API Error Handler & Interceptor
 * Handles all API response errors consistently
 */

import { parseApiError, handleHttpError, logError } from './error-handler';

export interface ApiErrorOptions {
  context?: string;
  showLog?: boolean;
  retry?: boolean;
}

/**
 * Process API response and handle errors
 */
export function processApiResponse<T>(
  response: any,
  options: ApiErrorOptions = {}
): { success: boolean; data?: T; error?: any } {
  const { context = 'API Call', showLog = true } = options;

  try {
    // Check if response has success flag
    if (response && typeof response === 'object') {
      if (response.success === false) {
        // API returned error response
        const error = response.error || response.message;
        if (showLog) {
          logError(error, context);
        }
        return {
          success: false,
          error: parseApiError(error),
        };
      }

      if (response.success === true || response.data) {
        // API returned success
        return {
          success: true,
          data: response.data || response,
        };
      }
    }

    // Default: treat as success
    return {
      success: true,
      data: response,
    };
  } catch (error) {
    if (showLog) {
      logError(error, context);
    }
    return {
      success: false,
      error: parseApiError(error),
    };
  }
}

/**
 * Handle HTTP error responses
 */
export function handleResponseError(
  statusCode: number,
  body: any,
  context?: string
) {
  const errorInfo = handleHttpError(statusCode, body);
  
  if (context) {
    logError(errorInfo, context);
  }

  return errorInfo;
}

/**
 * Check if error is retryable
 */
export function isRetryableError(statusCode?: number): boolean {
  if (!statusCode) return true;
  
  // Retry on network/server errors, not on client errors
  return statusCode >= 500 || statusCode === 408 || statusCode === 429;
}

/**
 * Validate response data structure
 */
export function validateResponseStructure(response: any): boolean {
  if (!response || typeof response !== 'object') {
    return false;
  }

  // Check for required fields
  if ('success' in response || 'data' in response || 'error' in response) {
    return true;
  }

  return true; // Allow flexible responses
}

/**
 * Extract error message from various response formats
 */
export function extractErrorMessage(response: any): string {
  if (!response) return 'Unknown error';

  if (typeof response === 'string') return response;

  if (typeof response === 'object') {
    // Try common error message fields
    return (
      response.message ||
      response.error ||
      response.errorMessage ||
      response.msg ||
      'Unknown error'
    );
  }

  return 'Unknown error';
}

/**
 * Create standardized error response
 */
export function createErrorResponse(
  error: any,
  statusCode?: number
): { success: false; error: any } {
  const parsed = parseApiError(error);
  
  return {
    success: false,
    error: {
      ...parsed,
      statusCode: statusCode || parsed.statusCode,
    },
  };
}
