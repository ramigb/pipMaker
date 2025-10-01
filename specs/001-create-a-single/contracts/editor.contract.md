# Contract: HTML Content Editor

**Module**: `src/editor.js`  
**Browser API**: contenteditable, MutationObserver  
**Purpose**: Manage editable HTML content with auto-save

## API Methods

### 1. initEditor(elementId, options)

**Purpose**: Initialize contenteditable editor with event handlers

**Signature**:
```javascript
function initEditor(elementId: string, options: {
  debounceMs?: number,
  onSave?: (content: string) => void,
  onError?: (error: Error) => void
}): EditorInstance
```

**Contract**:
- **Input**: 
  - `elementId`: DOM element ID to make editable
  - `options.debounceMs`: Debounce delay for auto-save (default: 500ms)
  - `options.onSave`: Callback when content is auto-saved
  - `options.onError`: Callback for editor errors
- **Output**: EditorInstance object with methods
- **Pre-conditions**: Element with ID must exist in DOM
- **Side Effects**: 
  - Sets contenteditable="true" on element
  - Attaches input event listener
  - Initializes MutationObserver
- **Errors**:
  - `NotFoundError`: Element not found

**Return Type**:
```javascript
type EditorInstance = {
  getContent: () => string,
  setContent: (html: string) => void,
  clear: () => void,
  destroy: () => void,
  isDirty: () => boolean
}
```

**Test Scenarios**:
```javascript
// Success
// Given: <div id="editor"></div> exists
// When: initEditor('editor', { debounceMs: 500 })
// Then: Returns EditorInstance, element is editable

// Error: Not found
// Given: Element with ID 'missing' doesn't exist
// When: initEditor('missing')
// Then: Throws NotFoundError
```

---

### 2. EditorInstance.getContent()

**Purpose**: Get current HTML content from editor

**Signature**:
```javascript
getContent(): string
```

**Contract**:
- **Input**: None
- **Output**: Current innerHTML of editor element
- **Pre-conditions**: Editor initialized
- **Side Effects**: None (read-only)
- **Errors**: None

**Test Scenarios**:
```javascript
// Has content
// Given: Editor contains "<p>Hello</p>"
// When: getContent()
// Then: Returns "<p>Hello</p>"

// Empty
// Given: Editor is empty
// When: getContent()
// Then: Returns ""
```

---

### 3. EditorInstance.setContent(html)

**Purpose**: Programmatically set editor content

**Signature**:
```javascript
setContent(html: string): void
```

**Contract**:
- **Input**: HTML string to set
- **Output**: None (void)
- **Pre-conditions**: Editor initialized
- **Side Effects**: 
  - Updates innerHTML of editor
  - Marks editor as not dirty
  - Does NOT trigger auto-save
- **Errors**:
  - `ValidationError`: HTML exceeds max length (100k chars)

**Implementation**:
```javascript
setContent(html) {
  if (html.length > 100000) {
    throw new ValidationError('content', 'exceeds max length');
  }
  this.element.innerHTML = html;
  this.dirty = false;
}
```

**Test Scenarios**:
```javascript
// Success
// Given: Editor initialized
// When: setContent("<p>New content</p>")
// Then: Editor displays new content, not marked dirty

// Error: Too long
// Given: Editor initialized
// When: setContent("x".repeat(100001))
// Then: Throws ValidationError
```

---

### 4. EditorInstance.clear()

**Purpose**: Clear all content from editor

**Signature**:
```javascript
clear(): void
```

**Contract**:
- **Input**: None
- **Output**: None (void)
- **Pre-conditions**: Editor initialized
- **Side Effects**: 
  - Sets innerHTML to ""
  - Marks editor as not dirty
- **Errors**: None

**Test Scenarios**:
```javascript
// Given: Editor has content
// When: clear()
// Then: Editor is empty, not marked dirty
```

---

### 5. EditorInstance.destroy()

**Purpose**: Clean up editor and remove event listeners

**Signature**:
```javascript
destroy(): void
```

**Contract**:
- **Input**: None
- **Output**: None (void)
- **Pre-conditions**: Editor initialized
- **Side Effects**: 
  - Removes contenteditable attribute
  - Removes event listeners
  - Disconnects MutationObserver
- **Errors**: None

**Test Scenarios**:
```javascript
// Given: Editor initialized with listeners
// When: destroy()
// Then: Element no longer editable, listeners removed
```

---

### 6. EditorInstance.isDirty()

**Purpose**: Check if content has been modified since last save

**Signature**:
```javascript
isDirty(): boolean
```

**Contract**:
- **Input**: None
- **Output**: true if content modified, false otherwise
- **Pre-conditions**: Editor initialized
- **Side Effects**: None (read-only)
- **Errors**: None

**Test Scenarios**:
```javascript
// Not dirty
// Given: Editor just saved
// When: isDirty()
// Then: Returns false

// Dirty
// Given: User typed in editor
// When: isDirty()
// Then: Returns true
```

---

## Internal Behavior

### Auto-Save Mechanism

**Flow**:
```
User types in editor
  ↓
'input' event fired
  ↓
Debounce timer started (500ms)
  ↓
[If no input for 500ms]
  ↓
getContent() called
  ↓
onSave(content) callback invoked
  ↓
Mark as not dirty
```

**Implementation**:
```javascript
let debounceTimer = null;
let dirty = false;

element.addEventListener('input', () => {
  dirty = true;
  
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    const content = element.innerHTML;
    try {
      options.onSave?.(content);
      dirty = false;
    } catch (error) {
      options.onError?.(error);
    }
  }, options.debounceMs || 500);
});
```

---

### Content Sanitization

**Purpose**: Basic XSS prevention for content display

**Implementation**:
```javascript
function sanitizeForDisplay(html) {
  // Remove script tags
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handlers
  html = html.replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: URLs
  html = html.replace(/javascript:/gi, '');
  
  return html;
}
```

**Note**: For PoC, basic sanitization only. Production would use DOMPurify or similar.

---

### Mutation Observation

**Purpose**: Detect content changes beyond simple input events

**Implementation**:
```javascript
const observer = new MutationObserver((mutations) => {
  if (mutations.length > 0) {
    dirty = true;
  }
});

observer.observe(element, {
  childList: true,
  subtree: true,
  characterData: true
});
```

**Use Case**: Detect paste operations, drag-drop, programmatic DOM changes

---

## Editor Configuration

```javascript
const DEFAULT_CONFIG = {
  debounceMs: 500,
  maxLength: 100000,
  placeholder: 'Enter HTML content here...',
  spellcheck: false,
  autocorrect: 'off',
  autocapitalize: 'off'
};
```

---

## Keyboard Shortcuts

**Future Enhancement** (deferred for PoC):
- `Ctrl+S`: Manual save
- `Ctrl+Z`: Undo
- `Ctrl+Shift+Z`: Redo
- `Tab`: Insert 2 spaces (no actual tab character)

**PoC Status**: Browser default behavior only

---

## CSS Requirements

```css
/* Basic editor styling */
.editor {
  min-height: 200px;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.5;
  overflow-y: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.editor:focus {
  outline: 2px solid #4a90e2;
  border-color: #4a90e2;
}

.editor:empty:before {
  content: attr(data-placeholder);
  color: #999;
  font-style: italic;
}
```

---

## Error Handling

```javascript
class EditorError extends Error {
  constructor(message) {
    super(`Editor error: ${message}`);
    this.name = 'EditorError';
  }
}

// Error scenarios handled:
// 1. Element not found during init
// 2. Content exceeds max length
// 3. Save operation failure (via onError callback)
// 4. Browser compatibility issues (no contenteditable support)
```

---

**Contract Status**: ✅ Complete - Ready for implementation