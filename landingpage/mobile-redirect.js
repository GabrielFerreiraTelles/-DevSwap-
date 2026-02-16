/**
 * Mobile Device Detection and Redirect
 * Detects if the user is on a mobile device and redirects to mobile version
 */

(function() {
  'use strict';
  
  // Function to detect if device is mobile
  function isMobileDevice() {
    // Check user agent for mobile devices
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    
    // Mobile device patterns
    const mobilePatterns = [
      /android/i,
      /webos/i,
      /iphone/i,
      /ipad/i,
      /ipod/i,
      /blackberry/i,
      /windows phone/i,
      /mobile/i
    ];
    
    // Check if user agent matches mobile patterns
    const isMobileUA = mobilePatterns.some(pattern => pattern.test(userAgent));
    
    // Check screen width (mobile devices typically have smaller screens)
    const isMobileScreen = window.innerWidth <= 768;
    
    // Check for touch support (most mobile devices have touch)
    const hasTouchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Check if device orientation API is available (mobile feature)
    const hasOrientation = 'orientation' in window || 'onorientationchange' in window;
    
    // Consider it mobile if:
    // 1. User agent matches mobile patterns AND (screen is small OR has touch support)
    // OR
    // 2. Screen is very small (definitely mobile)
    const isMobile = (isMobileUA && (isMobileScreen || hasTouchSupport)) || 
                     (window.innerWidth <= 480);
    
    return isMobile;
  }
  
  // Function to get current path and redirect to mobile version
  function redirectToMobile() {
    // Get current path
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    const currentHash = window.location.hash;
    
    // Remove leading/trailing slashes and split path
    const cleanPath = currentPath.replace(/^\/+|\/+$/g, '');
    const pathParts = cleanPath ? cleanPath.split('/') : [];
    
    // Build mobile path
    let mobilePath = '';
    
    if (pathParts.length === 0 || (pathParts.length === 1 && pathParts[0] === 'index.html')) {
      // Root or index.html -> mobile/index.html
      mobilePath = '/mobile/index.html';
    } else if (pathParts.length === 1) {
      // Single file in root (e.g., login.html) -> mobile/login.html
      mobilePath = '/mobile/' + pathParts[0];
    } else {
      // Subdirectory (e.g., legal/contato.html) -> mobile/legal/contato.html
      mobilePath = '/mobile/' + pathParts.join('/');
    }
    
    // Preserve query string and hash
    const fullPath = mobilePath + currentSearch + currentHash;
    
    // Redirect to mobile version
    window.location.href = fullPath;
  }
  
  // Check if we're already in the mobile folder (prevent infinite redirect)
  const isInMobileFolder = window.location.pathname.includes('/mobile/');
  
  // Only redirect if:
  // 1. Device is mobile
  // 2. Not already in mobile folder
  // 3. No localStorage flag to prevent redirect (for testing purposes)
  if (isMobileDevice() && !isInMobileFolder) {
    // Check if user has disabled mobile redirect (for testing)
    const disableRedirect = localStorage.getItem('disableMobileRedirect');
    
    if (!disableRedirect || disableRedirect !== 'true') {
      // Small delay to ensure page doesn't flash
      setTimeout(redirectToMobile, 50);
    }
  }
})();
