import { useCallback } from 'react';
import ToastService, { ToastConfig } from '@/lib/utils/toastUtils';

export const useToast = () => {
  const success = useCallback((config: ToastConfig | string) => {
    ToastService.success(config);
  }, []);

  const error = useCallback((config: ToastConfig | string) => {
    ToastService.error(config);
  }, []);

  const warning = useCallback((config: ToastConfig | string) => {
    ToastService.warning(config);
  }, []);

  const info = useCallback((config: ToastConfig | string) => {
    ToastService.info(config);
  }, []);

  const loading = useCallback((config: ToastConfig | string) => {
    return ToastService.loading(config);
  }, []);

  const update = useCallback((toastId: string, config: ToastConfig | string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    ToastService.update(toastId, config, type);
  }, []);

  const dismiss = useCallback((toastId: string) => {
    ToastService.dismiss(toastId);
  }, []);

  const dismissAll = useCallback(() => {
    ToastService.dismissAll();
  }, []);

  // Convenience methods
  const paymentSuccess = useCallback(() => {
    ToastService.paymentSuccess();
  }, []);

  const paymentError = useCallback((error?: string) => {
    ToastService.paymentError(error);
  }, []);

  const orderSuccess = useCallback(() => {
    ToastService.orderSuccess();
  }, []);

  const orderError = useCallback((error?: string) => {
    ToastService.orderError(error);
  }, []);

  const profileUpdated = useCallback(() => {
    ToastService.profileUpdated();
  }, []);

  const profileError = useCallback((error?: string) => {
    ToastService.profileError(error);
  }, []);

  const fileUploadSuccess = useCallback(() => {
    ToastService.fileUploadSuccess();
  }, []);

  const fileUploadError = useCallback((error?: string) => {
    ToastService.fileUploadError(error);
  }, []);

  const loginSuccess = useCallback(() => {
    ToastService.loginSuccess();
  }, []);

  const loginError = useCallback((error?: string) => {
    ToastService.loginError(error);
  }, []);

  const logoutSuccess = useCallback(() => {
    ToastService.logoutSuccess();
  }, []);

  const networkError = useCallback(() => {
    ToastService.networkError();
  }, []);

  const validationError = useCallback((field?: string) => {
    ToastService.validationError(field);
  }, []);

  const sessionExpired = useCallback(() => {
    ToastService.sessionExpired();
  }, []);

  const permissionDenied = useCallback(() => {
    ToastService.permissionDenied();
  }, []);

  const serverError = useCallback(() => {
    ToastService.serverError();
  }, []);

  const walletRecharged = useCallback((amount?: string) => {
    ToastService.walletRecharged(amount);
  }, []);

  const subscriptionActivated = useCallback(() => {
    ToastService.subscriptionActivated();
  }, []);

  const subscriptionError = useCallback((error?: string) => {
    ToastService.subscriptionError(error);
  }, []);

  const helperAssigned = useCallback(() => {
    ToastService.helperAssigned();
  }, []);

  const helperError = useCallback((error?: string) => {
    ToastService.helperError(error);
  }, []);

  const chatStarted = useCallback(() => {
    ToastService.chatStarted();
  }, []);

  const chatError = useCallback((error?: string) => {
    ToastService.chatError(error);
  }, []);

  const refundProcessed = useCallback(() => {
    ToastService.refundProcessed();
  }, []);

  const refundError = useCallback((error?: string) => {
    ToastService.refundError(error);
  }, []);

  return {
    // Basic methods
    success,
    error,
    warning,
    info,
    loading,
    update,
    dismiss,
    dismissAll,
    
    // Convenience methods
    paymentSuccess,
    paymentError,
    orderSuccess,
    orderError,
    profileUpdated,
    profileError,
    fileUploadSuccess,
    fileUploadError,
    loginSuccess,
    loginError,
    logoutSuccess,
    networkError,
    validationError,
    sessionExpired,
    permissionDenied,
    serverError,
    walletRecharged,
    subscriptionActivated,
    subscriptionError,
    helperAssigned,
    helperError,
    chatStarted,
    chatError,
    refundProcessed,
    refundError,
  };
};

export default useToast; 