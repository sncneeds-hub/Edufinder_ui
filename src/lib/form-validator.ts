/**
 * Form Validation Utility
 * Provides common validation rules and error handling
 */

import { ERROR_MESSAGES } from './error-handler';

export interface ValidationRule {
  validate: (value: any) => boolean;
  message: string;
}

export interface ValidationRules {
  [fieldName: string]: ValidationRule[];
}

export interface ValidationErrors {
  [fieldName: string]: string;
}

/**
 * Common validation rules
 */
export const validators = {
  required: (value: any): boolean => {
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return value != null;
  },

  email: (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  },

  phone: (value: string): boolean => {
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(value.replace(/\s/g, ''));
  },

  minLength: (min: number) => (value: string): boolean => {
    return value.trim().length >= min;
  },

  maxLength: (max: number) => (value: string): boolean => {
    return value.length <= max;
  },

  minValue: (min: number) => (value: number): boolean => {
    return Number(value) >= min;
  },

  maxValue: (max: number) => (value: number): boolean => {
    return Number(value) <= max;
  },

  url: (value: string): boolean => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },

  passwordStrength: (value: string): boolean => {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regex.test(value);
  },

  match: (fieldValue: string) => (value: string): boolean => {
    return value === fieldValue;
  },

  numeric: (value: string): boolean => {
    return /^\d+$/.test(value.trim());
  },

  alphanumeric: (value: string): boolean => {
    return /^[a-zA-Z0-9]+$/.test(value.trim());
  },
};

/**
 * Validate form data against rules
 */
export function validateForm(
  formData: Record<string, any>,
  rules: ValidationRules
): ValidationErrors {
  const errors: ValidationErrors = {};

  for (const [fieldName, fieldRules] of Object.entries(rules)) {
    const value = formData[fieldName];

    for (const rule of fieldRules) {
      if (!rule.validate(value)) {
        errors[fieldName] = rule.message;
        break; // Show first error only
      }
    }
  }

  return errors;
}

/**
 * Build validation rules for common forms
 */
export const validationRuleSets = {
  email: (fieldName = 'email'): ValidationRules => ({
    [fieldName]: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.email(v),
        message: ERROR_MESSAGES.INVALID_EMAIL,
      },
    ],
  }),

  password: (fieldName = 'password'): ValidationRules => ({
    [fieldName]: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.passwordStrength(v),
        message: ERROR_MESSAGES.PASSWORD_TOO_WEAK,
      },
    ],
  }),

  phone: (fieldName = 'phone'): ValidationRules => ({
    [fieldName]: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.phone(v),
        message: ERROR_MESSAGES.INVALID_PHONE,
      },
    ],
  }),

  name: (fieldName = 'name'): ValidationRules => ({
    [fieldName]: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.minLength(2)(v),
        message: 'Name must be at least 2 characters.',
      },
      {
        validate: (v) => validators.maxLength(100)(v),
        message: 'Name must not exceed 100 characters.',
      },
    ],
  }),

  url: (fieldName = 'url'): ValidationRules => ({
    [fieldName]: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.url(v),
        message: ERROR_MESSAGES.INVALID_URL,
      },
    ],
  }),

  loginForm: (): ValidationRules => ({
    email: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.email(v),
        message: ERROR_MESSAGES.INVALID_EMAIL,
      },
    ],
    password: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.minLength(6)(v),
        message: 'Password must be at least 6 characters.',
      },
    ],
  }),

  reviewForm: (): ValidationRules => ({
    rating: [
      {
        validate: (v) => v > 0,
        message: 'Please provide a rating.',
      },
    ],
    comment: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.minLength(10)(v),
        message: 'Comment must be at least 10 characters.',
      },
      {
        validate: (v) => validators.maxLength(1000)(v),
        message: 'Comment must not exceed 1000 characters.',
      },
    ],
  }),

  leadForm: (): ValidationRules => ({
    name: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.minLength(2)(v),
        message: 'Name must be at least 2 characters.',
      },
    ],
    email: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.email(v),
        message: ERROR_MESSAGES.INVALID_EMAIL,
      },
    ],
    phone: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.phone(v),
        message: ERROR_MESSAGES.INVALID_PHONE,
      },
    ],
    course: [
      {
        validate: (v) => validators.required(v),
        message: 'Please select a course.',
      },
    ],
  }),

  contactForm: (): ValidationRules => ({
    firstName: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
    ],
    lastName: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
    ],
    email: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.email(v),
        message: ERROR_MESSAGES.INVALID_EMAIL,
      },
    ],
    subject: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
    ],
    message: [
      {
        validate: (v) => validators.required(v),
        message: ERROR_MESSAGES.REQUIRED_FIELD,
      },
      {
        validate: (v) => validators.minLength(10)(v),
        message: 'Message must be at least 10 characters.',
      },
    ],
  }),
};

/**
 * Get error message for a specific field
 */
export function getFieldError(
  errors: ValidationErrors,
  fieldName: string
): string | undefined {
  return errors[fieldName];
}

/**
 * Check if form has any errors
 */
export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * Clear specific field error
 */
export function clearFieldError(
  errors: ValidationErrors,
  fieldName: string
): ValidationErrors {
  const newErrors = { ...errors };
  delete newErrors[fieldName];
  return newErrors;
}
