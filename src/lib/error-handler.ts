/**
 * Global Error Handler Utility
 * Provides consistent error messages and handling across the application
 */

export interface ErrorResponse {
  code: string;
  message: string;
  details?: unknown;
  statusCode?: number;
}

export interface AppError extends Error {
  code: string;
  statusCode?: number;
  details?: unknown;
}

/**
 * Common error messages for different scenarios
 */
export const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: 'Network connection failed. Please check your internet.',
  TIMEOUT_ERROR: 'Request timeout. Please try again.',
  CONNECTION_REFUSED: 'Connection refused. The server is unavailable.',

  // Authentication errors
  UNAUTHORIZED: 'You are not authorized to access this resource. Please login.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
  EMAIL_ALREADY_EXISTS: 'This email is already registered.',
  ACCOUNT_NOT_FOUND: 'Account not found. Please check your email.',
  PASSWORD_RESET_FAILED: 'Failed to reset password. Please try again.',
  EMAIL_NOT_VERIFIED: 'Please verify your email before proceeding.',

  // Validation errors
  VALIDATION_ERROR: 'Please correct the errors below and try again.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_URL: 'Please enter a valid URL.',
  PASSWORD_TOO_WEAK: 'Password must be at least 8 characters with uppercase, lowercase, and numbers.',
  PASSWORDS_DO_NOT_MATCH: 'Passwords do not match.',
  MIN_LENGTH: (min: number) => `Must be at least ${min} characters.`,
  MAX_LENGTH: (max: number) => `Must not exceed ${max} characters.`,

  // Data errors
  NOT_FOUND: 'The resource you are looking for was not found.',
  DUPLICATE_ENTRY: 'This entry already exists.',
  INVALID_DATA: 'Invalid data provided. Please check and try again.',
  DATA_SAVE_FAILED: 'Failed to save data. Please try again.',
  DATA_DELETE_FAILED: 'Failed to delete data. Please try again.',
  DATA_UPDATE_FAILED: 'Failed to update data. Please try again.',

  // Form submission errors
  FORM_SUBMISSION_FAILED: 'Failed to submit the form. Please try again.',
  LEAD_SUBMISSION_FAILED: 'Failed to submit your inquiry. Please try again.',
  REVIEW_SUBMISSION_FAILED: 'Failed to submit your review. Please try again.',
  CONTACT_SUBMISSION_FAILED: 'Failed to send your message. Please try again.',

  // File upload errors
  FILE_UPLOAD_FAILED: 'Failed to upload file. Please try again.',
  FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a supported file.',

  // Server errors
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  INTERNAL_ERROR: 'An unexpected error occurred. Please try again.',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable. Please try again later.',

  // Generic error
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

/**
 * Create an app error object
 */
export function createError(
  code: string,
  message: string,
  statusCode?: number,
  details?: unknown
): AppError {
  const error = new Error(message) as AppError;
  error.code = code;
  error.statusCode = statusCode;
  error.details = details;
  return error;
}

/**
 * Parse API error response and return user-friendly message
 */
export function parseApiError(
  error: any
): { message: string; code: string; statusCode?: number } {
  // Handle network errors
  if (!navigator.onLine) {
    return {
      message: ERROR_MESSAGES.NETWORK_ERROR,
      code: 'NETWORK_ERROR',
    };
  }

  // Handle fetch/network errors
  if (error instanceof TypeError) {
    if (error.message.includes('Failed to fetch')) {
      return {
        message: ERROR_MESSAGES.NETWORK_ERROR,
        code: 'FETCH_ERROR',
      };
    }
  }

  // Handle error response objects
  if (typeof error === 'object' && error !== null) {
    const errorCode = error.code || error.errorCode || 'UNKNOWN_ERROR';
    const statusCode = error.statusCode || error.status;

    // Handle specific error codes
    const message =
      error.message ||
      (ERROR_MESSAGES as Record<string, string>)[errorCode] ||
      ERROR_MESSAGES.UNKNOWN_ERROR;

    return {
      message,
      code: errorCode,
      statusCode,
    };
  }

  // Handle string errors
  if (typeof error === 'string') {
    return {
      message: error,
      code: 'UNKNOWN_ERROR',
    };
  }

  // Default fallback
  return {
    message: ERROR_MESSAGES.UNKNOWN_ERROR,
    code: 'UNKNOWN_ERROR',
  };
}

/**
 * Handle HTTP status codes and return appropriate error
 */
export function handleHttpError(statusCode: number, data?: any) {
  const error =
    typeof data === 'object' && data
      ? data.message || data.error
      : undefined;

  switch (statusCode) {
    case 400:
      return {
        message: error || ERROR_MESSAGES.VALIDATION_ERROR,
        code: 'BAD_REQUEST',
        statusCode,
      };
    case 401:
      return {
        message: error || ERROR_MESSAGES.UNAUTHORIZED,
        code: 'UNAUTHORIZED',
        statusCode,
      };
    case 403:
      return {
        message: error || ERROR_MESSAGES.FORBIDDEN,
        code: 'FORBIDDEN',
        statusCode,
      };
    case 404:
      return {
        message: error || ERROR_MESSAGES.NOT_FOUND,
        code: 'NOT_FOUND',
        statusCode,
      };
    case 409:
      return {
        message: error || ERROR_MESSAGES.DUPLICATE_ENTRY,
        code: 'CONFLICT',
        statusCode,
      };
    case 422:
      return {
        message: error || ERROR_MESSAGES.VALIDATION_ERROR,
        code: 'UNPROCESSABLE_ENTITY',
        statusCode,
      };
    case 429:
      return {
        message:
          error ||
          'Too many requests. Please wait a moment before trying again.',
        code: 'RATE_LIMITED',
        statusCode,
      };
    case 500:
      return {
        message: error || ERROR_MESSAGES.SERVER_ERROR,
        code: 'INTERNAL_SERVER_ERROR',
        statusCode,
      };
    case 503:
      return {
        message: error || ERROR_MESSAGES.SERVICE_UNAVAILABLE,
        code: 'SERVICE_UNAVAILABLE',
        statusCode,
      };
    default:
      return {
        message: error || ERROR_MESSAGES.UNKNOWN_ERROR,
        code: 'HTTP_ERROR',
        statusCode,
      };
  }
}

/**
 * Format form validation errors
 */
export function formatValidationErrors(errors: Record<string, string[]>) {
  const formatted: Record<string, string> = {};
  for (const [field, messages] of Object.entries(errors)) {
    formatted[field] = messages[0] || ERROR_MESSAGES.REQUIRED_FIELD;
  }
  return formatted;
}

/**
 * Log error for debugging (in development only)
 */
export function logError(error: any, context?: string) {
  if (import.meta.env.DEV) {
    console.error(
      `[Error${context ? ` - ${context}` : ''}]`,
      error
    );
    if (error instanceof Error) {
      console.error('Stack:', error.stack);
    }
  }
}

/**
 * Retry failed request with exponential backoff
 */
export async function retryRequest<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      // Exponential backoff: 1s, 2s, 4s, etc.
      const delay = delayMs * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error('Request failed after all retries');
}
