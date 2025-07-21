'use client';

import { useEffect, useRef } from 'react';

export function usePerformance(pageName: string) {
  const startTime = useRef<number>(Date.now());

  useEffect(() => {
    const endTime = Date.now();
    const loadTime = endTime - startTime.current;
    
    console.log(`🚀 ${pageName} loaded in ${loadTime}ms`);
    
    // Send to analytics if needed
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'page_load_time', {
        page_name: pageName,
        load_time: loadTime
      });
    }
  }, [pageName]);

  return {
    getLoadTime: () => Date.now() - startTime.current
  };
}

export function useApiPerformance(apiName: string) {
  const startTime = useRef<number>(0);

  const startTimer = () => {
    startTime.current = Date.now();
  };

  const endTimer = () => {
    const endTime = Date.now();
    const responseTime = endTime - startTime.current;
    
    console.log(`⚡ ${apiName} API responded in ${responseTime}ms`);
    
    // Send to analytics if needed
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'api_response_time', {
        api_name: apiName,
        response_time: responseTime
      });
    }
    
    return responseTime;
  };

  return { startTimer, endTimer };
} 