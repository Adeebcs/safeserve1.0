export const validation = {
  
  trim: (value: string): string => value.trim(),
  hasLeadingTrailingWhitespace: (value: string): boolean => {
    return value !== value.trim();
  },
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  },
  isValidPhoneNumber: (phone: string): boolean => {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone);
  },
  isValidPassword: (password: string): boolean => {
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
    return passwordRegex.test(password);
  },
  isValidName: (name: string): boolean => {
    const nameRegex = /^[a-zA-Z\s-]+$/;
    return nameRegex.test(name);
  },
  isValidPincode: (pincode: string): boolean => {
    const pincodeRegex = /^\d{6}$/;
    return pincodeRegex.test(pincode);
  },
  isRequired: (value: string): boolean => {
    return value.trim().length > 0;
  },
  hasMinLength: (value: string, minLength: number): boolean => {
    return value.trim().length >= minLength;
  },
  hasMaxLength: (value: string, maxLength: number): boolean => {
    return value.trim().length <= maxLength;
  },
  doMatch: (value1: string, value2: string): boolean => {
    return value1 === value2;
  },
  isNumber: (value: any): boolean => {
    return !isNaN(Number(value));
  },
  isPositiveNumber: (value: any): boolean => {
    return Number(value) > 0;
  },
};

export type ValidationError = {
  field: string;
  message: string;
};

export const validateForm = (values: Record<string, string>, rules: Record<string, any[]>): ValidationError[] => {
  const errors: ValidationError[] = [];

  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = values[field];

    for (const rule of fieldRules) {
      if (typeof rule === 'function') {
        const isValid = rule(value);
        if (!isValid) {
          errors.push({
            field,
            message: `Invalid ${field}`
          });
        }
      } else if (typeof rule === 'object' && rule.validator) {
        const isValid = rule.validator(value);
        if (!isValid) {
          errors.push({
            field,
            message: rule.message
          });
        }
      }
    }
  }

  return errors;
}; 