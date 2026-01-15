# Execute Task Prompt

Execute a specific task from the implementation plan systematically and thoroughly.

## Execution Guidelines

### Before Starting
1. **Read the task** from `.kiro/specs/kiro-studio/tasks.md`
2. **Review requirements** that the task addresses
3. **Check design** for implementation guidance
4. **Load context** with relevant files

### During Implementation
1. **Mark task as in progress** using task status tool
2. **Write code** following coding standards
3. **Write tests** as you go (don't leave to end)
4. **Verify functionality** with manual testing if needed
5. **Run tests** to ensure everything passes

### Code Quality
- Follow TypeScript strict mode
- Use proper naming conventions (kebab-case files, PascalCase components)
- Add JSDoc comments for functions
- Handle errors appropriately
- Keep functions focused and small

### Testing Requirements
- **Unit tests**: Specific examples and edge cases
- **Property tests**: Universal properties (100+ iterations)
- **Tag property tests**: Include feature and property reference
- **Run tests**: Ensure all tests pass before completing

### After Completion
1. **Mark task as complete** using task status tool
2. **Update DEVLOG.md** with:
   - What was implemented
   - Key decisions made
   - Challenges encountered
   - Solutions applied
3. **Commit changes** with descriptive message:
   ```
   <type>(<scope>): <subject>
   
   <body>
   
   Validates: Requirements X.Y
   ```

## Task Execution Checklist

- [ ] Task marked as in progress
- [ ] Requirements reviewed
- [ ] Design consulted
- [ ] Code implemented
- [ ] Tests written (unit and/or property)
- [ ] Tests passing
- [ ] Code follows standards
- [ ] DEVLOG.md updated
- [ ] Changes committed
- [ ] Task marked as complete

## Common Task Types

### Implementation Tasks
- Create new files/components
- Implement services or utilities
- Add API endpoints
- Integrate with external services

### Testing Tasks
- Write property-based tests
- Write unit tests
- Write integration tests
- Write E2E tests

### Documentation Tasks
- Update README.md
- Update DEVLOG.md
- Add code comments
- Create user guides

## Property Test Template

```typescript
describe('Feature: kiro-studio, Property N: [Property Name]', () => {
  it('should [property description]', () => {
    fc.assert(
      fc.property(
        fc.[generator](), // Smart generator
        (input) => {
          // Arrange
          // Act
          // Assert
          expect(result).to[matcher]();
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

## Remember

- **One task at a time** - Focus on current task only
- **Test as you go** - Don't leave testing to end
- **Document decisions** - Update DEVLOG.md
- **Follow standards** - Check `.kiro/steering/coding-standards.md`
- **Ask for help** - If stuck, ask for clarification

Ready to execute! Let's build something great.
