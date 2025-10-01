<!--
SYNC IMPACT REPORT
==================
Version Change: INITIAL → 1.0.0
Created: 2025-10-01

Initial Constitution Creation:
- Established 5 core principles focused on fast prototyping and PoC deliverability
- Added governance framework for rapid iteration
- Set baseline for proof-of-concept development practices

Principles Added:
1. Speed Over Perfection - Prioritize working prototypes over polished solutions
2. Minimal Viable Scope - Build only what proves the concept
3. Rapid Validation Cycles - Quick feedback loops with stakeholders
4. Throwaway-Ready Architecture - Accept that PoC code may not reach production
5. Manual-First Testing - Skip automation until PoC is validated

Template Consistency Status:
✅ .specify/templates/plan-template.md - Updated constitution check section
✅ .specify/templates/spec-template.md - Aligned with rapid prototyping approach
✅ .specify/templates/tasks-template.md - Updated for PoC-focused task generation

Follow-up Actions: None - All templates synchronized
-->

# PipMaker Constitution

## Core Principles

### I. Speed Over Perfection
**Every prototype prioritizes working functionality over polished implementation.**

Rationale: PoC development is about learning and validation, not production-ready code. Speed to feedback trumps code quality in the prototype phase.

Rules:
- Prototypes must demonstrate core functionality within days, not weeks
- Code quality gates (linting, formatting, comprehensive tests) are deferred until validation
- "Good enough" implementations are acceptable if they prove the concept
- Technical debt is explicitly allowed and tracked for future cleanup
- Quick wins beat perfect architecture during proof of concept phase

### II. Minimal Viable Scope
**Build only what is necessary to prove or disprove the core hypothesis.**

Rationale: Feature creep kills prototypes. Every feature not directly validating the core concept is waste.

Rules:
- Each PoC must have ONE clear hypothesis or question to answer
- Features beyond the core hypothesis must be explicitly justified
- Nice-to-have features are forbidden until core concept is validated
- Scope cuts are preferred over deadline extensions
- If a feature doesn't help validate the hypothesis, it doesn't belong in the PoC

### III. Rapid Validation Cycles
**Seek stakeholder feedback early and often, with working demos over documentation.**

Rationale: Wrong assumptions caught early save exponentially more time than catching them late.

Rules:
- Minimum viable demo ready within first 2-3 days
- Stakeholder feedback sessions at least every 3-5 days
- Live demonstrations preferred over written reports
- Pivot decisions must be made within 24 hours of blocking discoveries
- No "silent sprints" - maintain visibility throughout development

### IV. Throwaway-Ready Architecture
**Design with the expectation that PoC code may never reach production.**

Rationale: Over-engineering for scale/production slows prototypes. Accept that successful PoCs often require rewrites.

Rules:
- Architecture decisions prioritize speed of change over scalability
- Hard-coded configurations and mock data are acceptable
- No premature optimization for performance or scale
- Production concerns (security, monitoring, error handling) can be minimal
- Document what would need to change for production, but don't build it yet
- Clear markers in code indicating prototype-quality vs production-ready sections

### V. Manual-First Testing
**Automated testing is deferred until the PoC approach is validated.**

Rationale: Test automation has overhead. Don't automate what might be thrown away.

Rules:
- Manual testing checklists required, automated tests optional for PoCs
- Test what matters: does it prove the hypothesis?
- Smoke tests only - comprehensive test suites wait for post-validation
- Exploratory testing encouraged over scripted test plans
- Record test results to inform future automation priorities
- TDD discipline can be relaxed but key scenarios must be verifiable

## Development Workflow

### PoC Lifecycle
1. **Hypothesis Definition** (Day 0)
   - Clear statement of what needs to be proven
   - Success criteria defined (what would validate/invalidate the approach)
   - Scope boundary established (what's explicitly excluded)

2. **Rapid Prototyping** (Days 1-5)
   - Build minimal functionality to test hypothesis
   - Daily check-ins to assess direction
   - Quick pivots when blockers discovered

3. **Validation** (Days 5-7)
   - Stakeholder demo of working prototype
   - Collect feedback against success criteria
   - Document findings and learnings

4. **Decision Point**
   - PIVOT: Hypothesis invalidated, adjust approach
   - PROCEED: Hypothesis validated, plan production build
   - STOP: Concept not viable, document why and archive

### Quality Gates (Relaxed for PoC)
- Code review: Optional, pair programming preferred for knowledge sharing
- Test coverage: Manual test checklist sufficient, no coverage requirements
- Documentation: README + inline comments for complex logic only
- Performance: Must be "usable" for demo, no specific benchmarks
- Security: Basic input validation, full security audit deferred

## Governance

### Amendment Process
Constitution amendments follow normal governance process but prioritize agility:
- Proposals discussed in team meetings (async feedback acceptable)
- Majority agreement required for approval
- Changes effective immediately upon approval (no waiting periods)
- Version bumped according to semantic versioning

### Compliance & Review
- PoC projects explicitly exempt from production quality standards
- Constitution compliance checked at PoC start and validation phases
- Deviations must be documented with "Why it matters for this PoC"
- Retrospectives capture what worked/what didn't for continuous improvement

### Version Control
- **MAJOR**: Changes to core principle definitions that fundamentally alter PoC approach
- **MINOR**: New principles added or significant expansions to existing ones
- **PATCH**: Clarifications, wording improvements, examples added

### Transition to Production
When a PoC is validated and approved for production development:
1. Create new project with production-appropriate constitution
2. Extract learnings from PoC to inform production architecture
3. Plan production build separately (do not refactor PoC code)
4. Archive PoC with clear documentation of what was learned

**Version**: 1.0.0 | **Ratified**: 2025-10-01 | **Last Amended**: 2025-10-01