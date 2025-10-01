# Tasks: Picture-in-Picture Web App

**Input**: Design documents from `/specs/001-create-a-single/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/, quickstart.md

## Execution Flow Summary
This tasks document was generated from:
- **plan.md**: Tech stack (Vite + vanilla JS + sql.js), project structure
- **research.md**: Document PiP API, sql.js integration, Vite configuration
- **data-model.md**: ContentMetadata entity, PiPWindowState, BrowserCompatibility
- **contracts/**: pip-api.contract.md, database.contract.md, editor.contract.md
- **quickstart.md**: 7 manual test scenarios

Total Tasks: 30 (ordered by dependencies, marked [P] for parallel execution)

---

## Phase 3.1: Setup & Infrastructure

- [x] **T001** Initialize Vite project with vanilla JavaScript template
  - Run: `npm create vite@latest pipmaker -- --template vanilla`
  - Verify: package.json created with vite dependency
  - File: `package.json`, `vite.config.js`
  
- [x] **T002** Configure project dependencies
  - Add sql.js to package.json: `npm install sql.js@^1.10.3`
  - Configure Vite for WASM file serving in `vite.config.js`
  - Set optimizeDeps.include for sql.js
  - File: `package.json`, `vite.config.js`

- [x] **T003** Create project directory structure
  - Create directories: `src/`, `src/styles/`, `src/utils/`, `tests/manual/`, `public/`
  - Remove default Vite template files (counter.js, etc.)
  - File: Directory structure per plan.md

---

## Phase 3.2: Manual Test Preparation (PoC Mode)

- [x] **T004** Create manual test checklist from quickstart scenarios
  - Copy test scenarios 1-7 from quickstart.md to `tests/manual/test-checklist.md`
  - Add checkboxes for each test step
  - Include expected outcomes and validation criteria
  - File: `tests/manual/test-checklist.md`

- [x] **T005** Document browser compatibility requirements
  - Create compatibility matrix in test checklist
  - List Chrome 116+ as required, others as unsupported
  - Document fallback behavior (warning message)
  - File: `tests/manual/test-checklist.md` (append)

---

## Phase 3.3: Core Implementation - Database Module

- [x] **T006** [P] Implement sql.js initialization in db.js
  - Create `src/db.js` module
  - Implement `initDatabase()` function per contract
  - Load WASM file, create/load database from localStorage
  - Create content_metadata table schema
  - File: `src/db.js`

- [x] **T007** [P] Implement database CRUD operations
  - Implement `saveContent(content)` - INSERT or UPDATE
  - Implement `getContent(id)` - SELECT by ID
  - Implement `getRecentContent(limit)` - SELECT ordered by updated_at
  - Add validation for title/content length
  - File: `src/db.js` (continue)

- [x] **T008** [P] Implement active content management
  - Implement `setActiveContent(id)` - set is_active flag
  - Implement `getActiveContent()` - get active record
  - Ensure only one content can be active at a time
  - File: `src/db.js` (continue)

- [x] **T009** [P] Implement database persistence
  - Implement `persistDatabase()` - save to localStorage
  - Implement `deleteContent(id)` - remove record (if not active)
  - Add error handling (ValidationError, NotFoundError, ActiveContentError)
  - File: `src/db.js` (continue)

- [x] **T010** [P] Add database module exports and documentation
  - Export all public functions from db.js
  - Add JSDoc comments for each function
  - Include usage examples in comments
  - File: `src/db.js` (finalize)

---

## Phase 3.4: Core Implementation - Editor Module

- [x] **T011** [P] Implement contenteditable editor initialization
  - Create `src/editor.js` module
  - Implement `initEditor(elementId, options)` per contract
  - Set contenteditable="true" on element
  - Return EditorInstance with methods
  - File: `src/editor.js`

- [x] **T012** [P] Implement editor content management
  - Implement `getContent()` - return innerHTML
  - Implement `setContent(html)` - update innerHTML with validation
  - Implement `clear()` - empty content
  - Implement `isDirty()` - check if modified
  - File: `src/editor.js` (continue)

- [x] **T013** [P] Implement auto-save with debounce
  - Add input event listener with debounce (500ms)
  - Call onSave callback with content after debounce
  - Mark dirty flag on input, clear on save
  - Add MutationObserver for paste/drag-drop detection
  - File: `src/editor.js` (continue)

- [x] **T014** [P] Implement editor cleanup and exports
  - Implement `destroy()` - remove listeners and contenteditable
  - Add basic content sanitization helper
  - Export initEditor function
  - Add JSDoc comments
  - File: `src/editor.js` (finalize)

---

## Phase 3.5: Core Implementation - PiP Module

- [x] **T015** [P] Implement browser compatibility detection
  - Create `src/pip-manager.js` module
  - Implement `checkPiPSupport()` per contract
  - Check for documentPictureInPicture in window
  - Return boolean indicating support
  - File: `src/pip-manager.js`

- [x] **T016** [P] Implement PiP window request
  - Implement `requestPiPWindow(options)` per contract
  - Call documentPictureInPicture.requestWindow()
  - Handle width/height options
  - Return Promise resolving to Window object
  - Add error handling (NotAllowedError, InvalidStateError)
  - File: `src/pip-manager.js` (continue)

- [x] **T017** [P] Implement PiP window population
  - Implement `populatePiPWindow(windowRef, contentElement)` per contract
  - Copy all stylesheets from parent to PiP window
  - Clone content element to PiP window body
  - Handle both linked and inline styles
  - File: `src/pip-manager.js` (continue)

- [x] **T018** [P] Implement PiP window management
  - Implement `closePiPWindow(windowRef)` - close window
  - Implement `onPiPWindowClose(callback)` - register close handler
  - Add pagehide event listener for cleanup
  - Export all functions and add JSDoc comments
  - File: `src/pip-manager.js` (finalize)

---

## Phase 3.6: UI Integration

- [x] **T019** Create main HTML structure
  - Create `index.html` with semantic structure
  - Add editor container div with contenteditable
  - Add "Enter Picture-in-Picture" button
  - Add browser compatibility warning container (hidden by default)
  - Include Vite script tag for main.js
  - File: `index.html`

- [x] **T020** Create main application orchestration
  - Create `src/main.js` as application entry point
  - Import and initialize database, editor, and PiP modules
  - Wire up editor auto-save to database.saveContent()
  - Wire up PiP button click to launch PiP window
  - Check browser compatibility on load and show warning if needed
  - File: `src/main.js`

- [x] **T021** Implement PiP button event handler
  - Get current editor content
  - Save to database if needed
  - Call requestPiPWindow with dimensions (400x300)
  - Populate window with editor content
  - Set active content in database
  - Register close handler to clear active flag
  - File: `src/main.js` (continue)

- [x] **T022** Add browser compatibility UI logic
  - Check PiP support on page load
  - Show warning message if unsupported
  - Disable PiP button if unsupported
  - Display browser name and required version
  - File: `src/main.js` (continue)

---

## Phase 3.7: Styling

- [x] **T023** [P] Create editor styles
  - Create `src/styles/editor.css`
  - Style editor container (border, padding, min-height)
  - Add focus state styling
  - Add empty placeholder styling
  - Use monospace font for code-like appearance
  - File: `src/styles/editor.css`

- [x] **T024** [P] Create global application styles
  - Create `src/styles/main.css`
  - Add page layout (header, main, footer if needed)
  - Style PiP button (prominent, easy to find)
  - Style browser warning message (prominent, colored)
  - Add responsive design basics
  - Import in main.js
  - File: `src/styles/main.css`

---

## Phase 3.8: Manual Testing & Validation

- [ ] **T025** Test 1: Browser compatibility detection (MANUAL)
  - Open app in Chrome 116+
  - Verify no warning message shown
  - Verify PiP button is enabled
  - Test in Firefox/Safari (if available) - verify warning shown
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

- [ ] **T026** Test 2: HTML content editing (MANUAL)
  - Type HTML content in editor
  - Verify content appears immediately
  - Wait 1+ second for auto-save
  - Check browser console for save confirmation
  - Verify no errors in console
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

- [ ] **T027** Test 3: Enter PiP mode (MANUAL)
  - Add HTML content to editor
  - Click "Enter Picture-in-Picture" button
  - Verify floating window opens
  - Verify HTML is rendered (not raw text)
  - Verify window dimensions approximately 400x300
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

- [ ] **T028** Test 4: PiP window persistence across tabs (MANUAL)
  - With PiP window open, create new Chrome tab
  - Navigate to any website
  - Verify PiP window remains visible
  - Switch between tabs, verify window stays on top
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

- [ ] **T029** Test 5: Exit PiP mode (MANUAL)
  - With PiP window open, click close button on window
  - Verify window closes immediately
  - Return to app tab
  - Verify editor content is still present
  - Verify no console errors
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

- [ ] **T030** Test 6-7: Content preservation and re-entry (MANUAL)
  - After closing PiP, edit content in editor
  - Click "Enter PiP" again
  - Verify updated content appears in new PiP window
  - Test multiple open/close cycles
  - Document results in test checklist
  - File: Manual execution, update `tests/manual/test-checklist.md`

---

## Dependencies

### Sequential Dependencies
- T001 → T002 → T003 (Setup must be sequential)
- T003 → T006-T018 (Structure before modules)
- T006-T010 → T020 (Database before integration)
- T011-T014 → T020 (Editor before integration)
- T015-T018 → T020 (PiP manager before integration)
- T019-T022 → T025-T030 (Integration before testing)

### Parallel Opportunities
- **Phase 3.3 (Database)**: T006, T007, T008, T009, T010 can be worked on in sequence but are independent of editor/PiP
- **Phase 3.4 (Editor)**: T011, T012, T013, T014 can be worked in parallel with database tasks
- **Phase 3.5 (PiP)**: T015, T016, T017, T018 can be worked in parallel with database and editor
- **Phase 3.7 (Styling)**: T023, T024 can be worked in parallel with each other and alongside module development
- **Phase 3.8 (Testing)**: T025-T030 must be sequential (each test builds context)

### Parallel Execution Example
```bash
# After T003 completes, launch all module development in parallel:
# Terminal 1:
Task: "Implement sql.js initialization in src/db.js (T006-T010)"

# Terminal 2:
Task: "Implement contenteditable editor in src/editor.js (T011-T014)"

# Terminal 3:
Task: "Implement PiP manager in src/pip-manager.js (T015-T018)"

# Terminal 4:
Task: "Create styles in src/styles/ (T023-T024)"
```

---

## PoC-Specific Notes (Constitution Alignment)

### Speed Over Perfection (Principle I)
- Tasks T006-T018: Implement core modules first, optimization deferred
- No linting/formatting tasks - focus on working prototype
- Error handling is basic - comprehensive handling deferred

### Minimal Viable Scope (Principle II)
- Only features that prove "Can PiP API display HTML?" hypothesis
- No multi-window support (excluded per spec)
- No cloud storage or user accounts (local only)
- No mobile support (Chrome desktop only)

### Rapid Validation Cycles (Principle III)
- Manual testing (T025-T030) provides immediate feedback
- Working demo available after T024 completes
- Each test validates core hypothesis aspect

### Throwaway-Ready Architecture (Principle IV)
- SQLite in browser acceptable for PoC (production needs backend)
- No authentication (production requirement)
- Chrome-only support (production needs cross-browser)
- Hard-coded dimensions acceptable (production needs customization)

### Manual-First Testing (Principle V)
- All tests are manual (T025-T030)
- No automated test suite in PoC phase
- Test checklist documents expected vs actual results
- Automation deferred until hypothesis validated

---

## Validation Checklist

- [x] All contracts have implementation tasks (pip-api: T015-T018, database: T006-T010, editor: T011-T014)
- [x] All entities have tasks (ContentMetadata: T006-T010, PiPWindowState: T015-T018, BrowserCompatibility: T022)
- [x] All quickstart scenarios have test tasks (7 scenarios: T025-T030)
- [x] Setup precedes implementation (T001-T003 before T006)
- [x] Modules before integration (T006-T018 before T019-T022)
- [x] Integration before testing (T019-T022 before T025)
- [x] Parallel tasks are truly independent (different files)
- [x] Each task specifies exact file path
- [x] No [P] task modifies same file as another [P] task

---

**Tasks Status**: ✅ Ready for execution (30 tasks, ~2-3 day completion estimate)