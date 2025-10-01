
# Implementation Plan: Picture-in-Picture Web App

**Branch**: `001-create-a-single` | **Date**: 2025-10-01 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-create-a-single/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Create a single page web application that enables users to edit HTML content and display it in a Chrome Picture-in-Picture floating window. The app uses Vite for build tooling, vanilla JavaScript for implementation, and SQLite for local metadata storage. No image uploads are involved - the focus is on proving Chrome's PiP API can render dynamic HTML content in a floating window.

## Technical Context
**Language/Version**: JavaScript ES2020+ (modern browser support)
**Primary Dependencies**: Vite (build tool), minimal vanilla JS libraries
**Storage**: SQLite (local database for metadata), no cloud storage
**Testing**: Manual testing checklist (automated tests deferred per PoC constitution)
**Target Platform**: Chrome browser 70+ (desktop, PiP API required)
**Project Type**: single (single page web app with no backend)
**Performance Goals**: Responsive UI (<100ms interaction), smooth PiP rendering (60fps)
**Constraints**: Chrome browser only, local-only storage, minimal external dependencies
**Scale/Scope**: Single user, local operation, ~5-10 screens/components maximum
**User Input Context**: Application uses Vite with minimal number of libraries. Use vanilla HTML, CSS, and JavaScript as much as possible. Images are not uploaded anywhere and metadata is stored in a local SQLite database.

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on the PipMaker Constitution v1.0.0 (PoC-focused), verify:

### I. Speed Over Perfection
- [x] **Prototype timeline**: Can core functionality be demonstrated within days?
  - YES: Single page app with PiP is achievable in 2-3 days with Vite + vanilla JS
- [x] **Quality tradeoffs**: Are code quality gates appropriately relaxed for PoC phase?
  - YES: Manual testing only, minimal dependencies, no linting/formatting gates initially
- [x] **Technical debt**: Is technical debt explicitly tracked for future cleanup?
  - YES: PoC architecture clearly marked (SQLite local storage, no backend, Chrome-only)

### II. Minimal Viable Scope
- [x] **Single hypothesis**: Is there ONE clear question this feature answers?
  - YES: "Can Chrome's PiP API render editable HTML content in a floating window?"
- [x] **Scope justification**: Are all features necessary to validate the core concept?
  - YES: HTML editor + PiP button + browser compatibility check = minimal validation set
- [x] **Feature creep**: Have nice-to-have features been explicitly excluded?
  - YES: Spec explicitly excludes mobile support, custom PiP controls, multiple windows, content persistence

### III. Rapid Validation Cycles
- [x] **Demo readiness**: Can a working demo be ready within 2-3 days?
  - YES: Vite scaffold + HTML editor + PiP API call = rapid prototype
- [x] **Feedback cadence**: Is stakeholder feedback planned every 3-5 days?
  - YES: Working demo can be shown immediately after implementation
- [x] **Pivot capability**: Can the approach change quickly if needed?
  - YES: Simple architecture (no backend, no complex state) allows fast pivots

### IV. Throwaway-Ready Architecture
- [x] **Production expectations**: Is it clear this code may not reach production?
  - YES: Explicitly marked as PoC, local-only SQLite storage indicates prototype status
- [x] **Architecture tradeoffs**: Are speed-favoring decisions documented?
  - YES: SQLite for metadata (vs. proper backend), no authentication, Chrome-only support
- [x] **Migration path**: Are future production concerns identified but not implemented?
  - YES: Production would need proper backend, user accounts, cross-browser support, cloud storage

### V. Manual-First Testing
- [x] **Test strategy**: Are manual test checklists sufficient for validation?
  - YES: Spec provides 5 validation scenarios for manual testing
- [x] **Test scope**: Are tests focused on proving the hypothesis?
  - YES: Tests verify PiP API functionality, HTML rendering, and browser compatibility
- [x] **Automation deferral**: Is test automation appropriately delayed?
  - YES: No automated tests planned for initial PoC phase

**Complexity Violations**: None - feature is well-aligned with constitutional principles

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
├── index.html           # Main HTML entry point with PiP controls
├── vite.config.js       # Vite build configuration
├── package.json         # Dependencies (Vite, minimal libraries)
│
├── src/
│   ├── main.js          # Application entry point
│   ├── editor.js        # HTML content editor logic
│   ├── pip-manager.js   # Picture-in-Picture API wrapper
│   ├── db.js            # SQLite database interface for metadata
│   ├── styles/
│   │   ├── main.css     # Global styles
│   │   └── editor.css   # Editor component styles
│   └── utils/
│       └── browser-detect.js  # Browser compatibility detection
│
├── public/
│   └── favicon.ico      # Static assets
│
└── tests/
    └── manual/
        └── test-checklist.md  # Manual testing scenarios
```

**Structure Decision**: Single project structure selected (Option 1 adapted for Vite). This is a client-side only application with no backend - all code runs in the browser. Vite is used for development server and build tooling. SQLite integration will be handled via browser-compatible library (sql.js or similar) for local metadata storage. The structure prioritizes simplicity with clear separation of concerns: editor logic, PiP API management, and database operations in separate modules.

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType roo`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
1. Load `.specify/templates/tasks-template.md` as base template
2. Generate infrastructure setup tasks:
   - Vite project initialization with vanilla template
   - Package.json configuration (vite, sql.js)
   - Project structure creation (src/, tests/manual/)
3. Generate database module tasks from `contracts/database.contract.md`:
   - db.js module scaffolding
   - sql.js initialization and WASM loading
   - Schema creation (content_metadata table)
   - CRUD operations (saveContent, getContent, etc.)
   - localStorage persistence
4. Generate editor module tasks from `contracts/editor.contract.md`:
   - editor.js module scaffolding
   - contenteditable initialization
   - Auto-save with debounce
   - Event handlers (input, mutation observer)
   - Sanitization helpers
5. Generate PiP module tasks from `contracts/pip-api.contract.md`:
   - pip-manager.js module scaffolding
   - Browser compatibility detection
   - requestPiPWindow implementation
   - populatePiPWindow with style copying
   - Window event handlers (close, pagehide)
6. Generate UI integration tasks:
   - index.html structure with editor area
   - CSS styling (editor, buttons, layout)
   - main.js application orchestration
   - Wire up modules (editor → db, PiP manager)
   - "Enter PiP" button with event handler
7. Generate manual testing tasks from `quickstart.md`:
   - Browser compatibility test
   - Editor functionality test
   - PiP window open/close test
   - Cross-tab persistence test
   - Content preservation test

**Ordering Strategy**:
- Infrastructure first (Vite setup, project structure)
- Bottom-up implementation (db.js → editor.js → pip-manager.js → main.js)
- Integration after individual modules complete
- UI/CSS after functional modules working
- Manual testing last (validates all components)
- Mark [P] for parallel execution where files are independent (e.g., db.js and editor.js can be built in parallel)

**Estimated Task Breakdown**:
- Infrastructure: 3 tasks
- Database module: 5 tasks
- Editor module: 4 tasks
- PiP module: 4 tasks
- UI integration: 4 tasks
- Styling: 2 tasks
- Manual testing: 7 tasks (one per test scenario)
- **Total**: ~29 numbered, sequenced tasks in tasks.md

**Parallel Execution Opportunities**:
- Database and Editor modules can be built simultaneously [P]
- CSS styling can happen alongside JavaScript modules [P]
- Contract implementations are independent until integration phase

**Success Criteria for Task Completion**:
- All functional requirements (FR-001 through FR-009) implemented
- All contracts in `/contracts/` directory satisfied
- All manual test scenarios in `quickstart.md` pass
- Application runs on `npm run dev` without errors
- PiP functionality works in Chrome 116+

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command) - research.md created
- [x] Phase 1: Design complete (/plan command) - data-model.md, contracts/, quickstart.md, .roo/rules/specify-rules.md created
- [x] Phase 2: Task planning complete (/plan command - describe approach only) - Task generation strategy documented
- [x] Phase 3: Tasks generated (/tasks command) - tasks.md created with 30 actionable tasks
- [ ] Phase 4: Implementation complete - Ready to begin execution
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (all principles satisfied)
- [x] Post-Design Constitution Check: PASS (no violations introduced)
- [x] All NEEDS CLARIFICATION resolved (research.md addresses all technical unknowns)
- [x] Complexity deviations documented (none - feature aligns with constitutional principles)

**Execution Summary**:
- ✅ Feature specification analyzed and validated
- ✅ Technical context defined (Vite + vanilla JS + sql.js + Document PiP API)
- ✅ Constitution check passed (PoC-focused, rapid prototype approach)
- ✅ Research phase completed (4 research areas, all decisions documented)
- ✅ Data model defined (3 entities: ContentMetadata, PiPWindowState, BrowserCompatibility)
- ✅ API contracts created (3 contracts: pip-api, database, editor)
- ✅ Quick start guide written (7 test scenarios, installation steps)
- ✅ Agent context updated (Roo Code rules file)
- ✅ Task generation strategy documented (29 tasks estimated)

**Ready for Next Phase**: Execute `/tasks` command to generate tasks.md

---
*Based on Constitution v1.0.0 - See `.specify/memory/constitution.md`*
