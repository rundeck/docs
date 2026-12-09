/**
 * GDPR/CCPA Compliant Analytics Implementation
 * 
 * This module provides manual analytics loading and tracking that only fires
 * after explicit user consent. No tracking occurs before consent is granted.
 */

import { GA_MEASUREMENT_ID, CONSENT_KEY, CONSENT_EXPIRY_MONTHS } from './constants';

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

/**
 * Check if user has given consent for analytics
 */
export function hasConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const consentStr = localStorage.getItem(CONSENT_KEY);
    if (!consentStr) return false;
    
    try {
      // New format with timestamp
      const consentData = JSON.parse(consentStr);
      
      // Check if consent is true and not expired
      if (consentData.consent !== true) return false;
      
      // Check expiration
      if (!consentData.timestamp) return false;
      const monthsSinceConsent = (Date.now() - consentData.timestamp) / (1000 * 60 * 60 * 24 * 30);
      if (monthsSinceConsent > CONSENT_EXPIRY_MONTHS) return false;
      
      return true;
    } catch {
      // Old format (just 'true' or 'false')
      // Treat old format as expired for safety
      return false;
    }
  } catch {
    return false;
  }
}

/**
 * Manually inject analytics script into the page
 * Only called AFTER user consent is granted
 */
export function loadGA4(): void {
  if (typeof window === 'undefined') return;
  
  // Check if already loaded
  if (window.gtag) return;

  // Initialize dataLayer and gtag stub
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: any[]) {
    window.dataLayer!.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });

  // Inject the analytics script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/**
 * Track a page view
 * @param path - The page path to track
 * @param title - The page title
 */
export function trackPageView(path: string, title?: string): void {
  if (!hasConsent() || !window.gtag) return;

  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}

/**
 * Track a custom event
 * @param eventName - Name of the event
 * @param parameters - Additional event parameters
 */
export function trackEvent(eventName: string, parameters?: Record<string, any>): void {
  if (!hasConsent() || !window.gtag) return;

  window.gtag('event', eventName, parameters);
}

/**
 * Track outbound link clicks
 * @param url - The external URL being clicked
 * @param linkText - The text of the link
 */
export function trackOutboundLink(url: string, linkText?: string): void {
  if (!hasConsent() || !window.gtag) return;

  window.gtag('event', 'click', {
    event_category: 'outbound',
    event_label: url,
    link_text: linkText,
    value: 1,
  });
}

/**
 * Track file downloads
 * @param url - The file URL
 * @param fileName - The name of the file
 */
export function trackDownload(url: string, fileName?: string): void {
  if (!hasConsent() || !window.gtag) return;

  window.gtag('event', 'file_download', {
    file_name: fileName || url.split('/').pop(),
    file_url: url,
    link_text: fileName,
  });
}

// Guards to prevent duplicate initialization
let autoTrackingInitialized = false;

/**
 * Set up automatic tracking for outbound links and downloads
 * Call this once when the app initializes
 */
export function setupAutoTracking(): void {
  if (typeof window === 'undefined' || autoTrackingInitialized) return;
  autoTrackingInitialized = true;

  // Track outbound links
  document.addEventListener('click', (e) => {
    if (!hasConsent()) return;

    const target = (e.target as HTMLElement).closest('a');
    if (!target) return;

    const href = target.getAttribute('href');
    if (!href) return;

    // Check if it's an outbound link
    if (href.startsWith('http') && !href.includes(window.location.hostname)) {
      const sanitizedText = (target.textContent || '').substring(0, 200).trim().replace(/[\n\r\t]/g, ' ');
      trackOutboundLink(href, sanitizedText || undefined);
    }

    // Check if it's a file download
    const downloadExtensions = ['.pdf', '.zip', '.tar', '.gz', '.dmg', '.exe', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'];
    if (downloadExtensions.some(ext => href.toLowerCase().endsWith(ext))) {
      const sanitizedText = (target.textContent || '').substring(0, 200).trim().replace(/[\n\r\t]/g, ' ');
      trackDownload(href, sanitizedText || href.split('/').pop());
    }
  });
}
