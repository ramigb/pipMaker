# Research: Picture-in-Picture Web App

**Feature**: 001-create-a-single  
**Date**: 2025-10-01  
**Purpose**: Technical research and decision documentation for implementing Chrome PiP API with editable HTML content

## Research Areas

### 1. Chrome Picture-in-Picture API

**Decision**: Use Chrome's Document Picture-in-Picture API (not Video PiP)

**Rationale**:
- Standard Video PiP API only works with `<video>` elements
- Document Picture-in-Picture API (available Chrome 116+) allows arbitrary HTML content
- Provides `documentPictureInPicture.requestWindow()` method returning a Window object
- Content can be dynamically updated while in PiP mode
- Native browser controls for closing/resizing window

**Implementation Approach**:
```javascript
// Basic usage pattern
const pipWindow = await documentPictureInPicture.requestWindow({
  width: 400,
  height: 300
});

// Copy styles to PiP window
[...document.styleSheets].forEach((styleSheet) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = styleSheet.href;
  pipWindow.document.head.appendChild(link);
});

// Append content
pipWindow.document.body.appendChild(contentElement.cloneNode(true));
```

**Browser Compatibility**:
- Chrome 116+ (released August 2023)
- Feature detection: `'documentPictureInPicture' in window`
- Fallback: Display message for unsupported browsers

**Alternatives Considered**:
- Video PiP API: Rejected - only supports video elements, not arbitrary HTML
- Custom floating div with positioning: Rejected - doesn't work across tabs/windows
- Browser extension: Rejected - adds installation complexity

**References**:
- MDN: Document Picture-in-Picture API
- Chrome DevRel: https://developer.chrome.com/docs/web-platform/document-picture-in-picture/

---

### 2. Browser-based SQLite Integration

**Decision**: Use sql.js (SQLite compiled to WebAssembly)

**Rationale**:
- Pure JavaScript/WASM library, no backend required
- Runs entirely in browser memory or IndexedDB
- Full SQLite feature set for metadata storage
- ~1MB bundle size (acceptable for PoC)
- Well-maintained with active community

**Implementation Approach**:
```javascript
import initSqlJs from 'sql.js';

const SQL = await initSqlJs({
  locateFile: file => `/sql-wasm.wasm`
});

// Create or load database
const db = new SQL.Database();

// Create metadata table
db.run(`
  CREATE TABLE IF NOT EXISTS content_metadata (
    id INTEGER PRIMARY KEY,
    content TEXT,
    timestamp INTEGER,
    title TEXT
  )
`);

// Persist to IndexedDB or localStorage
const data = db.export();
localStorage.setItem('pipmaker-db', Array.from(data));
```

**Alternatives Considered**:
- IndexedDB directly: Rejected - more complex API, no SQL querying
- localStorage with JSON: Rejected - limited querying, no relational data
- Web SQL (deprecated): Rejected - removed from browsers
- Dexie.js: Considered but sql.js more aligned with SQLite requirement

**Bundle Optimization**:
- Load WASM file asynchronously
- Lazy load on first database operation
- Consider Web Worker for large operations (deferred for PoC)

**References**:
- sql.js GitHub: https://github.com/sql-js/sql.js
- npm package: sql.js

---

### 3. Vite Configuration for Minimal Dependencies

**Decision**: Use Vite with vanilla JavaScript template, minimal plugins

**Rationale**:
- Fast dev server with HMR for rapid iteration
- Zero-config for vanilla JS projects
- Efficient bundling with Rollup
- Native ES modules support
- No framework overhead

**Configuration**:
```javascript
// vite.config.js
export default {
  build: {
    target: 'es2020',
    outDir: 'dist',
    minify: 'terser'
  },
  server: {
    port: 3000,
    open: true
  },
  optimizeDeps: {
    include: ['sql.js']
  }
}
```

**Dependencies** (package.json):
```json
{
  "dependencies": {
    "sql.js": "^1.10.3"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}
```

**Alternatives Considered**:
- Webpack: Rejected - more complex configuration
- Parcel: Rejected - less control over build process
- No bundler (plain HTML): Rejected - harder to manage modules and WASM

**References**:
- Vite vanilla template: `npm create vite@latest -- --template vanilla`
- Vite docs: https://vitejs.dev/

---

### 4. HTML Content Editor Implementation

**Decision**: Use `contenteditable` attribute with sanitization

**Rationale**:
- Native browser feature, no external editor library needed
- Direct HTML editing capability
- Simple event handling for changes
- Works well with Document PiP API

**Implementation Approach**:
```javascript
// Simple contenteditable editor
const editor = document.getElementById('editor');
editor.contentEditable = 'true';

// Track changes
editor.addEventListener('input', (e) => {
  const content = editor.innerHTML;
  saveToDatabase(content);
});

// Basic sanitization before PiP display
const sanitize = (html) => {
  const div = document.createElement('div');
  div.textContent = html; // Strips scripts
  return div.innerHTML;
};
```

**Security Considerations** (PoC level):
- Content is user's own HTML, not from external sources
- Basic XSS prevention via sanitization on display
- Full CSP implementation deferred for production

**Alternatives Considered**:
- Monaco Editor: Rejected - overkill for PoC, large bundle
- CodeMirror: Rejected - unnecessary complexity
- Textarea: Rejected - need rich HTML preview
- Quill/TinyMCE: Rejected - too feature-rich for minimal approach

**Enhancement Path** (post-PoC):
- Syntax highlighting for HTML
- Markdown support
- Template system
- Export/import functionality

---

## Technical Unknowns Resolved

| Unknown | Resolution |
|---------|------------|
| PiP API for HTML content | Document Picture-in-Picture API (Chrome 116+) |
| Browser-based SQLite | sql.js (WebAssembly) with IndexedDB persistence |
| Build tooling | Vite with vanilla template |
| HTML editing | Native contenteditable with basic sanitization |
| Browser support | Chrome 116+ only for PoC |
| Bundle size target | ~1.5MB total (sql.js + app code) acceptable |

## Architecture Decisions Summary

1. **Client-only architecture**: No backend, all logic in browser
2. **Document PiP API**: Use modern API for arbitrary HTML content
3. **sql.js for storage**: WASM SQLite in browser with localStorage/IndexedDB
4. **Vanilla JS + Vite**: Minimal dependencies, fast development
5. **Manual testing first**: Defer automated tests per constitution

## Next Steps

Phase 1 will define:
- Data model for content metadata
- API contracts (browser API interactions)
- Integration test scenarios
- Quick start guide for running the application

---

**Research Status**: ✅ Complete - All technical unknowns resolved