# Plan Feature Prompt

Help plan a new feature or module for Kiro Studio following the spec-driven development methodology.

## Planning Process

### 1. Requirements Gathering
- Define user story: "As a [role], I want [feature], so that [benefit]"
- List acceptance criteria using EARS patterns:
  - Ubiquitous: THE [System] SHALL [response]
  - Event-driven: WHEN [trigger], THE [System] SHALL [response]
  - State-driven: WHILE [condition], THE [System] SHALL [response]
  - Unwanted: IF [condition], THEN THE [System] SHALL [response]
  - Optional: WHERE [option], THE [System] SHALL [response]
  - Complex: Combination of above
- Ensure INCOSE compliance (clear, testable, no vague terms)

### 2. Design Considerations
- Architecture: How does it fit into existing structure?
- Components: What new components are needed?
- Data Models: What data structures are required?
- APIs: What endpoints or services are needed?
- Integration: How does it integrate with other modules?

### 3. Correctness Properties
- Identify universal properties that should hold
- Consider common patterns:
  - Invariants (properties preserved after operations)
  - Round-trip (operation + inverse = identity)
  - Idempotence (f(x) = f(f(x)))
  - Metamorphic (relationships between inputs/outputs)
  - Error conditions (invalid inputs handled correctly)

### 4. Implementation Tasks
- Break down into discrete, testable steps
- Include property-based tests as sub-tasks
- Reference specific requirements
- Ensure incremental progress

## Template

```markdown
# Feature: [Feature Name]

## User Story
As a [role], I want [feature], so that [benefit]

## Acceptance Criteria
1. WHEN [trigger], THE [System] SHALL [response]
2. THE [System] SHALL [response]
[... more criteria ...]

## Design Notes
- Architecture: [How it fits]
- Components: [What's needed]
- Data Models: [Structures required]
- APIs: [Endpoints needed]

## Correctness Properties
1. Property: [Description]
   - For any [input], [property should hold]
   - Validates: [Requirement reference]

## Implementation Tasks
- [ ] Task 1: [Description]
  - Sub-task details
  - Requirements: [X.Y]
- [ ] Task 2: Write property test
  - Property: [Number and description]
  - Validates: [Requirements]
```

## Guidelines

- Keep requirements clear and testable
- Design for modularity and reusability
- Write properties before implementation
- Break tasks into small, manageable pieces
- Reference requirements throughout

Ready to plan your feature!
