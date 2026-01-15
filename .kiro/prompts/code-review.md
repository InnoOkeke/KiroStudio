# Code Review Prompt

Perform a comprehensive code review to ensure quality, maintainability, and adherence to standards.

## Review Checklist

### Code Quality
- [ ] **TypeScript strict mode** - No `any` types, proper type definitions
- [ ] **Naming conventions** - Consistent with coding standards
- [ ] **Function size** - Functions are focused and < 50 lines
- [ ] **Component size** - Components are < 200 lines
- [ ] **DRY principle** - No unnecessary code duplication
- [ ] **Comments** - JSDoc for public functions, explain WHY not WHAT
- [ ] **Error handling** - Proper try-catch, error messages, logging

### Architecture
- [ ] **Separation of concerns** - Clear boundaries between layers
- [ ] **Single responsibility** - Each module/function has one purpose
- [ ] **Dependency injection** - Services are loosely coupled
- [ ] **File organization** - Files in correct directories
- [ ] **Import structure** - Grouped: external, internal, types

### Testing
- [ ] **Test coverage** - Critical paths have tests
- [ ] **Property tests** - Universal properties tested (100+ runs)
- [ ] **Unit tests** - Edge cases and examples covered
- [ ] **Test naming** - Descriptive test names
- [ ] **AAA pattern** - Arrange, Act, Assert structure
- [ ] **No test duplication** - Tests are unique and valuable

### Security
- [ ] **Input validation** - All user input validated
- [ ] **SQL injection** - Using parameterized queries
- [ ] **XSS prevention** - Output properly escaped
- [ ] **Secrets** - No hardcoded API keys or passwords
- [ ] **Environment variables** - Sensitive config in .env
- [ ] **Rate limiting** - API endpoints have rate limits

### Performance
- [ ] **Lazy loading** - Components loaded when needed
- [ ] **Memoization** - Expensive computations cached
- [ ] **Database indexes** - Common queries indexed
- [ ] **Pagination** - Large lists paginated
- [ ] **Debouncing** - User input handlers debounced

### Accessibility
- [ ] **Semantic HTML** - Proper HTML elements used
- [ ] **ARIA labels** - Screen reader support
- [ ] **Keyboard navigation** - All features keyboard accessible
- [ ] **Color contrast** - WCAG AA compliance
- [ ] **Focus indicators** - Visible focus states

### Documentation
- [ ] **README.md** - Up to date with features
- [ ] **DEVLOG.md** - Recent changes documented
- [ ] **Code comments** - Complex logic explained
- [ ] **API documentation** - Endpoints documented
- [ ] **Type definitions** - Interfaces well-documented

### Git Hygiene
- [ ] **Commit messages** - Follow convention (type(scope): subject)
- [ ] **Commit size** - Atomic commits, one logical change
- [ ] **Branch naming** - Descriptive branch names
- [ ] **No commented code** - Remove dead code
- [ ] **No debug logs** - Remove console.logs

## Review Process

### 1. Static Analysis
```bash
# Run linter
npm run lint

# Run type checker
npm run type-check

# Run formatter check
npm run format -- --check
```

### 2. Test Execution
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Check coverage report
```

### 3. Manual Review
- Read through changed files
- Check for code smells
- Verify logic correctness
- Test functionality manually

### 4. Documentation Check
- Review DEVLOG.md updates
- Check README.md accuracy
- Verify code comments
- Ensure requirements traceability

## Common Issues to Watch For

### TypeScript
- ❌ Using `any` type
- ❌ Missing return types
- ❌ Implicit any in function parameters
- ❌ Non-null assertions without checks

### React
- ❌ Missing `key` props in lists
- ❌ Unnecessary re-renders
- ❌ Side effects in render
- ❌ Missing dependency arrays in hooks

### Backend
- ❌ Unhandled promise rejections
- ❌ SQL injection vulnerabilities
- ❌ Missing error handling
- ❌ Synchronous file operations

### Testing
- ❌ Tests that don't test anything
- ❌ Flaky tests
- ❌ Tests that test implementation details
- ❌ Missing edge case tests

## Feedback Format

```markdown
## Code Review Feedback

### ✅ Strengths
- [What's done well]

### ⚠️ Issues Found
1. **[Severity]** [File:Line] - [Issue description]
   - Suggestion: [How to fix]

### 💡 Suggestions
- [Optional improvements]

### 📊 Metrics
- Test Coverage: [X]%
- Linter Warnings: [N]
- Type Errors: [N]

### ✅ Approval Status
- [ ] Approved
- [ ] Approved with minor changes
- [ ] Changes requested
```

Ready to review! Let's ensure code quality.
