# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize [language] project with [framework] dependencies
- [ ] T003 [P] Configure linting and formatting tools

## Phase 3.2: Manual Test Checklists (PoC Mode - Constitution V)
**PoC Testing Approach: Manual validation before automation**
- [ ] T004 Create manual test checklist for core hypothesis validation
- [ ] T005 Define smoke test scenarios for stakeholder demos
- [ ] T006 [OPTIONAL] Basic contract tests if hypothesis requires API validation
- [ ] T007 [OPTIONAL] Integration tests deferred unless critical to proof of concept

**Note**: Automated tests are optional for PoC phase per Constitution Principle V (Manual-First Testing)

## Phase 3.3: Core Implementation (Prototype Quality - Constitution I)
**Build only what proves the hypothesis**
- [ ] T008 [P] Minimal user model in src/models/user.py (hard-coded data acceptable)
- [ ] T009 [P] Basic UserService with core operations only
- [ ] T010 [P] Essential CLI commands for demo
- [ ] T011 POST /api/users endpoint (minimal validation)
- [ ] T012 GET /api/users/{id} endpoint
- [ ] T013 Basic input validation (comprehensive validation deferred)
- [ ] T014 Minimal error handling (production-grade logging deferred)

**PoC Tradeoffs**: Defer nice-to-have features, optimize for speed (Constitution II)

## Phase 3.4: Integration (Minimal Production Concerns - Constitution IV)
**Throwaway-ready architecture - production concerns deferred**
- [ ] T015 Connect to data store (mock/in-memory acceptable for PoC)
- [ ] T016 [OPTIONAL] Basic auth if required for demo (production security deferred)
- [ ] T017 [OPTIONAL] Simple logging (structured logging deferred)
- [ ] T018 [DEFERRED] CORS and security headers (document for production only)

**Note**: Mark what needs to change for production, but don't build it yet

## Phase 3.5: Demo Prep & Validation (Constitution III)
**Prepare for rapid stakeholder feedback**
- [ ] T019 Create demo script for stakeholder presentation
- [ ] T020 Run manual test checklist - verify hypothesis validation
- [ ] T021 Document PoC findings and learnings
- [ ] T022 [OPTIONAL] Basic API docs if needed for stakeholders
- [ ] T023 Identify technical debt for production transition

**Skip for PoC**: Comprehensive unit tests, performance optimization, code deduplication

## Dependencies (Relaxed for PoC)
- Manual test checklist (T004) before demo prep (T019)
- Core implementation (T008-T014) before integration (T015-T018)
- Basic integration before demo prep (T019-T023)
- Parallel execution encouraged - move fast (Constitution I)

## Parallel Example
```
# Launch T004-T007 together:
Task: "Contract test POST /api/users in tests/contract/test_users_post.py"
Task: "Contract test GET /api/users/{id} in tests/contract/test_users_get.py"
Task: "Integration test registration in tests/integration/test_registration.py"
Task: "Integration test auth in tests/integration/test_auth.py"
```

## PoC-Specific Notes (Constitution Principles)
- [P] tasks = different files, no dependencies - maximize parallel work
- **Speed over perfection**: Working demo beats polished code (Principle I)
- **Minimal scope**: If it doesn't prove the hypothesis, skip it (Principle II)
- **Manual-first**: Automation deferred until validation (Principle V)
- **Throwaway-ready**: This code may not reach production - that's OK (Principle IV)
- Commit working states frequently to enable pivots

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task