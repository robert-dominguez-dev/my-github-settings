---
name: convention-changelog-kls
description: |
  Rules for writing CHANGELOG.md entries in bank/kls GitLab projects.
  Use when ALL of the following are true:
    - git remote URL contains 'bank/kls'
    - CHANGELOG.md exists in the project root
  Also use when:
    - user mentions "changelog" while working in a bank/kls project
---

# CHANGELOG Format

All projects use [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) format with [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Structure

```
## [Unreleased]

## [X.Y.Z] - YYYY-MM-DD

### Added
- [TICKET-123] - description of new feature

### Changed
- [TICKET-456] - description of change

### Fixed
- [TICKET-789] - description of fix
```

## Rules

1. **New entries go under `## [Unreleased]`** — the version number and date are set at release time
2. **Use the correct section heading:**
   - `### Added` — new features
   - `### Changed` — changes to existing functionality
   - `### Fixed` — bug fixes
3. **Each entry starts with the ticket number** in square brackets: `- [KLS-5468] - description`
4. **Keep descriptions short** — one line, lowercase start, no period at end
5. **Version follows semver:**
   - New feature (`feat`) → minor bump (X.Y+1.0)
   - Fix/change (`fix`, `chore`) → patch bump (X.Y.Z+1)
   - Breaking change → major bump (X+1.0.0)
