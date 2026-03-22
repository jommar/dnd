# Documentation Update Guide

## Overview

This guide defines when and how to update project documentation. Consistent documentation is critical for project maintainability, onboarding new contributors, and ensuring all stakeholders have accurate information.

## Documentation Files Overview

| File                     | Purpose                                      | Primary Maintainer | Update Frequency                    |
| ------------------------ | -------------------------------------------- | ------------------ | ----------------------------------- |
| `README.md`              | Project overview, quick start, tech stack    | All contributors   | When major changes occur            |
| `PROJECT_PLAN.md`        | Feature tracking, progress dashboard, phases | Project lead       | Weekly or per feature completion    |
| `TECHNICAL_SPEC.md`      | Technical specifications, API docs, schema   | Technical lead     | When APIs or architecture change    |
| `SETUP_GUIDE.md`         | Setup instructions, troubleshooting          | DevOps lead        | When environment or setup changes   |
| `FEATURE_BACKLOG.md`     | User stories, acceptance criteria            | Product owner      | When features are added/prioritized |
| `COMMIT_CONVENTIONS.md`  | Git commit standards                         | All contributors   | When workflow changes               |
| `DOCUMENTATION_GUIDE.md` | This file - documentation standards          | Documentation lead | When processes change               |

## When Documentation MUST Be Updated

### 1. **New Feature Implementation**

**Trigger**: Completing a feature from the backlog
**Files to update**:

- `FEATURE_BACKLOG.md` - Update status from 🟢 to ✅
- `PROJECT_PLAN.md` - Update feature status and progress dashboard
- `README.md` - Update feature list if significant
- `TECHNICAL_SPEC.md` - Add API endpoints or component specs

**Example workflow**:

1. Complete feature implementation
2. Update `FEATURE_BACKLOG.md` with completion notes
3. Update `PROJECT_PLAN.md` status and progress %
4. Update `TECHNICAL_SPEC.md` with new API documentation
5. Commit with: `docs(plan): update documentation for [feature-name]`

### 2. **API Changes**

**Trigger**: Adding, modifying, or removing API endpoints
**Files to update**:

- `TECHNICAL_SPEC.md` - Update API documentation section
- `SETUP_GUIDE.md` - Update examples if needed
- `README.md` - Update tech stack or features if significant

**Checklist**:

- [ ] Endpoint documentation (method, path, params)
- [ ] Request/response examples
- [ ] Authentication requirements
- [ ] Error responses
- [ ] Rate limiting information

### 3. **Database Schema Changes**

**Trigger**: Adding tables, modifying columns, changing relationships
**Files to update**:

- `TECHNICAL_SPEC.md` - Update database schema section
- `SETUP_GUIDE.md` - Update migration instructions if needed

**Checklist**:

- [ ] Table definitions with columns
- [ ] Relationships and foreign keys
- [ ] Indexes and constraints
- [ ] Migration steps if manual intervention needed

### 4. **Environment Configuration Changes**

**Trigger**: Adding/removing environment variables, changing defaults
**Files to update**:

- `.env.example` - Add/remove variables with comments
- `SETUP_GUIDE.md` - Update environment configuration section
- `README.md` - Update prerequisites if needed

**Checklist**:

- [ ] Variable name and description
- [ ] Default value or example
- [ ] Required vs optional
- [ ] Security considerations

### 5. **Dependency Updates**

**Trigger**: Adding, removing, or updating major dependencies
**Files to update**:

- `README.md` - Update tech stack section
- `SETUP_GUIDE.md` - Update installation instructions
- `TECHNICAL_SPEC.md` - Update architecture if significant

**Checklist**:

- [ ] Version compatibility notes
- [ ] Installation/update instructions
- [ ] Breaking changes documentation
- [ ] Migration path if needed

### 6. **Architecture Changes**

**Trigger**: Major refactoring, changing patterns, adding new layers
**Files to update**:

- `TECHNICAL_SPEC.md` - Update architecture diagrams and descriptions
- `PROJECT_PLAN.md` - Update technical approach if significant
- `README.md` - Update project structure

## Documentation Update Checklist

### Before Starting Work

- [ ] Identify which documentation files will be affected
- [ ] Review existing documentation for context
- [ ] Note any dependencies between documentation files

### During Implementation

- [ ] Keep notes of changes that need documentation
- [ ] Update documentation incrementally if possible
- [ ] Test documentation examples against actual implementation

### Before Committing

- [ ] Verify all relevant documentation is updated
- [ ] Update "Last Updated" timestamps
- [ ] Check for broken links or references
- [ ] Ensure consistent formatting
- [ ] Validate markdown syntax
- [ ] Test any code examples or commands

### After Committing

- [ ] Verify documentation renders correctly
- [ ] Share updates with team if collaborative
- [ ] Update related issues or tickets

## Documentation Update Templates

### Feature Completion Template

```markdown
## [Feature Name]

### Status Update

- **Previous Status**: 🟡 In Progress
- **New Status**: ✅ Completed
- **Completion Date**: YYYY-MM-DD
- **Implemented By**: [Contributor Name]

### Changes Made

- [ ] Item 1
- [ ] Item 2
- [ ] Item 3

### Notes

- Any implementation details, decisions, or considerations
- Testing performed
- Known limitations or future improvements

### Related Documentation Updates

- [ ] `TECHNICAL_SPEC.md` - Updated API endpoints
- [ ] `SETUP_GUIDE.md` - Added configuration instructions
- [ ] `README.md` - Updated feature list
```

### API Endpoint Template

````markdown
### `[HTTP Method] /api/[endpoint-path]`

**Description**: [Brief description of endpoint purpose]

**Authentication**: [Required/Optional] [Type: JWT, OAuth, etc.]

**Request**:

```json
{
  "param1": "value1",
  "param2": 123
}
```
````

**Response**:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Responses**:

- `400 Bad Request` - Invalid parameters
- `401 Unauthorized` - Missing or invalid authentication
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

**Example Usage**:

```javascript
// Example code snippet
```

**Rate Limiting**: [Requests per minute/hour]

```

## Timestamp Updates

All documentation files must have accurate "Last Updated" timestamps. The format is:

```

_Last Updated: YYYY-MM-DD_  
_Document Version: X.Y_

````

**Rules**:
1. Update timestamp when ANY content changes
2. Increment version for significant changes (X.Y format)
3. Minor updates: Increment Y (1.0 → 1.1)
4. Major updates: Increment X (1.9 → 2.0)

## Documentation Quality Standards

### 1. Accuracy
- Documentation must match actual implementation
- Examples must be tested and working
- Version numbers must be correct
- Deprecated features must be marked

### 2. Clarity
- Use clear, concise language
- Avoid jargon without explanation
- Use consistent terminology
- Include examples for complex concepts

### 3. Completeness
- Cover all relevant aspects
- Include edge cases and error conditions
- Provide troubleshooting guidance
- Reference related documentation

### 4. Consistency
- Follow project writing style
- Use consistent formatting
- Maintain consistent structure across files
- Use same terminology throughout

### 5. Maintainability
- Modular documentation (easy to update parts)
- Clear separation of concerns
- Minimal duplication
- Easy to find and update

## Automated Documentation Checks

### Pre-commit Validation
The project includes pre-commit hooks that:
1. Check for documentation updates when code changes
2. Validate markdown syntax
3. Check for broken links
4. Ensure timestamps are updated

### Manual Validation Commands
```bash
# Check documentation consistency
npm run docs:validate

# Check for broken links
npm run docs:links

# Generate documentation coverage report
npm run docs:coverage

# Update all timestamps
npm run docs:timestamp
````

## Documentation Update Workflow

### For Individual Contributors

1. **Identify need**: Determine what documentation needs updating
2. **Make changes**: Update relevant documentation files
3. **Validate**: Run documentation validation scripts
4. **Commit**: Use appropriate commit type (`docs:`, `chore:`, etc.)
5. **Review**: If collaborative, request documentation review

### For Team Projects

1. **Create documentation ticket**: For significant updates
2. **Assign to documentation lead**: Or rotate responsibility
3. **Review in PR**: Documentation changes reviewed with code
4. **Merge and verify**: Ensure documentation renders correctly
5. **Notify team**: Share important documentation updates

## Common Documentation Pitfalls

### ❌ To Avoid

- **Outdated information**: Documentation doesn't match code
- **Missing updates**: Forgetting to update related files
- **Inconsistent formatting**: Different styles across files
- **Broken examples**: Code examples that don't work
- **Missing context**: Assuming too much reader knowledge

### ✅ Best Practices

- **Update as you go**: Don't leave documentation to the end
- **Test examples**: Verify all code examples work
- **Peer review**: Have others review documentation
- **Version control**: Track documentation changes in git
- **Regular audits**: Schedule periodic documentation reviews

## Documentation Review Process

### 1. Self-Review

Before submitting documentation changes:

- [ ] Read through entire updated section
- [ ] Test all examples and commands
- [ ] Check formatting and links
- [ ] Verify accuracy against implementation

### 2. Peer Review

For significant changes, request review:

- **Reviewer**: Another contributor or documentation lead
- **Focus**: Accuracy, clarity, completeness
- **Feedback**: Specific, constructive suggestions
- **Timeline**: Within 24-48 hours for urgent updates

### 3. Post-Merge Verification

After documentation is updated:

- [ ] Verify rendering in different viewers (GitHub, VS Code, etc.)
- [ ] Test search functionality for new content
- [ ] Update any external references or links

## Documentation Maintenance Schedule

### Daily

- Update documentation for completed work
- Fix any documentation errors discovered

### Weekly

- Review all documentation for consistency
- Update progress dashboards and statuses
- Check for outdated information

### Monthly

- Comprehensive documentation audit
- Update version numbers if needed
- Archive or deprecate old documentation
- Plan documentation improvements

### Quarterly

- Major documentation restructuring if needed
- Update architecture diagrams
- Review and update all examples
- Gather feedback from users/contributors

## Tools and Resources

### Markdown Tools

- **VS Code**: Built-in markdown preview
- **Markdown Lint**: Style checking
- **Prettier**: Formatting
- **Mermaid**: Diagrams and charts

### Validation Tools

- **markdown-link-check**: Find broken links
- **markdown-toc**: Generate table of contents
- **markdown-spellcheck**: Spelling and grammar

### Automation Scripts

See `package.json` for documentation-related npm scripts:

```bash
npm run docs:validate    # Comprehensive validation
npm run docs:links       # Check links
npm run docs:coverage    # Generate coverage report
npm run docs:timestamp   # Update timestamps
npm run docs:generate    # Generate documentation from source
```

## Getting Help

### Documentation Questions

- Check this guide first
- Review `COMMIT_CONVENTIONS.md` for git-related documentation
- Look at existing documentation examples
- Ask documentation lead or project maintainer

### Reporting Issues

- Create issue with label `documentation`
- Include specific file and section
- Describe the problem clearly
- Suggest fix if possible

### Requesting Improvements

- Create feature request with label `docs-improvement`
- Describe the improvement needed
- Explain the benefit
- Provide examples if possible

## Updating This Guide

To update this documentation guide:

1. Make changes to this file
2. Update version and timestamp
3. Commit with: `docs(guide): update documentation standards`
4. Notify all contributors of changes
5. Update any related scripts or tools

---

_Last Updated: 2026-03-21_  
_Document Version: 1.0_
