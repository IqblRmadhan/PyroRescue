# Level 3 Clarity and Route Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Level 3 movement, branching feedback, variables, and dialogs clear and consistent with the visible map.

**Architecture:** Keep the existing parser and mission sequence, but change the accepted movement vocabulary and route scenarios. Enrich branch events with evaluated operand values so MissionGuide can explain True/False without parsing source text again.

**Tech Stack:** Vanilla JavaScript, Phaser 3, Blade, Node test runner, Laravel tests, Vite.

**Spec:** `docs/superpowers/specs/2026-10-25-level3-clarity-and-route-design.md`

## Global Constraints

- No new packages.
- Do not change map-object positions or fire requirements.
- Keep code readable for students.
- No commit or push.

## Review Focus

- `mundur()` must be rejected by Level 3 while `bawah(1)` remains valid.
- Route validation and the live Challenge 3 state must agree on the True branch.
- Boolean and numeric branch feedback must remain correct for both outcomes.
- Hiding dialog code must not remove the scaffold inserted into the editor.
- Condensed dialog must still name every required variable.

---

### Task 1: Align Level 3 movement and shortcuts with the map

**Files:**
- Modify: `resources/js/game/Level3Validator.js`
- Modify: `resources/js/game/Level3Mission.js`
- Modify: `resources/js/game/ChallengeStarterCode.js`
- Modify: `resources/js/game/CodeAutocomplete.js`
- Modify: `resources/js/game/Level3Challenges.js`
- Modify: Level 3 browser and unit tests

**Interfaces:**
- Produces: route behavior True→east two tiles, False→west two tiles.
- Produces: Level 3 movement vocabulary without `mundur`.

- [ ] Add failing tests for route directions, initial `jalur_aman=True`, rejected `mundur()`, `bawah(1)` fallbacks, and movement-only shortcuts.
- [ ] Run focused tests and confirm failures represent current behavior.
- [ ] Implement the movement, mission-state, scaffold, autocomplete, and copy changes.
- [ ] Run focused tests until green.

### Task 2: Clarify and shorten condition teaching

**Files:**
- Modify: `resources/js/game/Level3Validator.js`
- Modify: `resources/js/game/MissionGuide.js`
- Modify: `resources/js/game/Level3Guidance.js`
- Modify: `resources/views/game/prototype.blade.php`
- Modify: relevant tests and Level 3 documentation

**Interfaces:**
- Consumes: branch events from `executeLevel3Program`.
- Produces: branch events with `leftValue`, `rightValue`, and `operator`.

- [ ] Add failing tests for boolean meaning, concrete `>=` feedback, explicit mission variables, hidden Level 3 dialog scaffold, and a maximum of four habitat analogy rows.
- [ ] Run focused tests and confirm failures represent current behavior.
- [ ] Enrich branch events and update concise guidance, material, and dialog rendering.
- [ ] Run focused tests, full JavaScript and Laravel suites, Vite build, and content searches.
