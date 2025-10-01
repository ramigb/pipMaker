/**
 * PiP Manager Module - Chrome Picture-in-Picture API wrapper
 * Manages Document Picture-in-Picture window creation and lifecycle
 */

/**
 * Check if Document Picture-in-Picture API is available
 * @returns {boolean} True if PiP supported, false otherwise
 * 
 * @example
 * if (checkPiPSupport()) {
 *   console.log('PiP available');
 * } else {
 *   console.log('PiP not supported');
 * }
 */
export function checkPiPSupport() {
  return 'documentPictureInPicture' in window;
}

/**
 * Request a new Picture-in-Picture window
 * @param {Object} options - Window configuration
 * @param {number} [options.width=400] - Window width in pixels (200-1920)
 * @param {number} [options.height=300] - Window height in pixels (200-1080)
 * @returns {Promise<Window>} Promise resolving to PiP Window object
 * @throws {Error} NotAllowedError - User denied or no user gesture
 * @throws {Error} NotSupportedError - PiP API not available
 * @throws {Error} InvalidStateError - Another PiP window already open
 * 
 * @example
 * try {
 *   const pipWindow = await requestPiPWindow({ width: 400, height: 300 });
 *   console.log('PiP window opened:', pipWindow);
 * } catch (error) {
 *   console.error('Failed to open PiP:', error);
 * }
 */
export async function requestPiPWindow(options = {}) {
  // Check API availability
  if (!checkPiPSupport()) {
    throw new Error('Document Picture-in-Picture API not supported. Requires Chrome 116+');
  }

  // Validate and set default dimensions
  const width = Math.min(Math.max(options.width || 400, 200), 1920);
  const height = Math.min(Math.max(options.height || 300, 200), 1080);

  try {
    // Request PiP window from browser
    const pipWindow = await window.documentPictureInPicture.requestWindow({
      width,
      height
    });

    console.log(`PiP window opened: ${width}x${height}`);
    return pipWindow;
  } catch (error) {
    // Re-throw with more context
    if (error.name === 'NotAllowedError') {
      console.error('PiP request denied - requires user gesture');
      throw new Error('Picture-in-Picture request denied. Click must be from user interaction.');
    } else if (error.name === 'InvalidStateError') {
      console.error('PiP window already open');
      throw new Error('A Picture-in-Picture window is already open. Close it first.');
    } else {
      console.error('PiP request failed:', error);
      throw error;
    }
  }
}

/**
 * Populate PiP window with content and styles
 * Copies stylesheets from parent and clones content element
 * 
 * @param {Window} windowRef - PiP Window object
 * @param {HTMLElement} contentElement - DOM element to display
 * @throws {TypeError} Invalid window or element reference
 * 
 * @example
 * const pipWindow = await requestPiPWindow({ width: 400, height: 300 });
 * const content = document.getElementById('content');
 * populatePiPWindow(pipWindow, content);
 */
export function populatePiPWindow(windowRef, contentElement) {
  if (!windowRef || !windowRef.document) {
    throw new TypeError('Invalid window reference');
  }

  if (!(contentElement instanceof HTMLElement)) {
    throw new TypeError('Invalid content element - must be HTMLElement');
  }

  try {
    // Copy all stylesheets from parent to PiP window
    const stylesheets = Array.from(document.styleSheets);
    
    stylesheets.forEach((styleSheet) => {
      try {
        if (styleSheet.href) {
          // External stylesheet - create link element
          const link = windowRef.document.createElement('link');
          link.rel = 'stylesheet';
          link.href = styleSheet.href;
          windowRef.document.head.appendChild(link);
          console.log('Copied external stylesheet:', styleSheet.href);
        } else if (styleSheet.cssRules) {
          // Inline stylesheet - create style element
          const style = windowRef.document.createElement('style');
          const cssText = Array.from(styleSheet.cssRules)
            .map(rule => rule.cssText)
            .join('\n');
          style.textContent = cssText;
          windowRef.document.head.appendChild(style);
          console.log('Copied inline stylesheet');
        }
      } catch (e) {
        // Cross-origin stylesheet access may fail - log warning but continue
        console.warn('Could not copy stylesheet:', e.message);
      }
    });

    // Add basic styling for PiP window body
    const baseStyle = windowRef.document.createElement('style');
    baseStyle.textContent = `
      body {
        margin: 0;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        overflow: auto;
      }
    `;
    windowRef.document.head.appendChild(baseStyle);

    // Clone content element and append to PiP window body
    const clone = contentElement.cloneNode(true);
    windowRef.document.body.appendChild(clone);

    console.log('Content populated in PiP window');
  } catch (error) {
    console.error('Failed to populate PiP window:', error);
    throw new TypeError(`Failed to populate PiP window: ${error.message}`);
  }
}

/**
 * Programmatically close a PiP window
 * @param {Window} windowRef - PiP Window object to close
 * 
 * @example
 * closePiPWindow(pipWindow);
 */
export function closePiPWindow(windowRef) {
  if (!windowRef) {
    console.warn('No window reference to close');
    return;
  }

  try {
    if (!windowRef.closed) {
      windowRef.close();
      console.log('PiP window closed');
    }
  } catch (error) {
    // Silently handle if window already closed
    console.warn('Could not close PiP window:', error.message);
  }
}

/**
 * Register callback for PiP window close event
 * @param {Window} windowRef - PiP Window object
 * @param {function(): void} callback - Function to call when window closes
 * 
 * @example
 * onPiPWindowClose(pipWindow, () => {
 *   console.log('PiP window was closed');
 *   // Cleanup application state
 * });
 */
export function onPiPWindowClose(windowRef, callback) {
  if (!windowRef || windowRef.closed) {
    console.warn('Window already closed or invalid reference');
    return;
  }

  if (typeof callback !== 'function') {
    console.error('Callback must be a function');
    return;
  }

  // Listen for pagehide event (when PiP window is closed)
  windowRef.addEventListener('pagehide', () => {
    console.log('PiP window pagehide event fired');
    try {
      callback();
    } catch (error) {
      console.error('PiP close callback failed:', error);
    }
  }, { once: true }); // Execute only once

  console.log('Close handler registered for PiP window');
}

/**
 * Get browser compatibility information
 * @returns {Object} Compatibility details
 * @property {boolean} isSupported - PiP API available
 * @property {string} browserName - Browser name (Chrome, Edge, etc.)
 * @property {string} minimumVersion - Required browser version
 * @property {string|null} warningMessage - Warning for unsupported browsers
 * 
 * @example
 * const compat = getBrowserCompatibility();
 * if (!compat.isSupported) {
 *   alert(compat.warningMessage);
 * }
 */
export function getBrowserCompatibility() {
  const isSupported = checkPiPSupport();
  const ua = navigator.userAgent;
  
  // Detect browser
  let browserName = 'Unknown';
  if (/Chrome/.test(ua) && !/Edg/.test(ua)) {
    browserName = 'Chrome';
  } else if (/Edg/.test(ua)) {
    browserName = 'Edge';
  } else if (/Firefox/.test(ua)) {
    browserName = 'Firefox';
  } else if (/Safari/.test(ua) && !/Chrome/.test(ua)) {
    browserName = 'Safari';
  }

  const minimumVersion = '116.0.0';
  const warningMessage = !isSupported
    ? `This feature requires Chrome 116+ or Edge 116+ with Picture-in-Picture API support. Current browser: ${browserName}`
    : null;

  return {
    isSupported,
    browserName,
    minimumVersion,
    warningMessage
  };
}

/**
 * PiP Manager configuration constants
 */
export const PiPConfig = {
  MIN_WIDTH: 200,
  MAX_WIDTH: 1920,
  MIN_HEIGHT: 200,
  MAX_HEIGHT: 1080,
  DEFAULT_WIDTH: 400,
  DEFAULT_HEIGHT: 300,
  REQUIRED_CHROME_VERSION: 116
};