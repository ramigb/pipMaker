/**
 * Database Module - SQLite operations via sql.js
 * Manages content metadata storage in browser localStorage
 */

import initSqlJs from 'sql.js';

// Module-level database instance
let db = null;
let SQL = null;

// Custom error classes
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

/**
 * Initialize SQL.js and create/load database
 * @returns {Promise<Object>} SQL.js Database instance
 * @throws {Error} If WASM load or schema creation fails
 * 
 * @example
 * await initDatabase();
 * // Database ready for operations
 */
export async function initDatabase() {
  try {
    // Load SQL.js WASM
    SQL = await initSqlJs({
      locateFile: file => `https://sql.js.org/dist/${file}`
    });

    // Try to load existing database from localStorage
    const savedDb = localStorage.getItem('pipmaker-db');
    
    if (savedDb) {
      // Load existing database
      const buffer = Uint8Array.from(atob(savedDb), c => c.charCodeAt(0));
      db = new SQL.Database(buffer);
      console.log('Database loaded from localStorage');
    } else {
      // Create new database
      db = new SQL.Database();
      console.log('New database created');
      
      // Create schema
      db.run(`
        CREATE TABLE IF NOT EXISTS content_metadata (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL,
          is_active INTEGER DEFAULT 0,
          CHECK (updated_at >= created_at)
        );
      `);
      
      // Create indexes
      db.run('CREATE INDEX IF NOT EXISTS idx_active ON content_metadata(is_active);');
      db.run('CREATE INDEX IF NOT EXISTS idx_updated ON content_metadata(updated_at DESC);');
      
      console.log('Database schema created');
    }

    return db;
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw new Error(`Database initialization failed: ${error.message}`);
  }
}

/**
 * Save or update HTML content with metadata
 * @param {Object} content - Content object
 * @param {number} [content.id] - Existing content ID for updates
 * @param {string} content.title - Content title (1-100 chars)
 * @param {string} content.content - HTML content string (1-100k chars)
 * @returns {Promise<number>} Content ID (new or existing)
 * @throws {ValidationError} Invalid title or content length
 * @throws {NotFoundError} ID provided but record doesn't exist
 * 
 * @example
 * // Create new content
 * const id = await saveContent({
 *   title: 'My Content',
 *   content: '<h1>Hello</h1>'
 * });
 * 
 * // Update existing content
 * await saveContent({
 *   id: 1,
 *   title: 'Updated Title',
 *   content: '<h1>Updated</h1>'
 * });
 */
export async function saveContent(content) {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  // Validate title
  if (!content.title || content.title.length < 1 || content.title.length > 100) {
    throw new ValidationError('title', 'must be 1-100 characters');
  }

  // Validate content
  if (!content.content || content.content.length < 1 || content.content.length > 100000) {
    throw new ValidationError('content', 'must be 1-100,000 characters');
  }

  const now = Date.now();

  try {
    if (content.id) {
      // Update existing content
      const existing = db.exec('SELECT id FROM content_metadata WHERE id = ?', [content.id]);
      if (!existing.length || !existing[0].values.length) {
        throw new NotFoundError(content.id);
      }

      db.run(
        'UPDATE content_metadata SET title = ?, content = ?, updated_at = ? WHERE id = ?',
        [content.title, content.content, now, content.id]
      );
      
      persistDatabase();
      console.log(`Content ${content.id} updated`);
      return content.id;
    } else {
      // Insert new content
      db.run(
        'INSERT INTO content_metadata (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)',
        [content.title, content.content, now, now]
      );

      // Get the inserted ID
      const result = db.exec('SELECT last_insert_rowid() as id');
      const newId = result[0].values[0][0];
      
      persistDatabase();
      console.log(`Content ${newId} created`);
      return newId;
    }
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Save content failed: ${error.message}`);
  }
}

/**
 * Retrieve content by ID
 * @param {number} id - Content ID
 * @returns {Promise<Object|null>} Content record or null if not found
 * 
 * @example
 * const content = await getContent(1);
 * if (content) {
 *   console.log(content.title, content.content);
 * }
 */
export async function getContent(id) {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  try {
    const result = db.exec('SELECT * FROM content_metadata WHERE id = ?', [id]);
    
    if (!result.length || !result[0].values.length) {
      return null;
    }

    const row = result[0].values[0];
    const columns = result[0].columns;
    
    return {
      id: row[columns.indexOf('id')],
      title: row[columns.indexOf('title')],
      content: row[columns.indexOf('content')],
      created_at: row[columns.indexOf('created_at')],
      updated_at: row[columns.indexOf('updated_at')],
      is_active: row[columns.indexOf('is_active')] === 1
    };
  } catch (error) {
    console.error('Get content failed:', error);
    return null;
  }
}

/**
 * Get most recently updated content
 * @param {number} [limit=10] - Number of records to return (max 100)
 * @returns {Promise<Array>} Array of content records
 * 
 * @example
 * const recent = await getRecentContent(5);
 * recent.forEach(item => console.log(item.title));
 */
export async function getRecentContent(limit = 10) {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  const safeLimit = Math.min(Math.max(1, limit), 100);

  try {
    const result = db.exec(
      'SELECT * FROM content_metadata ORDER BY updated_at DESC LIMIT ?',
      [safeLimit]
    );

    if (!result.length || !result[0].values.length) {
      return [];
    }

    const columns = result[0].columns;
    return result[0].values.map(row => ({
      id: row[columns.indexOf('id')],
      title: row[columns.indexOf('title')],
      content: row[columns.indexOf('content')],
      created_at: row[columns.indexOf('created_at')],
      updated_at: row[columns.indexOf('updated_at')],
      is_active: row[columns.indexOf('is_active')] === 1
    }));
  } catch (error) {
    console.error('Get recent content failed:', error);
    return [];
  }
}

/**
 * Mark content as active (in PiP mode)
 * @param {number|null} id - Content ID to mark active, or null to clear all
 * @returns {Promise<void>}
 * @throws {NotFoundError} ID provided but doesn't exist
 * 
 * @example
 * // Set content 1 as active
 * await setActiveContent(1);
 * 
 * // Clear all active content
 * await setActiveContent(null);
 */
export async function setActiveContent(id) {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  try {
    // Clear all active flags
    db.run('UPDATE content_metadata SET is_active = 0');

    // Set specific content active if ID provided
    if (id !== null) {
      const existing = db.exec('SELECT id FROM content_metadata WHERE id = ?', [id]);
      if (!existing.length || !existing[0].values.length) {
        throw new NotFoundError(id);
      }

      db.run('UPDATE content_metadata SET is_active = 1 WHERE id = ?', [id]);
      console.log(`Content ${id} set as active`);
    } else {
      console.log('All content set as inactive');
    }

    persistDatabase();
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Set active content failed: ${error.message}`);
  }
}

/**
 * Get currently active content
 * @returns {Promise<Object|null>} Active content or null
 * 
 * @example
 * const active = await getActiveContent();
 * if (active) {
 *   console.log('Currently in PiP:', active.title);
 * }
 */
export async function getActiveContent() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  try {
    const result = db.exec('SELECT * FROM content_metadata WHERE is_active = 1 LIMIT 1');
    
    if (!result.length || !result[0].values.length) {
      return null;
    }

    const row = result[0].values[0];
    const columns = result[0].columns;
    
    return {
      id: row[columns.indexOf('id')],
      title: row[columns.indexOf('title')],
      content: row[columns.indexOf('content')],
      created_at: row[columns.indexOf('created_at')],
      updated_at: row[columns.indexOf('updated_at')],
      is_active: row[columns.indexOf('is_active')] === 1
    };
  } catch (error) {
    console.error('Get active content failed:', error);
    return null;
  }
}

/**
 * Delete content by ID
 * @param {number} id - Content ID to delete
 * @returns {Promise<void>}
 * @throws {ActiveContentError} Cannot delete active content
 * 
 * @example
 * await deleteContent(5);
 */
export async function deleteContent(id) {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }

  try {
    // Check if content is active
    const result = db.exec('SELECT is_active FROM content_metadata WHERE id = ?', [id]);
    if (result.length && result[0].values.length) {
      const isActive = result[0].values[0][0] === 1;
      if (isActive) {
        throw new ActiveContentError(id);
      }
    }

    // Delete the content
    db.run('DELETE FROM content_metadata WHERE id = ?', [id]);
    persistDatabase();
    console.log(`Content ${id} deleted`);
  } catch (error) {
    if (error instanceof ActiveContentError) {
      throw error;
    }
    console.error('Delete content failed:', error);
  }
}

/**
 * Save database to localStorage
 * @throws {Error} If localStorage quota exceeded
 * 
 * @example
 * persistDatabase(); // Called automatically by save operations
 */
export function persistDatabase() {
  if (!db) {
    console.warn('No database to persist');
    return;
  }

  try {
    const data = db.export();
    const buffer = Array.from(data);
    const base64 = btoa(String.fromCharCode.apply(null, buffer));
    localStorage.setItem('pipmaker-db', base64);
    console.log('Database persisted to localStorage');
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.error('localStorage quota exceeded. Cannot save database.');
      throw new Error('Storage quota exceeded. Please clear some content.');
    }
    throw error;
  }
}

// Export error classes for external use
export { ValidationError, NotFoundError, ActiveContentError };