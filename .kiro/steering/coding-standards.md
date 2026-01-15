---
inclusion: always
---

# Coding Standards: Kiro Studio

## TypeScript Standards

### General Rules
- Use TypeScript strict mode
- Prefer `interface` over `type` for object shapes
- Use `type` for unions, intersections, and utility types
- Always define return types for functions
- Avoid `any` - use `unknown` if type is truly unknown

### Naming Conventions
- **Files**: kebab-case (e.g., `spec-builder.tsx`, `llm-service.ts`)
- **Components**: PascalCase (e.g., `SpecBuilder`, `PropertyDesigner`)
- **Functions**: camelCase (e.g., `validateEARS`, `generateProperties`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_TOKEN_LIMIT`, `DEFAULT_FRAMEWORK`)
- **Interfaces**: PascalCase with descriptive names (e.g., `Requirement`, `ValidationStatus`)

### Code Organization
```typescript
// 1. Imports (grouped: external, internal, types)
import React from 'react';
import { useQuery } from '@tanstack/react-query';

import { SpecService } from '@/lib/services/spec-service';

import type { Requirement } from '@/types';

// 2. Types/Interfaces
interface Props {
  // ...
}

// 3. Constants
const MAX_RETRIES = 3;

// 4. Component/Function
export function MyComponent({ prop }: Props) {
  // ...
}
```

## React/Next.js Standards

### Component Structure
- Use functional components with hooks
- Prefer server components by default (Next.js App Router)
- Use `'use client'` directive only when necessary
- Keep components small and focused (< 200 lines)
- Extract complex logic into custom hooks

### File Structure
```typescript
'use client'; // Only if needed

import { useState } from 'react';

interface ComponentProps {
  // Props definition
}

export function Component({ prop }: ComponentProps) {
  // 1. Hooks
  const [state, setState] = useState();
  
  // 2. Event handlers
  const handleClick = () => {
    // ...
  };
  
  // 3. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

### Styling
- Use TailwindCSS utility classes
- Use Shadcn/ui components for common UI elements
- Keep custom CSS minimal
- Use CSS modules for component-specific styles if needed

## Backend Standards

### API Routes
- Use RESTful conventions
- Return consistent response format
- Include proper error handling
- Use TypeScript for request/response types

```typescript
// Response format
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ErrorResponse;
}

interface ErrorResponse {
  code: string;
  message: string;
  details?: any;
}
```

### Service Layer
- Keep services focused on single responsibility
- Use dependency injection where appropriate
- Return typed results, not raw data
- Handle errors at service level

```typescript
class SpecService {
  async parseRequirements(text: string): Promise<Result<Requirement[], Error>> {
    try {
      // Implementation
      return { success: true, data: requirements };
    } catch (error) {
      return { success: false, error };
    }
  }
}
```

## Testing Standards

### Unit Tests
- Test file naming: `*.test.ts` or `*.test.tsx`
- Use descriptive test names: `it('should validate EARS pattern when given valid criterion', ...)`
- Follow AAA pattern: Arrange, Act, Assert
- Mock external dependencies
- Aim for 80%+ code coverage

```typescript
describe('EARSValidator', () => {
  it('should validate ubiquitous pattern correctly', () => {
    // Arrange
    const criterion = 'THE System SHALL respond within 200ms';
    
    // Act
    const result = validator.validate(criterion);
    
    // Assert
    expect(result.isValid).toBe(true);
    expect(result.pattern).toBe('ubiquitous');
  });
});
```

### Property-Based Tests
- Test file naming: `*.property.test.ts`
- Run minimum 100 iterations per property
- Tag with feature and property reference
- Use smart generators that constrain to valid input space

```typescript
describe('Feature: kiro-studio, Property 1: EARS Validation Consistency', () => {
  it('should maintain validation through parse-format cycle', () => {
    fc.assert(
      fc.property(
        fc.string(),
        (text) => {
          const validation = validator.validate(text);
          if (validation.isValid) {
            const reformatted = formatter.format(text);
            const revalidation = validator.validate(reformatted);
            expect(revalidation.pattern).toBe(validation.pattern);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

## Error Handling

### Frontend
- Use error boundaries for component errors
- Display user-friendly error messages
- Provide actionable suggestions
- Log errors for debugging

### Backend
- Use structured error objects
- Return appropriate HTTP status codes
- Include error codes for client handling
- Log errors with context

```typescript
class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
  }
}
```

## Git Commit Standards

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples
```
feat(spec-builder): add EARS validation with real-time feedback

Implemented EARS pattern validator that checks requirements
against all six patterns and provides inline error messages.

Validates: Requirements 1.2, 1.3
```

## Documentation Standards

### Code Comments
- Use JSDoc for functions and classes
- Explain WHY, not WHAT
- Keep comments up-to-date
- Remove commented-out code

```typescript
/**
 * Validates acceptance criterion against EARS patterns.
 * 
 * @param criterion - The acceptance criterion text to validate
 * @returns Validation result with pattern type and any errors
 * 
 * @example
 * const result = validateEARS('THE System SHALL respond');
 * if (result.isValid) {
 *   console.log(`Valid ${result.pattern} pattern`);
 * }
 */
function validateEARS(criterion: string): ValidationResult {
  // Implementation
}
```

### README Updates
- Keep README.md current with features
- Update setup instructions as needed
- Document environment variables
- Include troubleshooting section

### DEVLOG Updates
- Update after completing major tasks
- Document key decisions and rationale
- Record challenges and solutions
- Note milestones and achievements

## Performance Guidelines

- Lazy load components when appropriate
- Use React.memo for expensive components
- Implement pagination for large lists
- Debounce user input handlers
- Use database indexes for common queries
- Cache LLM responses when possible

## Security Guidelines

- Validate all user input
- Sanitize data before database insertion
- Use parameterized queries (SQLite prepared statements)
- Don't commit secrets or API keys
- Use environment variables for configuration
- Implement rate limiting for API endpoints
