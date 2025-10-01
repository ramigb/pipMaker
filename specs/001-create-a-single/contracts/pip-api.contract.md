# Contract: Picture-in-Picture API

**Module**: `src/pip-manager.js`  
**Browser API**: `documentPictureInPicture`  
**Chrome Version**: 116+

## API Methods

### 1. checkPiPSupport()

**Purpose**: Detect if Document PiP API is available

**Signature**:
```javascript
function checkPiPSupport(): boolean
```

**Contract**:
- **Input**: None
- **Output**: `true` if `documentPictureInPicture` exists in window, `false` otherwise
- **Side Effects**: None
- **Errors**: None (always returns boolean)

**Test Scenario**:
```javascript
// Given: Chrome 116+ browser
// When: checkPiPSupport() is called
// Then: Returns true

// Given: Unsupported browser
// When: checkPiPSupport() is called
// Then: Returns false
```

---

### 2. requestPiPWindow(options)

**Purpose**: Open a Document PiP window with specified dimensions

**Signature**:
```javascript
async function requestPiPWindow(options: {
  width: number,
  height: number
}): Promise<Window>
```

**Contract**:
- **Input**: 
  - `options.width`: Window width in pixels (min: 200, max: 1920)
  - `options.height`: Window height in pixels (min: 200, max: 1080)
- **Output**: Promise resolving to PiP Window object
- **Pre-conditions**: 
  - `checkPiPSupport()` must return true
  - User gesture required (e.g., button click)
  - No existing PiP window open
- **Side Effects**: 
  - Opens new floating window
  - Fires 'enter' event on documentPictureInPicture
- **Errors**:
  - `NotAllowedError`: User denied permission or no user gesture
  - `NotSupportedError`: PiP API not available
  - `InvalidStateError`: Another PiP window already open

**Test Scenarios**:
```javascript
// Success Case
// Given: Supported browser, user clicks button
// When: requestPiPWindow({ width: 400, height: 300 })
// Then: Returns Window object with correct dimensions

// Error Case 1: No user gesture
// Given: Supported browser, no user interaction
// When: requestPiPWindow({ width: 400, height: 300 })
// Then: Throws NotAllowedError

// Error Case 2: Already open
// Given: PiP window already exists
// When: requestPiPWindow({ width: 400, height: 300 })
// Then: Throws InvalidStateError
```

---

### 3. closePiPWindow(windowRef)

**Purpose**: Programmatically close an open PiP window

**Signature**:
```javascript
function closePiPWindow(windowRef: Window): void
```

**Contract**:
- **Input**: PiP Window object reference
- **Output**: None (void)
- **Pre-conditions**: 
  - windowRef must be valid PiP Window
  - Window must not already be closed
- **Side Effects**: 
  - Closes the PiP window
  - Fires 'pagehide' event on window
- **Errors**:
  - Silently fails if window already closed (no throw)

**Test Scenarios**:
```javascript
// Success Case
// Given: Open PiP window
// When: closePiPWindow(windowRef)
// Then: Window closes, no error

// Edge Case: Already closed
// Given: Previously closed PiP window
// When: closePiPWindow(windowRef)
// Then: No error, no action
```

---

### 4. populatePiPWindow(windowRef, contentElement)

**Purpose**: Insert HTML content and styles into PiP window

**Signature**:
```javascript
function populatePiPWindow(
  windowRef: Window,
  contentElement: HTMLElement
): void
```

**Contract**:
- **Input**: 
  - `windowRef`: PiP Window object
  - `contentElement`: DOM element containing content to display
- **Output**: None (void)
- **Pre-conditions**: 
  - windowRef must be valid open PiP Window
  - contentElement must be valid HTMLElement
- **Side Effects**: 
  - Clones contentElement into PiP window body
  - Copies all stylesheets from parent to PiP window
  - Copies inline styles
- **Errors**:
  - `TypeError`: Invalid window or element reference

**Implementation Notes**:
```javascript
function populatePiPWindow(windowRef, contentElement) {
  // Copy all stylesheets
  [...document.styleSheets].forEach((styleSheet) => {
    try {
      if (styleSheet.href) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = styleSheet.href;
        windowRef.document.head.appendChild(link);
      } else if (styleSheet.cssRules) {
        const style = document.createElement('style');
        style.textContent = [...styleSheet.cssRules]
          .map(rule => rule.cssText)
          .join('\n');
        windowRef.document.head.appendChild(style);
      }
    } catch (e) {
      console.warn('Could not copy stylesheet:', e);
    }
  });

  // Clone and append content
  const clone = contentElement.cloneNode(true);
  windowRef.document.body.appendChild(clone);
}
```

**Test Scenarios**:
```javascript
// Success Case
// Given: Open PiP window and HTML content
// When: populatePiPWindow(windowRef, contentElement)
// Then: Content appears in PiP with correct styling

// Error Case: Invalid window
// Given: Closed PiP window reference
// When: populatePiPWindow(windowRef, contentElement)
// Then: Throws TypeError
```

---

### 5. onPiPWindowClose(callback)

**Purpose**: Register listener for PiP window close event

**Signature**:
```javascript
function onPiPWindowClose(callback: () => void): void
```

**Contract**:
- **Input**: Callback function to execute on close
- **Output**: None (void)
- **Pre-conditions**: None
- **Side Effects**: Adds event listener to PiP window
- **Errors**: None

**Implementation**:
```javascript
function onPiPWindowClose(callback) {
  if (!pipWindowRef) return;
  
  pipWindowRef.addEventListener('pagehide', () => {
    callback();
    pipWindowRef = null; // Cleanup reference
  });
}
```

**Test Scenarios**:
```javascript
// Success Case
// Given: Open PiP window with registered callback
// When: User closes PiP window
// Then: Callback is invoked once

// Edge Case: Window closed before listener
// Given: Closed PiP window
// When: onPiPWindowClose(callback) called
// Then: Listener not added, no error
```

---

## Event Flow

```
User clicks "Enter PiP" button
  ↓
checkPiPSupport() → true
  ↓
requestPiPWindow({ width, height })
  ↓
[Browser shows PiP window]
  ↓
populatePiPWindow(window, content)
  ↓
onPiPWindowClose(cleanupCallback)
  ↓
[User closes window]
  ↓
Callback invoked, state reset
```

---

## Browser Compatibility Matrix

| Browser | Version | Support | Notes |
|---------|---------|---------|-------|
| Chrome | 116+ | ✅ Full | Primary target |
| Edge | 116+ | ✅ Full | Chromium-based |
| Firefox | Any | ❌ None | Not implemented |
| Safari | Any | ❌ None | Not implemented |

---

**Contract Status**: ✅ Complete - Ready for implementation