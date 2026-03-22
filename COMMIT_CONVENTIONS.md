# Git Commit Message Conventions

## Overview

This document defines the standards for commit messages in the D&D Tabletop Game project. Consistent commit messages improve codebase understanding, facilitate automated changelog generation, and enhance collaboration.

## Commit Message Format

Each commit message must follow this format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### 1. Type (Required)

The type must be one of the following:

| Type       | Description                              | Example                                       |
| ---------- | ---------------------------------------- | --------------------------------------------- |
| `feat`     | A new feature                            | `feat(auth): add Google OAuth login`          |
| `fix`      | A bug fix                                | `fix(dice): correct random number generation` |
| `docs`     | Documentation changes                    | `docs(setup): update Docker instructions`     |
| `style`    | Code style changes (formatting, etc.)    | `style(ui): format component templates`       |
| `refactor` | Code refactoring (no functional changes) | `refactor(db): optimize character queries`    |
| `test`     | Adding or updating tests                 | `test(api): add authentication tests`         |
| `chore`    | Maintenance tasks, dependencies, tooling | `chore(deps): update Nuxt to v3.12`           |
| `perf`     | Performance improvements                 | `perf(ai): cache API responses`               |
| `ci`       | CI/CD pipeline changes                   | `ci(github): add automated tests`             |
| `build`    | Build system or external dependencies    | `build(docker): optimize image size`          |
| `revert`   | Revert a previous commit                 | `revert: revert faulty auth implementation`   |

### 2. Scope (Optional)

The scope indicates the area of the codebase affected. Common scopes include:

- `auth` - Authentication and authorization
- `ui` - User interface components
- `api` - API endpoints and routes
- `db` - Database migrations and queries
- `ai` - AI Game Master integration
- `dice` - Dice rolling system
- `character` - Character creation and management
- `game` - Game session management
- `docker` - Docker configuration
- `docs` - Documentation files
- `config` - Configuration files
- `deps` - Dependencies

If the change affects multiple scopes or the entire codebase, you may omit the scope: `feat: major architectural change`

### 3. Subject (Required)

- Use imperative mood: "add" not "added" or "adds"
- First letter lowercase (no capital)
- No period at the end
- Maximum 72 characters
- Describe what the commit does, not why

**Good**: `feat(auth): implement Google OAuth login`
**Bad**: `feat(auth): implemented Google OAuth login`

### 4. Body (Optional but Recommended)

- Explain what and why, not how
- Wrap at 72 characters
- Use bullet points for multiple changes
- Reference related issues or PRs
- Describe any breaking changes

### 5. Footer (Optional)

- Reference issue numbers: `Closes #123`, `Fixes #456`
- Breaking changes: `BREAKING CHANGE: database schema updated`
- Co-authors: `Co-authored-by: Name <email@example.com>`

## Examples

### Feature Implementation

```
feat(character): add character creation wizard

- Implement multi-step character creation form
- Add validation for character attributes
- Create character preview component
- Store character data in database

Closes #45
Related to #32
```

### Bug Fix

```
fix(dice): correct dice roll probability distribution

- Fix random number generator bias in d20 rolls
- Add statistical test for uniform distribution
- Update dice visualization component

Fixes #78
```

### Documentation Update

```
docs(setup): update environment configuration

- Add OpenRouter API key instructions
- Clarify Google OAuth setup steps
- Fix MySQL connection string examples
- Add troubleshooting section for Redis

Related to SETUP_GUIDE.md updates
```

### Refactoring

```
refactor(ai): restructure prompt engineering module

- Extract prompt templates into separate files
- Create prompt builder factory pattern
- Improve error handling for API failures
- Add unit tests for prompt generation

No functional changes
```

## Documentation Update Commit Examples

When updating project documentation, use these patterns:

### Update Feature Status

```
docs(plan): update PROJECT_PLAN.md with completed features

- Mark "Google OAuth Integration" as ✅ Completed
- Update progress dashboard to 30% complete
- Add implementation notes for Phase 1 completion
- Update "Last Updated" timestamp

Related to feature implementation in #12
```

### Update Technical Specifications

```
docs(spec): update TECHNICAL_SPEC.md with new API endpoints

- Add POST /api/characters endpoint documentation
- Update database schema with new tables
- Add authentication flow diagrams
- Fix broken links in API reference

Required for #34 implementation
```

### Update Setup Guide

```
docs(setup): add Redis configuration to SETUP_GUIDE.md

- Add Redis service to docker-compose.yml example
- Update environment variables section
- Add Redis connection troubleshooting
- Update project structure diagram

Follow-up to #56 Redis implementation
```

## Branch Naming Convention

### Feature Branches

```
feature/<type>/<short-description>
```

Examples:

- `feature/feat/google-oauth`
- `feature/fix/dice-roll-bug`
- `feature/docs/update-setup-guide`

### Hotfix Branches

```
hotfix/<issue-number>-<short-description>
```

Example: `hotfix/123-auth-token-expiry`

### Release Branches

```
release/v<major>.<minor>.<patch>
```

Example: `release/v1.2.0`

## Workflow Rules

### 1. Documentation Updates

- **Must update documentation** when:
  - Adding new features (update FEATURE_BACKLOG.md)
  - Changing APIs (update TECHNICAL_SPEC.md)
  - Modifying setup (update SETUP_GUIDE.md)
  - Completing phases (update PROJECT_PLAN.md)
  - Updating dependencies (update README.md)

### 2. Commit Frequency

- Commit early and often
- Each commit should represent a single logical change
- Avoid "mega-commits" with multiple unrelated changes

### 3. Commit Message Validation

- Use the provided git hooks to validate commit messages
- Run `npm run commit` for interactive commit message builder
- Review commit history with `git log --oneline --graph`

### 4. Documentation Commit Checklist

Before committing documentation changes, verify:

- [ ] All relevant documentation files are updated
- [ ] "Last Updated" timestamps are current
- [ ] Links and references are valid
- [ ] Feature statuses are accurate
- [ ] No broken formatting or markdown errors

## Git Hooks

Pre-commit hooks are configured to:

1. Validate commit message format
2. Check for documentation updates when needed
3. Run code formatting (Prettier)
4. Run linting (ESLint)

Commit-msg hooks validate:

1. Commit message follows convention
2. Type is valid
3. Subject length ≤ 72 characters

## Automated Tools

### Changelog Generation

The project uses conventional commits to automatically generate changelogs. Run:

```bash
npm run changelog
```

### Documentation Validation

Check documentation consistency:

```bash
npm run docs:validate
```

### Commit Helper

Use interactive commit message builder:

```bash
npm run commit
```

## Best Practices

1. **Write Clear Subjects**: Someone should understand the change from the subject alone
2. **Reference Issues**: Always link to related issues or PRs
3. **Separate Concerns**: Don't mix documentation updates with code changes
4. **Update Timestamps**: Always update "Last Updated" in documentation files
5. **Review Before Commit**: Use `git diff --cached` to review changes

## Common Pitfalls to Avoid

❌ **Vague messages**: "Update files" or "Fix stuff"
❌ **Mixed changes**: Documentation and code in same commit
❌ **Missing references**: Not linking to related issues
❌ **Incorrect type**: Using `feat` for bug fixes
❌ **Long subjects**: Exceeding 72 characters

## Template for New Contributors

```
# For your first commit, use this template:

<type>(<scope>): <short description>

# Explain what changed and why

# Reference any issues:
# Closes #<issue-number>
# Related to #<issue-number>

# If there are breaking changes:
# BREAKING CHANGE: <description>
```

## Enforcement

These conventions are enforced by:

1. Git hooks (pre-commit and commit-msg)
2. CI/CD pipeline checks
3. Code review requirements
4. Automated documentation validation

## Updating This Document

To update these conventions:

1. Make changes to this file
2. Update any related scripts or hooks
3. Commit with: `docs(config): update commit conventions`
4. Notify all contributors of changes

---

_Last Updated: 2026-03-21_  
_Document Version: 1.0_
