# Level 3 Rescue Command Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename the Level 3 rescue action to `selamatkan_bekantan()` and make fallback directions explicit.

**Architecture:** Keep the existing Level 3 parser and mission action type. Change only the accepted source token and all player-facing producers of that token, while preserving the existing `rescue` runtime action.

**Tech Stack:** Vanilla JavaScript, Node test runner, Blade, Playwright test scripts.

**Spec:** `docs/superpowers/specs/2026-10-25-level3-rescue-command-design.md`

## Global Constraints

- Do not add dependencies.
- Keep Challenge 1–2 fallback as `mundur(1)` and Challenge 3 fallback as `kiri(1)`.
- Do not change mission rules or map positions.

## Review Focus

- New command parses into the existing `rescue` action.
- Old command is rejected instead of remaining as a hidden alias.
- Starter code does not reveal the condition answer, but shows the action name.
- Autocomplete exposes only the new rescue command.
- Dialog direction matches the challenge-specific validator behavior.

---

### Task 1: Rename the rescue command consistently

**Files:**
- Modify: `tests/js/Level3Validator.test.js`
- Modify: `tests/js/ChallengeStarterCode.test.js`
- Modify: `tests/js/CodeAutocomplete.test.js`
- Modify: `resources/js/game/Level3Validator.js`
- Modify: `resources/js/game/ChallengeStarterCode.js`
- Modify: `resources/js/game/CodeAutocomplete.js`
- Modify: `resources/js/game/Level3Challenges.js`
- Modify: `resources/js/game/Level3Guidance.js`
- Modify: `resources/views/game/prototype.blade.php`
- Modify: `tests/browser/level3-gameplay.mjs`
- Modify: relevant Level 3 documentation

**Interfaces:**
- Consumes: existing Level 3 `rescue` action type.
- Produces: accepted player command `selamatkan_bekantan()`.

- [ ] Add tests that accept the new command, reject the old command, show the new autocomplete item, and render explicit starter actions.
- [ ] Run focused tests and confirm they fail for the missing rename.
- [ ] Replace the parser token and every player-facing occurrence while keeping runtime action type `rescue`.
- [ ] Run focused tests, the full JavaScript suite, Laravel tests, and Vite build.
- [ ] Review remaining `selamatkan_hewan` occurrences and keep none in active Level 3 material.
