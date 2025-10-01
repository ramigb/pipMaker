# Contract: Database Operations

**Module**: `src/db.js`  
**Library**: sql.js (SQLite via WebAssembly)  
**Storage**: Browser localStorage/IndexedDB

## Database Schema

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

## API Methods

### 1. initDatabase()

**Purpose**: Initialize SQL.js and create/load database

**Signature**:
```javascript
async function initDatabase(): Promise<Database>
```

**Contract**:
- **Input**: None
- **Output**: Promise resolving to SQL.js Database instance
- **Pre-conditions**: sql.js WASM file must be available
- **Side Effects**: 
  - Loads database from localStorage if exists
  - Creates schema if new database
  - Stores database reference in module scope
- **Errors**:
  - `Error`: WASM load failure
  - `Error`: Schema creation failure

**Test Scenarios**:
```javascript
// First run (new database)
// Given: No existing database in localStorage
// When: initDatabase() called
// Then: New database created with schema

// Subsequent run (existing database)
// Given: Database exists in localStorage
// When: initDatabase() called
// Then: Existing database loaded
```

---

### 2. saveContent(content)

**Purpose**: Save or update HTML content with metadata

**Signature**:
```javascript
async function saveContent(content: {
  id?: number,
  title: string,
  content: string
}): Promise<number>
```

**Contract**:
- **Input**: 
  - `content.id`: (optional) Existing content ID for updates
  - `content.title`: Content title (1-100 chars)
  - `content.content`: HTML content string (1-100k chars)
- **Output**: Promise resolving to content ID (new or existing)
- **Pre-conditions**: Database initialized
- **Side Effects**: 
  - INSERT new record if no ID provided
  - UPDATE existing record if ID provided
  - Sets updated_at to current timestamp
  - Persists database to localStorage
- **Errors**:
  - `ValidationError`: Invalid title or content length
  - `NotFoundError`: ID provided but record doesn't exist

**SQL**:
```sql
-- Insert
INSERT INTO content_metadata (title, content, created_at, updated_at)
VALUES (?, ?, ?, ?);

-- Update
UPDATE content_metadata 
SET title = ?, content = ?, updated_at = ?
WHERE id = ?;
```

**Test Scenarios**:
```javascript
// Create new content
// Given: No ID provided
// When: saveContent({ title: "Test", content: "<p>Hello</p>" })
// Then: New record created, ID returned

// Update existing content
// Given: Valid content ID
// When: saveContent({ id: 1, title: "Updated", content: "<p>Hi</p>" })
// Then: Record updated, same ID returned

// Validation error
// Given: Empty title
// When: saveContent({ title: "", content: "<p>Test</p>" })
// Then: Throws ValidationError
```

---

### 3. getContent(id)

**Purpose**: Retrieve content by ID

**Signature**:
```javascript
async function getContent(id: number): Promise<ContentRecord | null>
```

**Contract**:
- **Input**: Content ID
- **Output**: Promise resolving to content record or null if not found
- **Pre-conditions**: Database initialized
- **Side Effects**: None (read-only)
- **Errors**: None (returns null for not found)

**Return Type**:
```javascript
type ContentRecord = {
  id: number,
  title: string,
  content: string,
  created_at: number,
  updated_at: number,
  is_active: boolean
}
```

**SQL**:
```sql
SELECT * FROM content_metadata WHERE id = ?;
```

**Test Scenarios**:
```javascript
// Found
// Given: Content with ID 1 exists
// When: getContent(1)
// Then: Returns full content record

// Not found
// Given: No content with ID 999
// When: getContent(999)
// Then: Returns null
```

---

### 4. getRecentContent(limit)

**Purpose**: Get most recently updated content

**Signature**:
```javascript
async function getRecentContent(limit: number = 10): Promise<ContentRecord[]>
```

**Contract**:
- **Input**: 
  - `limit`: Number of records to return (default: 10, max: 100)
- **Output**: Promise resolving to array of content records
- **Pre-conditions**: Database initialized
- **Side Effects**: None (read-only)
- **Errors**: None (returns empty array if no content)

**SQL**:
```sql
SELECT * FROM content_metadata 
ORDER BY updated_at DESC 
LIMIT ?;
```

**Test Scenarios**:
```javascript
// Has content
// Given: 5 content records exist
// When: getRecentContent(10)
// Then: Returns 5 records ordered by updated_at DESC

// Empty database
// Given: No content records
// When: getRecentContent(10)
// Then: Returns empty array []
```

---

### 5. setActiveContent(id)

**Purpose**: Mark content as active (in PiP mode)

**Signature**:
```javascript
async function setActiveContent(id: number | null): Promise<void>
```

**Contract**:
- **Input**: 
  - `id`: Content ID to mark active, or null to clear all active
- **Output**: Promise resolving to void
- **Pre-conditions**: Database initialized
- **Side Effects**: 
  - Sets is_active=0 for all records
  - Sets is_active=1 for specified ID (if not null)
  - Persists to localStorage
- **Errors**:
  - `NotFoundError`: ID provided but doesn't exist

**SQL**:
```sql
-- Clear all active
UPDATE content_metadata SET is_active = 0;

-- Set specific active
UPDATE content_metadata SET is_active = 1 WHERE id = ?;
```

**Test Scenarios**:
```javascript
// Set active
// Given: Content ID 1 exists
// When: setActiveContent(1)
// Then: Only content 1 has is_active=1

// Clear active
// Given: Content ID 1 is active
// When: setActiveContent(null)
// Then: All content has is_active=0

// Not found
// Given: ID 999 doesn't exist
// When: setActiveContent(999)
// Then: Throws NotFoundError
```

---

### 6. getActiveContent()

**Purpose**: Get currently active content

**Signature**:
```javascript
async function getActiveContent(): Promise<ContentRecord | null>
```

**Contract**:
- **Input**: None
- **Output**: Promise resolving to active content or null
- **Pre-conditions**: Database initialized
- **Side Effects**: None (read-only)
- **Errors**: None

**SQL**:
```sql
SELECT * FROM content_metadata WHERE is_active = 1 LIMIT 1;
```

**Test Scenarios**:
```javascript
// Has active
// Given: Content ID 1 is active
// When: getActiveContent()
// Then: Returns content record for ID 1

// No active
// Given: No content is active
// When: getActiveContent()
// Then: Returns null
```

---

### 7. deleteContent(id)

**Purpose**: Delete content by ID

**Signature**:
```javascript
async function deleteContent(id: number): Promise<void>
```

**Contract**:
- **Input**: Content ID to delete
- **Output**: Promise resolving to void
- **Pre-conditions**: Database initialized
- **Side Effects**: 
  - Removes record from database
  - Persists to localStorage
- **Errors**:
  - `ActiveContentError`: Cannot delete active content

**SQL**:
```sql
DELETE FROM content_metadata WHERE id = ? AND is_active = 0;
```

**Test Scenarios**:
```javascript
// Success
// Given: Inactive content ID 1 exists
// When: deleteContent(1)
// Then: Record deleted

// Error: Active content
// Given: Content ID 1 is active (is_active=1)
// When: deleteContent(1)
// Then: Throws ActiveContentError

// Not found (silent)
// Given: ID 999 doesn't exist
// When: deleteContent(999)
// Then: No error, no action
```

---

### 8. persistDatabase()

**Purpose**: Save database to localStorage

**Signature**:
```javascript
function persistDatabase(): void
```

**Contract**:
- **Input**: None
- **Output**: None (void)
- **Pre-conditions**: Database initialized
- **Side Effects**: 
  - Exports database binary
  - Stores in localStorage as base64
- **Errors**:
  - `QuotaExceededError`: localStorage full

**Implementation**:
```javascript
function persistDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  localStorage.setItem('pipmaker-db', buffer.toString('base64'));
}
```

**Test Scenarios**:
```javascript
// Success
// Given: Database with 10 records
// When: persistDatabase() called
// Then: Data stored in localStorage

// Storage full
// Given: localStorage quota exceeded
// When: persistDatabase() called
// Then: Throws QuotaExceededError
```

---

## Data Validation Rules

```javascript
const VALIDATION_RULES = {
  title: {
    minLength: 1,
    maxLength: 100,
    pattern: /^.+$/  // Non-empty
  },
  content: {
    minLength: 1,
    maxLength: 100000,
    // Basic HTML sanitization
    sanitize: (html) => {
      const div = document.createElement('div');
      div.textContent = html;
      return div.innerHTML;
    }
  }
};
```

---

## Error Types

```javascript
class ValidationError extends Error {
  constructor(field, rule) {
    super(`Validation failed for ${field}: ${rule}`);
    this.name = 'ValidationError';
  }
}

class NotFoundError extends Error {
  constructor(id) {
    super(`Content with ID ${id} not found`);
    this.name = 'NotFoundError';
  }
}

class ActiveContentError extends Error {
  constructor(id) {
    super(`Cannot delete active content (ID ${id})`);
    this.name = 'ActiveContentError';
  }
}
```

---

**Contract Status**: ✅ Complete - Ready for implementation