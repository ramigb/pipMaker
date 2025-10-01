/**
 * Main Application Entry Point
 * Orchestrates database, editor, and PiP modules
 */

import { initDatabase, saveContent, setActiveContent } from './db.js';
import { initEditor } from './editor.js';
import {
  checkPiPSupport,
  getBrowserCompatibility,
  requestPiPWindow,
  populatePiPWindow,
  onPiPWindowClose
} from './pip-manager.js';
import './styles/main.css';
import './styles/editor.css';

// Application state
let editorInstance = null;
let currentContentId = null;
let pipWindow = null;

/**
 * Initialize the application
 */
async function initApp() {
  try {
    console.log('🚀 Initializing PipMaker application...');

    // Initialize database
    await initDatabase();
    console.log('✅ Database initialized');

    // Check browser compatibility
    checkBrowserCompatibility();

    // Initialize editor with auto-save
    initializeEditor();

    // Wire up UI interactions
    setupEventListeners();

    console.log('✅ Application initialized successfully');
  } catch (error) {
    console.error('❌ Application initialization failed:', error);
    showError('Failed to initialize application. Please refresh the page.');
  }
}

/**
 * Check browser compatibility and show warning if needed
 */
function checkBrowserCompatibility() {
  const compat = getBrowserCompatibility();
  const warningBanner = document.getElementById('compatibility-warning');
  const warningMessage = document.getElementById('warning-message');
  const pipButton = document.getElementById('pip-button');

  if (!compat.isSupported) {
    // Show warning banner
    if (warningBanner) {
      warningBanner.style.display = 'flex';
    }
    if (warningMessage) {
      warningMessage.textContent = compat.warningMessage;
    }

    // Disable PiP button
    if (pipButton) {
      pipButton.disabled = true;
      pipButton.title = 'Picture-in-Picture not supported in this browser';
    }

    console.warn('⚠️ Browser not supported:', compat.warningMessage);
  } else {
    // Enable PiP button
    if (pipButton) {
      pipButton.disabled = false;
      pipButton.title = 'Open content in Picture-in-Picture window';
    }

    console.log('✅ Browser supported:', compat.browserName);
  }
}

/**
 * Initialize editor with auto-save functionality
 */
function initializeEditor() {
  editorInstance = initEditor('editor', {
    debounceMs: 500,
    onSave: handleEditorSave,
    onError: (error) => {
      console.error('Editor error:', error);
      showError('Editor error: ' + error.message);
    }
  });

  console.log('✅ Editor initialized');

  // Set initial content if needed
  const initialContent = '<h1>Welcome to PipMaker! 👋</h1><p>Edit this HTML content, then click "Enter Picture-in-Picture" to display it in a floating window.</p><p>Try adding more HTML elements like <strong>bold text</strong>, <em>italics</em>, or even <a href="#">links</a>!</p>';
  if (!editorInstance.getContent().trim()) {
    editorInstance.setContent(initialContent);
  }
}

/**
 * Handle editor auto-save
 * @param {string} content - HTML content from editor
 */
async function handleEditorSave(content) {
  try {
    const title = `Content ${new Date().toLocaleTimeString()}`;
    
    // Save to database
    currentContentId = await saveContent({
      id: currentContentId,
      title: title,
      content: content
    });

    updateStatus(`Auto-saved (ID: ${currentContentId})`);
    console.log('💾 Content auto-saved:', currentContentId);
  } catch (error) {
    console.error('Save failed:', error);
    updateStatus('Save failed', 'error');
  }
}

/**
 * Setup event listeners for UI interactions
 */
function setupEventListeners() {
  const pipButton = document.getElementById('pip-button');
  const clearButton = document.getElementById('clear-button');

  if (pipButton) {
    pipButton.addEventListener('click', handleEnterPiP);
  }

  if (clearButton) {
    clearButton.addEventListener('click', handleClearEditor);
  }

  console.log('✅ Event listeners attached');
}

/**
 * Handle "Enter Picture-in-Picture" button click
 */
async function handleEnterPiP() {
  try {
    updateStatus('Opening PiP window...', 'loading');

    // Check if PiP is supported
    if (!checkPiPSupport()) {
      throw new Error('Picture-in-Picture not supported in this browser');
    }

    // Get current editor content
    const content = editorInstance.getContent();
    
    if (!content.trim()) {
      updateStatus('Please add some content first', 'error');
      return;
    }

    // Save content if needed
    if (editorInstance.isDirty()) {
      await handleEditorSave(content);
    }

    // Request PiP window
    pipWindow = await requestPiPWindow({
      width: 400,
      height: 300
    });

    // Create content element for PiP
    const pipContent = document.getElementById('pip-content');
    if (!pipContent) {
      throw new Error('PiP content container not found');
    }

    // Set content
    pipContent.innerHTML = content;
    pipContent.style.display = 'block';

    // Populate PiP window
    populatePiPWindow(pipWindow, pipContent);

    // Hide content container again
    pipContent.style.display = 'none';

    // Set active content in database
    if (currentContentId) {
      await setActiveContent(currentContentId);
    }

    // Register close handler
    onPiPWindowClose(pipWindow, handlePiPClose);

    updateStatus('PiP active', 'success');
    console.log('✅ PiP window opened successfully');
  } catch (error) {
    console.error('❌ Failed to enter PiP:', error);
    updateStatus('Failed to enter PiP', 'error');
    showError(error.message);
  }
}

/**
 * Handle PiP window close event
 */
async function handlePiPClose() {
  try {
    console.log('🔄 PiP window closed');
    
    // Clear active content in database
    await setActiveContent(null);
    
    // Reset window reference
    pipWindow = null;
    
    updateStatus('Ready');
    console.log('✅ PiP cleanup complete');
  } catch (error) {
    console.error('❌ PiP cleanup failed:', error);
  }
}

/**
 * Handle clear button click
 */
function handleClearEditor() {
  if (confirm('Are you sure you want to clear all content?')) {
    editorInstance.clear();
    currentContentId = null;
    updateStatus('Content cleared');
    console.log('🗑️ Editor cleared');
  }
}

/**
 * Update status indicator
 * @param {string} message - Status message
 * @param {string} [type='normal'] - Status type (normal, success, error, loading)
 */
function updateStatus(message, type = 'normal') {
  const statusElement = document.getElementById('pip-status');
  if (!statusElement) return;

  statusElement.textContent = message;
  
  // Remove all type classes
  statusElement.classList.remove('status-normal', 'status-success', 'status-error', 'status-loading');
  
  // Add appropriate class
  statusElement.classList.add(`status-${type}`);

  // Auto-clear success/error messages after 3 seconds
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      if (statusElement.textContent === message) {
        updateStatus('Ready');
      }
    }, 3000);
  }
}

/**
 * Show error message to user
 * @param {string} message - Error message
 */
function showError(message) {
  // For PoC, use simple alert
  // Production would use better UI notification
  alert('Error: ' + message);
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// Log when app is loaded
console.log('📦 PipMaker main.js loaded');