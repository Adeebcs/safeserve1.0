import { toast, ToastOptions } from 'react-toastify';

export interface ToastConfig {
  message: string;
  title?: string;
  duration?: number;
  position?: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left';
  autoClose?: boolean;
}

// Default toast options
const defaultOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 5000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
};

// Helper function to get options from config
const getOptions = (config: ToastConfig | string): ToastOptions => {
  if (typeof config === 'string') {
    return {};
  }

  return {
    position: config.position || 'top-right',
    autoClose: config.autoClose !== undefined ? (config.autoClose ? 5000 : false) : 5000,
    ...(config.duration && { autoClose: config.duration }),
  };
};

/**
 * Core toast functions
 */
export const ToastService = {
  // Success notifications
  success: (config: ToastConfig | string) => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    return toast.success(message, {
      ...defaultOptions,
      ...options,
      toastId: `success-${Date.now()}`,
    });
  },

  // Error notifications
  error: (config: ToastConfig | string) => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    return toast.error(message, {
      ...defaultOptions,
      ...options,
      autoClose: 7000, // Longer duration for errors
      toastId: `error-${Date.now()}`,
    });
  },

  // Warning notifications
  warning: (config: ToastConfig | string) => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    return toast.warning(message, {
      ...defaultOptions,
      ...options,
      toastId: `warning-${Date.now()}`,
    });
  },

  // Info notifications
  info: (config: ToastConfig | string) => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    return toast.info(message, {
      ...defaultOptions,
      ...options,
      toastId: `info-${Date.now()}`,
    });
  },

  // Loading notifications
  loading: (config: ToastConfig | string) => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    return toast.loading(message, {
      ...defaultOptions,
      ...options,
      autoClose: false,
      closeButton: false,
      toastId: `loading-${Date.now()}`,
    });
  },

  // Update existing toast
  update: (toastId: string, config: ToastConfig | string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const message = typeof config === 'string' ? config : config.message;
    const options = getOptions(config);
    
    toast.update(toastId, {
      render: message,
      type,
      ...defaultOptions,
      ...options,
      autoClose: type === 'error' ? 7000 : 5000,
    });
  },

  // Dismiss specific toast
  dismiss: (toastId: string) => {
    toast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    toast.dismiss();
  },

  // Check if toast is active
  isActive: (toastId: string) => {
    return toast.isActive(toastId);
  },
};

/**
 * Utility function to replace alert() calls with toast notifications
 */
export const showAlert = {
  // Success alerts
  success: (message: string) => {
    ToastService.success(message);
  },

  // Error alerts
  error: (message: string) => {
    ToastService.error(message);
  },

  // Warning alerts
  warning: (message: string) => {
    ToastService.warning(message);
  },

  // Info alerts
  info: (message: string) => {
    ToastService.info(message);
  },
};

/**
 * Replace common alert patterns with appropriate toast notifications
 */
export const replaceAlert = {
  // Payment related
  paymentSuccess: () => ToastService.success('Payment completed successfully!'),
  paymentError: (error?: string) => ToastService.error(error || 'Payment failed. Please try again.'),
  
  // Order related
  orderSuccess: () => ToastService.success('Order placed successfully!'),
  orderError: (error?: string) => ToastService.error(error || 'Failed to place order. Please try again.'),
  
  // Profile related
  profileUpdated: () => ToastService.success('Profile updated successfully!'),
  profileError: (error?: string) => ToastService.error(error || 'Failed to update profile. Please try again.'),
  
  // File upload related
  fileUploadSuccess: () => ToastService.success('File uploaded successfully!'),
  fileUploadError: (error?: string) => ToastService.error(error || 'Failed to upload file. Please try again.'),
  
  // Authentication related
  loginSuccess: () => ToastService.success('Login successful!'),
  loginError: (error?: string) => ToastService.error(error || 'Login failed. Please check your credentials.'),
  logoutSuccess: () => ToastService.info('Logged out successfully!'),
  
  // Network and server related
  networkError: () => ToastService.error('Network error. Please check your connection and try again.'),
  serverError: () => ToastService.error('Server error. Please try again later.'),
  
  // Validation related
  validationError: (field?: string) => {
    const message = field ? `Please check ${field} and try again.` : 'Please check your input and try again.';
    return ToastService.warning(message);
  },
  
  // Session related
  sessionExpired: () => ToastService.warning('Your session has expired. Please login again.'),
  permissionDenied: () => ToastService.error('You do not have permission to perform this action.'),
  
  // Wallet related
  walletRecharged: (amount?: string) => {
    const message = amount ? `Wallet recharged with ${amount} successfully!` : 'Wallet recharged successfully!';
    return ToastService.success(message);
  },
  
  // Subscription related
  subscriptionActivated: () => ToastService.success('Subscription activated successfully!'),
  subscriptionError: (error?: string) => ToastService.error(error || 'Failed to activate subscription. Please try again.'),
  
  // Helper related
  helperAssigned: () => ToastService.success('Helper assigned successfully!'),
  helperError: (error?: string) => ToastService.error(error || 'Failed to assign helper. Please try again.'),
  
  // Chat related
  chatStarted: () => ToastService.success('Chat started successfully!'),
  chatError: (error?: string) => ToastService.error(error || 'Failed to start chat. Please try again.'),
  
  // Refund related
  refundProcessed: () => ToastService.success('Refund processed successfully!'),
  refundError: (error?: string) => ToastService.error(error || 'Failed to process refund. Please try again.'),
};

/**
 * Common validation messages
 */
export const validationMessages = {
  selectHelper: 'Please select a helper',
  selectDate: 'Please select a date',
  selectTimeSlot: 'Please select a time slot',
  enterValidAmount: 'Please enter a valid amount',
  checkInput: 'Please check your input and try again',
  tryAgain: 'Please try again',
  checkCredentials: 'Please check your credentials',
  checkConnection: 'Please check your connection and try again',
  tryLater: 'Please try again later',
  loginAgain: 'Please login again',
  noPermission: 'You do not have permission to perform this action',
};

/**
 * Helper function to show error with fallback
 */
export const showError = (error: unknown, fallbackMessage?: string) => {
  const message = error instanceof Error ? error.message : fallbackMessage || 'An error occurred';
  ToastService.error(message);
};

/**
 * Helper function to show success with optional custom message
 */
export const showSuccess = (message?: string) => {
  ToastService.success(message || 'Operation completed successfully');
};

/**
 * Helper function to show warning with optional custom message
 */
export const showWarning = (message?: string) => {
  ToastService.warning(message || 'Please check your input');
};

/**
 * Helper function to show info with optional custom message
 */
export const showInfo = (message?: string) => {
  ToastService.info(message || 'Information');
};

// Export ToastService as default for backward compatibility
export default ToastService; 