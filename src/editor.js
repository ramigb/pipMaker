/**
 * Editor Module - Contenteditable HTML editor with auto-save
 * Manages editable HTML content with debounced persistence
 */

/**
 * Editor instance object with content management methods
 * @typedef {Object} EditorInstance
 * @property {function(): string} getContent - Get current HTML content
 * @property {function(string): void} setContent - Set HTML content
 * @property {function(): void} clear - Clear all content
 * @property {function(): void} destroy - Remove listeners and cleanup
 * @property {function(): boolean} isDirty - Check if content modified
 */

/**
 * Initialize contenteditable editor with event handlers
 * @param {string} elementId - DOM element ID to make editable
 * @param {Object} [options] - Configuration options
 * @param {number} [options.debounceMs=500] - Debounce delay for auto-save
 * @param {function(string): void} [options.onSave] - Callback when content is auto-saved
 * @param {function(Error): void} [options.onError] - Callback for editor errors
 * @returns {EditorInstance} Editor instance with methods
 * @throws {Error} If element not found
 * 
 * @example
 * const editor = initEditor('editor', {
 *   debounceMs: 500,
 *   onSave: (content) => console.log('Saved:', content),
 *   onError: (err) => console.error('Error:', err)
 * });
 */
export function initEditor(elementId, options = {}) {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Element with ID '${elementId}' not found`);
  }

  // Configuration with defaults
  const config = {
    debounceMs: options.debounceMs || 500,
    onSave: options.onSave || null,
    onError: options.onError || null,
    maxLength: 100000,
    placeholder: 'Enter HTML content here...'
  };

  // State management
  let dirty = false;
  let debounceTimer = null;
  let mutationObserver = null;

  // Make element editable
  element.contentEditable = 'true';
  element.spellcheck = false;
  element.setAttribute('autocorrect', 'off');
  element.setAttribute('autocapitalize', 'off');
  element.setAttribute('data-placeholder', config.placeholder);

  // Add placeholder CSS class if empty
  if (!element.innerHTML.trim()) {
    element.classList.add('empty');
  }

  /**
   * Handle input events with debounced auto-save
   */
  const handleInput = () => {
    dirty = true;
    
    // Update placeholder state
    if (element.innerHTML.trim()) {
      element.classList.remove('empty');
    } else {
      element.classList.add('empty');
    }

    // Clear existing timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Start new debounce timer
    debounceTimer = setTimeout(() => {
      const content = element.innerHTML;
      
      try {
        if (config.onSave) {
          config.onSave(content);
        }
        dirty = false;
        console.log('Auto-save triggered');
      } catch (error) {
        console.error('Save callback failed:', error);
        if (config.onError) {
          config.onError(error);
        }
      }
    }, config.debounceMs);
  };

  // Attach input event listener
  element.addEventListener('input', handleInput);

  /**
   * Set up MutationObserver for paste/drag-drop detection
   */
  mutationObserver = new MutationObserver((mutations) => {
    if (mutations.length > 0) {
      dirty = true;
      console.log('Content mutation detected');
    }
  });

  mutationObserver.observe(element, {
    childList: true,
    subtree: true,
    characterData: true
  });

  /**
   * Get current HTML content from editor
   * @returns {string} Current innerHTML
   */
  function getContent() {
    return element.innerHTML;
  }

  /**
   * Programmatically set editor content
   * @param {string} html - HTML string to set
   * @throws {Error} If content exceeds max length
   */
  function setContent(html) {
    if (html.length > config.maxLength) {
      const error = new Error(`Content exceeds maximum length of ${config.maxLength} characters`);
      if (config.onError) {
        config.onError(error);
      }
      throw error;
    }

    element.innerHTML = html;
    dirty = false;

    // Update placeholder state
    if (html.trim()) {
      element.classList.remove('empty');
    } else {
      element.classList.add('empty');
    }

    console.log('Content set programmatically');
  }

  /**
   * Clear all content from editor
   */
  function clear() {
    element.innerHTML = '';
    dirty = false;
    element.classList.add('empty');
    console.log('Editor cleared');
  }

  /**
   * Check if content has been modified since last save
   * @returns {boolean} True if modified
   */
  function isDirty() {
    return dirty;
  }

  /**
   * Clean up editor and remove event listeners
   */
  function destroy() {
    // Clear debounce timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Remove event listener
    element.removeEventListener('input', handleInput);

    // Disconnect mutation observer
    if (mutationObserver) {
      mutationObserver.disconnect();
    }

    // Remove contenteditable
    element.contentEditable = 'false';
    element.removeAttribute('data-placeholder');
    element.classList.remove('empty');

    console.log('Editor destroyed');
  }

  // Return editor instance
  return {
    getContent,
    setContent,
    clear,
    destroy,
    isDirty
  };
}

/**
 * Sanitize HTML content for safe display
 * Basic XSS prevention - removes scripts and event handlers
 * 
 * NOTE: For PoC only. Production should use DOMPurify or similar.
 * 
 * @param {string} html - Raw HTML content
 * @returns {string} Sanitized HTML
 * 
 * @example
 * const safe = sanitizeContent('<script>alert("xss")</script><p>Hello</p>');
 * // Returns: '<p>Hello</p>'
 */
export function sanitizeContent(html) {
  // Remove script tags
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handler attributes
  sanitized = sanitized.replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: URLs
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  return sanitized;
}

/**
 * Editor configuration constants
 */
export const EditorConfig = {
  DEFAULT_DEBOUNCE_MS: 500,
  MAX_CONTENT_LENGTH: 100000,
  MIN_CONTENT_LENGTH: 1,
  PLACEHOLDER_TEXT: 'Enter HTML content here...'
};

/**
 * Editor error class
 */
export class EditorError extends Error {
  constructor(message) {
    super(`Editor error: ${message}`);
    this.name = 'EditorError';
  }
}