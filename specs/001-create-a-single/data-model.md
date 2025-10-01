# Data Model: Picture-in-Picture Web App

**Feature**: 001-create-a-single  
**Date**: 2025-10-01  
**Source**: Feature specification requirements FR-002 through FR-009

## Entity Definitions

### 1. ContentMetadata

**Purpose**: Store metadata about user-created HTML content for display in PiP mode

**Storage**: SQLite database (via sql.js) in browser local storage

**Schema**:
```sql
CREATE TABLE content_metadata (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT 0,
  CONSTRAINT check_timestamps CHECK (updated_at >= created_at)
);

CREATE INDEX idx_active ON content_metadata(is_active);
CREATE INDEX idx_updated ON content_metadata(updated_at DESC);
```

**Fields**:
- `id`: Auto-incrementing primary key
- `title`: User-friendly name for the content (e.g., "My HTML Demo")
- `content`: Raw HTML content from the editor
- `created_at`: Unix timestamp (milliseconds) when content was first created
- `updated_at`: Unix timestamp (milliseconds) when content was last modified
- `is_active`: Boolean flag indicating if this content is currently in PiP mode (only one can be active)

**Validation Rules**:
- `title`: 1-100 characters, non-empty
- `content`: 1-100,000 characters (practical limit for PoC)
- `created_at`: Must be valid timestamp
- `updated_at`: Must be >= created_at
- `is_active`: Only one record can have is_active=1 at a time

**State Transitions**:
```
Created → Edited → Active (in PiP) → Inactive (closed PiP) → Edited...
```

**Business Rules**:
1. When entering PiP mode, set is_active=1 for selected content, set all others to 0
2. When exiting PiP mode, set is_active=0 for the active content
3. Auto-save content to database on edit (debounced 500ms)
4. Maximum 100 stored content items (delete oldest if exceeded, excluding active)

---

### 2. PiPWindowState (In-Memory Only)

**Purpose**: Track the current Picture-in-Picture window state

**Storage**: JavaScript object in memory (not persisted)

**Structure**:
```javascript
{
  isOpen: boolean,              // Is PiP window currently open?
  windowRef: Window | null,     // Reference to PiP window object
  contentId: number | null,     // ID of content_metadata being displayed
  width: number,                // Current window width
  height: number,               // Current window height
  lastError: string | null      // Last error message if PiP failed
}
```

**Initialization**:
```javascript
const initialState = {
  isOpen: false,
  windowRef: null,
  contentId: null,
  width: 400,
  height: 300,
  lastError: null
};
```

**Lifecycle**:
1. Initialize on app load with default values
2. Update when PiP window opened via API
3. Update when window resized/closed
4. Reset on PiP window close event
5. Cleanup on app unload

---

### 3. BrowserCompatibility (Computed State)

**Purpose**: Detect and track browser PiP API support

**Storage**: Computed on-demand, not persisted

**Structure**:
```javascript
{
  isSupported: boolean,           // documentPictureInPicture available?
  browserName: string,            // e.g., "Chrome", "Edge", "Unknown"
  browserVersion: string | null,  // e.g., "116.0.0.0"
  minimumVersion: string,         // "116.0.0"
  warningMessage: string | null   // Message to show if unsupported
}
```

**Detection Logic**:
```javascript
const checkCompatibility = () => {
  const isSupported = 'documentPictureInPicture' in window;
  const ua = navigator.userAgent;
  
  // Basic browser detection
  const browserName = /Chrome/.test(ua) ? 'Chrome' : 
                     /Edg/.test(ua) ? 'Edge' : 'Unknown';
  
  return {
    isSupported,
    browserName,
    minimumVersion: '116.0.0',
    warningMessage: !isSupported ? 
      'This feature requires Chrome 116+ or Edge 116+ with Picture-in-Picture API support.' : null
  };
};
```

---

## Entity Relationships

```
ContentMetadata (1) ─┬─ is_active=1 ─> (0..1) PiPWindowState
                     │
                     └─ contentId ──────────> (references)
```

**Relationship Rules**:
1. One ContentMetadata record can be active at a time (is_active=1)
2. Active ContentMetadata.id must match PiPWindowState.contentId when PiP is open
3. When PiPWindowState.isOpen=false, ContentMetadata.is_active should be 0
4. BrowserCompatibility has no relationships (standalone computed state)

---

## Data Flow

### Content Creation/Edit Flow
```
User types in editor
  → Debounced save (500ms)
  → Sanitize HTML
  → Save to ContentMetadata (INSERT or UPDATE)
  → Update updated_at timestamp
```

### Enter PiP Flow
```
User clicks "Enter PiP" button
  → Check BrowserCompatibility
  → If unsupported: Show warning, STOP
  → Get current editor content
  → Save to ContentMetadata (if new) or update existing
  → Call documentPictureInPicture.requestWindow()
  → Set ContentMetadata.is_active=1 for this content
  → Update PiPWindowState (isOpen=true, windowRef, contentId)
  → Clone content to PiP window DOM
  → Copy stylesheets to PiP window
```

### Exit PiP Flow
```
User closes PiP window
  → 'pagehide' event on PiP window
  → Set ContentMetadata.is_active=0
  → Update PiPWindowState (reset to defaults)
  → Return focus to main window
```

---

## Data Access Patterns

### Frequent Operations (Optimize for PoC)
1. **Load latest content**: `SELECT * FROM content_metadata ORDER BY updated_at DESC LIMIT 10`
2. **Save current content**: `INSERT OR REPLACE INTO content_metadata (...)`
3. **Get active content**: `SELECT * FROM content_metadata WHERE is_active = 1 LIMIT 1`
4. **Check compatibility**: Call `checkCompatibility()` on app load

### Infrequent Operations (Acceptable for PoC)
1. **Delete old content**: `DELETE FROM content_metadata WHERE id NOT IN (SELECT id FROM content_metadata ORDER BY updated_at DESC LIMIT 100)`
2. **Export database**: `localStorage.setItem('pipmaker-db', db.export())`
3. **Import database**: `new SQL.Database(localStorage.getItem('pipmaker-db'))`

---

## Migration & Versioning

**PoC Approach**: No migration system needed - fresh schema on each app load

**Future Production Considerations** (deferred):
- Schema versioning with migration scripts
- Database backup/restore functionality
- Cloud sync for multi-device access
- Conflict resolution for concurrent edits

---

## Performance Considerations

**PoC Targets**:
- Database operations: <50ms for single operations
- Content save debounce: 500ms typing delay
- PiP window open: <200ms from button click to window display
- Memory limit: ~10MB for 100 content items

**Monitoring** (deferred for PoC):
- Query timing logs
- Memory usage tracking
- Error rate metrics

---

**Data Model Status**: ✅ Complete - Ready for implementation