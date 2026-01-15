# Design Document

## Overview

Kiro Studio is a full-stack web application built with Next.js (React) for the frontend and Node.js/Express for the backend. The architecture follows a modular design where each major feature (Spec Builder, Property Test Designer, Dev Journal, Context Manager, Session Replay, Dashboard) is implemented as a self-contained module with clear interfaces. The system integrates deeply with the Kiro CLI ecosystem by reading and writing files in the standard `.kiro/` directory structure, monitoring git repositories, and providing AI-powered assistance throughout the development workflow.

The application uses a hybrid data persistence strategy: file-based storage for Kiro-compatible artifacts (specs, steering files, DEVLOG) and SQLite for application-specific state (UI preferences, session data, analytics). This approach ensures seamless integration with existing Kiro workflows while providing the performance benefits of a database for complex queries and real-time updates.

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Client)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Next.js Frontend (React)                    │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐        │  │
│  │  │ Spec   │ │Property│ │DevLog  │ │Context │        │  │
│  │  │Builder │ │Designer│ │        │ │Manager │        │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘        │  │
│  │  ┌────────┐ ┌────────┐                               │  │
│  │  │Session │ │Dashboard│                              │  │
│  │  │Replay  │ │        │                               │  │
│  │  └────────┘ └────────┘                               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/WebSocket
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  Backend Server (Node.js)                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Express API Layer                        │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐        │  │
│  │  │ Spec   │ │Property│ │DevLog  │ │Context │        │  │
│  │  │Service │ │Service │ │Service │ │Service │        │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘        │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐                   │  │
│  │  │Session │ │  Git   │ │  LLM   │                   │  │
│  │  │Service │ │Service │ │Service │                   │  │
│  │  └────────┘ └────────┘ └────────┘                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Data Access Layer                           │  │
│  │  ┌────────────┐  ┌────────────┐                      │  │
│  │  │  SQLite    │  │File System │                      │  │
│  │  │  Database  │  │  Watcher   │                      │  │
│  │  └────────────┘  └────────────┘                      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    File System                               │
│  .kiro/specs/          .kiro/steering/      DEVLOG.md       │
│  .git/                 src/                 tests/          │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- Next.js 14+ (App Router)
- React 18+
- TypeScript
- TailwindCSS for styling
- Shadcn/ui for component library
- React Query for data fetching
- Zustand for state management
- Monaco Editor for code editing
- Mermaid for diagram rendering

**Backend:**
- Node.js 20+
- Express.js
- TypeScript
- SQLite with better-sqlite3
- Chokidar for file watching
- Simple-git for git operations
- OpenAI SDK (configurable for other LLM providers)

**Development:**
- Vitest for unit testing
- Fast-check for property-based testing
- Playwright for E2E testing
- ESLint + Prettier for code quality

## Components and Interfaces

### Frontend Components

#### 1. Spec Builder Module

**Components:**
- `SpecBuilderPage`: Main page component
- `RequirementEditor`: Rich text editor with EARS syntax highlighting
- `EARSValidator`: Real-time validation display
- `PropertyGenerator`: AI-powered property suggestion interface
- `SpecExporter`: Export dialog with format options
- `GlossaryManager`: Glossary term editor

**Key Interfaces:**
```typescript
interface Requirement {
  id: string;
  title: string;
  userStory: string;
  acceptanceCriteria: AcceptanceCriterion[];
  glossaryTerms: string[];
}

interface AcceptanceCriterion {
  id: string;
  text: string;
  earsPattern: 'ubiquitous' | 'event-driven' | 'state-driven' | 'unwanted' | 'optional' | 'complex';
  validationStatus: ValidationStatus;
}

interface ValidationStatus {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}
```

#### 2. Property Test Designer Module

**Components:**
- `PropertyDesignerPage`: Main page component
- `PropertyPatternSelector`: Visual pattern selection interface
- `GeneratorBuilder`: Drag-and-drop generator designer
- `CodePreview`: Live code generation preview
- `CounterExampleVisualizer`: Failed test visualization
- `FrameworkSelector`: Testing framework selection

**Key Interfaces:**
```typescript
interface Property {
  id: string;
  name: string;
  pattern: PropertyPattern;
  description: string;
  requirementRefs: string[];
  generator: GeneratorConfig;
  framework: 'fast-check' | 'hypothesis' | 'quickcheck';
}

type PropertyPattern = 
  | 'invariant'
  | 'round-trip'
  | 'idempotence'
  | 'metamorphic'
  | 'model-based'
  | 'error-condition';

interface GeneratorConfig {
  type: string;
  constraints: Record<string, any>;
  distribution: 'uniform' | 'weighted' | 'custom';
}
```

#### 3. Dev Journal Module

**Components:**
- `DevJournalPage`: Main page component
- `TimelineView`: Visual timeline of development events
- `EntryEditor`: Rich text editor for manual entries
- `MilestoneMarker`: Milestone creation and editing
- `CommitIntegration`: Git commit display and categorization
- `ExportDialog`: DEVLOG export configuration

**Key Interfaces:**
```typescript
interface JournalEntry {
  id: string;
  timestamp: Date;
  type: 'commit' | 'manual' | 'milestone' | 'challenge';
  title: string;
  content: string;
  relatedCommits: string[];
  tags: string[];
}

interface Milestone {
  id: string;
  name: string;
  date: Date;
  description: string;
  achievements: string[];
}
```

#### 4. Context Manager Module

**Components:**
- `ContextManagerPage`: Main page component
- `FileRelevanceScorer`: File scoring and ranking display
- `TokenEstimator`: Token usage calculator and visualizer
- `SteeringRuleSuggester`: AI-powered steering rule generator
- `DependencyGraph`: Visual file dependency graph
- `PromptBuilder`: Custom prompt template creator

**Key Interfaces:**
```typescript
interface FileScore {
  path: string;
  relevanceScore: number;
  tokenCount: number;
  dependencies: string[];
  lastModified: Date;
}

interface ContextSet {
  id: string;
  name: string;
  files: string[];
  totalTokens: number;
  purpose: string;
}

interface SteeringRule {
  id: string;
  name: string;
  content: string;
  inclusion: 'always' | 'conditional' | 'manual';
  fileMatchPattern?: string;
}
```

#### 5. Session Replay Module

**Components:**
- `SessionReplayPage`: Main page component
- `SessionRecorder`: Recording controls and status
- `TimelineScrubber`: Playback timeline control
- `DiffViewer`: Code diff display at each step
- `AnnotationEditor`: Decision point annotation interface
- `TutorialGenerator`: Session-to-tutorial converter

**Key Interfaces:**
```typescript
interface Session {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  events: SessionEvent[];
  annotations: Annotation[];
}

interface SessionEvent {
  id: string;
  timestamp: Date;
  type: 'file-change' | 'command' | 'decision-point';
  data: any;
  diff?: FileDiff;
}

interface Annotation {
  id: string;
  eventId: string;
  content: string;
  type: 'explanation' | 'warning' | 'tip';
}
```

#### 6. Dashboard Module

**Components:**
- `DashboardPage`: Main page component
- `ProjectGrid`: Grid of active projects
- `ActivityFeed`: Recent activity stream
- `QuickActions`: Common action buttons
- `HealthMetrics`: Project health visualization
- `SearchBar`: Fuzzy search interface

**Key Interfaces:**
```typescript
interface Project {
  id: string;
  name: string;
  path: string;
  specs: Spec[];
  lastActivity: Date;
  health: ProjectHealth;
}

interface ProjectHealth {
  specCompleteness: number;
  testCoverage: number;
  documentationStatus: number;
  issues: HealthIssue[];
}

interface Activity {
  id: string;
  projectId: string;
  module: string;
  action: string;
  timestamp: Date;
  details: string;
}
```

### Backend Services

#### 1. Spec Service

**Responsibilities:**
- Parse and validate EARS requirements
- Generate correctness properties from acceptance criteria
- Export specifications to `.kiro/specs/` directory
- Import existing specifications

**Key Methods:**
```typescript
class SpecService {
  async parseRequirements(text: string): Promise<Requirement[]>
  async validateEARS(criterion: string): Promise<ValidationStatus>
  async generateProperties(criteria: AcceptanceCriterion[]): Promise<Property[]>
  async exportToFile(spec: Spec, path: string): Promise<void>
  async importFromFile(path: string): Promise<Spec>
}
```

#### 2. Property Service

**Responsibilities:**
- Generate test code for different frameworks
- Visualize counter-examples
- Maintain requirement traceability

**Key Methods:**
```typescript
class PropertyService {
  async generateTestCode(property: Property, framework: string): Promise<string>
  async visualizeCounterExample(example: any, property: Property): Promise<Visualization>
  async linkToRequirements(propertyId: string, requirementIds: string[]): Promise<void>
}
```

#### 3. DevLog Service

**Responsibilities:**
- Monitor git commits
- Generate timeline entries
- Export to DEVLOG.md

**Key Methods:**
```typescript
class DevLogService {
  async watchGitCommits(repoPath: string): Promise<void>
  async generateEntry(commit: Commit): Promise<JournalEntry>
  async exportToMarkdown(entries: JournalEntry[]): Promise<string>
}
```

#### 4. Context Service

**Responsibilities:**
- Analyze codebase for file relevance
- Calculate token usage
- Generate steering rules

**Key Methods:**
```typescript
class ContextService {
  async scoreFiles(projectPath: string, task: string): Promise<FileScore[]>
  async estimateTokens(files: string[]): Promise<number>
  async suggestSteeringRules(patterns: CodePattern[]): Promise<SteeringRule[]>
}
```

#### 5. Session Service

**Responsibilities:**
- Record development sessions
- Manage playback
- Generate tutorials

**Key Methods:**
```typescript
class SessionService {
  async startRecording(projectPath: string): Promise<string>
  async stopRecording(sessionId: string): Promise<Session>
  async getEvents(sessionId: string, timeRange: TimeRange): Promise<SessionEvent[]>
  async generateTutorial(sessionId: string): Promise<Tutorial>
}
```

#### 6. Git Service

**Responsibilities:**
- Monitor repository changes
- Extract commit metadata
- Analyze commit patterns

**Key Methods:**
```typescript
class GitService {
  async watchRepository(repoPath: string): Promise<void>
  async getCommitHistory(repoPath: string, limit: number): Promise<Commit[]>
  async analyzePatterns(commits: Commit[]): Promise<CommitPattern[]>
}
```

#### 7. LLM Service

**Responsibilities:**
- Interface with language models
- Generate requirements from natural language
- Suggest properties and optimizations

**Key Methods:**
```typescript
class LLMService {
  async generateRequirements(description: string): Promise<Requirement[]>
  async suggestProperties(criteria: AcceptanceCriterion[]): Promise<Property[]>
  async optimizeContext(files: FileScore[], task: string): Promise<string[]>
  async summarizeCommits(commits: Commit[]): Promise<string>
}
```

## Data Models

### Database Schema (SQLite)

```sql
-- Projects
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Specifications
CREATE TABLE specifications (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  feature_name TEXT NOT NULL,
  content TEXT NOT NULL,
  version INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Properties
CREATE TABLE properties (
  id TEXT PRIMARY KEY,
  spec_id TEXT NOT NULL,
  name TEXT NOT NULL,
  pattern TEXT NOT NULL,
  description TEXT,
  generator_config TEXT,
  framework TEXT NOT NULL,
  code TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (spec_id) REFERENCES specifications(id) ON DELETE CASCADE
);

-- Property-Requirement Links
CREATE TABLE property_requirements (
  property_id TEXT NOT NULL,
  requirement_ref TEXT NOT NULL,
  PRIMARY KEY (property_id, requirement_ref),
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Journal Entries
CREATE TABLE journal_entries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  timestamp DATETIME NOT NULL,
  metadata TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Sessions
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  status TEXT DEFAULT 'recording',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Session Events
CREATE TABLE session_events (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  type TEXT NOT NULL,
  timestamp DATETIME NOT NULL,
  data TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Context Sets
CREATE TABLE context_sets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  files TEXT NOT NULL,
  total_tokens INTEGER,
  purpose TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- User Preferences
CREATE TABLE user_preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### File System Structure

```
project-root/
├── .kiro/
│   ├── specs/
│   │   └── {feature-name}/
│   │       ├── requirements.md
│   │       ├── design.md
│   │       └── tasks.md
│   ├── steering/
│   │   └── *.md
│   └── prompts/
│       └── *.md
├── DEVLOG.md
├── README.md
└── .kiro-studio/
    └── database.sqlite
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system - essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: EARS Validation Consistency

*For any* acceptance criterion text, if the EARS validator marks it as valid for a specific pattern, then parsing and re-formatting that text should produce an equivalent criterion that also validates as the same pattern.

**Validates: Requirements 1.3**

### Property 2: Requirement Export-Import Round Trip

*For any* valid specification document, exporting it to a file and then importing that file should produce a specification with equivalent content and structure.

**Validates: Requirements 1.5, 1.6**

### Property 3: Property Code Generation Determinism

*For any* property design configuration, generating test code multiple times with the same framework should produce functionally equivalent code (modulo formatting and comments).

**Validates: Requirements 2.3**

### Property 4: Token Estimation Monotonicity

*For any* set of files, adding more files to the set should never decrease the total estimated token count.

**Validates: Requirements 4.2**

### Property 5: Context Set Minimality

*For any* context set that satisfies a task's requirements, removing any file from the set should either make it insufficient for the task or reduce the relevance score.

**Validates: Requirements 4.6**

### Property 6: Session Event Ordering

*For any* recorded session, the events should be strictly ordered by timestamp, and replaying events in that order should reconstruct the session state accurately.

**Validates: Requirements 5.1, 5.2**

### Property 7: Git Commit Extraction Completeness

*For any* git repository with N commits in a time range, the Dev Journal should extract exactly N journal entries for that time range.

**Validates: Requirements 3.1, 11.1, 11.2**

### Property 8: File System Sync Consistency

*For any* specification saved to the file system, reading it back immediately should yield the same content that was written.

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 9: Auto-Save Idempotence

*For any* document state, auto-saving it multiple times without changes should result in the same persisted state as saving it once.

**Validates: Requirements 10.1**

### Property 10: Property-Requirement Traceability

*For any* property linked to requirements, the generated test code should contain comments or annotations that reference all linked requirement IDs.

**Validates: Requirements 2.5, 12.1**

### Property 11: Steering Rule File Format Compliance

*For any* steering rule generated by the system, the exported file should be parseable by Kiro CLI without errors.

**Validates: Requirements 7.2**

### Property 12: Dashboard Activity Aggregation

*For any* time range, the total number of activities shown in the dashboard should equal the sum of activities from all individual modules in that time range.

**Validates: Requirements 6.2**

## Error Handling

### Error Categories

1. **Validation Errors**: Invalid EARS syntax, INCOSE violations, malformed specifications
2. **File System Errors**: Permission denied, file not found, directory creation failures
3. **Git Errors**: Repository not found, merge conflicts, authentication failures
4. **LLM Errors**: API rate limits, network failures, invalid responses
5. **Database Errors**: Connection failures, constraint violations, query errors
6. **Session Errors**: Recording failures, corrupted session data, playback errors

### Error Handling Strategy

**Frontend:**
- Display user-friendly error messages with actionable suggestions
- Implement retry logic for transient failures
- Provide fallback UI states for degraded functionality
- Log errors to console for debugging

**Backend:**
- Use structured error objects with error codes and context
- Implement circuit breakers for external service calls
- Log errors with appropriate severity levels
- Return consistent error response format

**Error Response Format:**
```typescript
interface ErrorResponse {
  code: string;
  message: string;
  details?: any;
  suggestions?: string[];
  timestamp: Date;
}
```

### Specific Error Scenarios

1. **File Write Conflicts**: Prompt user to choose between overwrite, merge, or cancel
2. **LLM API Failures**: Fall back to cached suggestions or manual input
3. **Git Repository Issues**: Provide manual git command suggestions
4. **Database Corruption**: Implement automatic backup restoration
5. **Invalid Specifications**: Highlight specific violations with fix suggestions

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples, edge cases, and error conditions for individual functions and components. Focus areas include:

- EARS pattern validation logic
- File path manipulation and normalization
- Token counting algorithms
- Git commit parsing
- Database query correctness
- UI component rendering

**Example Unit Tests:**
- Test EARS validator with known valid/invalid patterns
- Test file path resolution with various OS path formats
- Test token estimation with empty, small, and large files
- Test commit message parsing with different formats
- Test database migrations and schema changes

### Property-Based Testing

Property tests will verify universal properties across all inputs using fast-check for JavaScript/TypeScript. Each property test will run a minimum of 100 iterations and be tagged with references to design properties.

**Test Configuration:**
```typescript
// Example property test structure
describe('Feature: kiro-studio, Property 1: EARS Validation Consistency', () => {
  it('should maintain validation consistency through parse-format cycle', () => {
    fc.assert(
      fc.property(
        fc.string(), // Generate random criterion text
        (criterionText) => {
          const validation = earsValidator.validate(criterionText);
          if (validation.isValid) {
            const reformatted = earsFormatter.format(criterionText);
            const revalidation = earsValidator.validate(reformatted);
            expect(revalidation.isValid).toBe(true);
            expect(revalidation.pattern).toBe(validation.pattern);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Property Test Coverage:**
- All 12 correctness properties defined above
- Each property implemented as a separate test
- Smart generators that constrain inputs to valid domains
- Counter-example logging for debugging failures

### Integration Testing

Integration tests will verify interactions between components:

- Frontend-backend API communication
- File system read/write operations
- Git repository monitoring
- Database transactions
- LLM service integration

### End-to-End Testing

E2E tests using Playwright will verify complete user workflows:

- Create a new specification from natural language
- Design and generate a property-based test
- Record and replay a development session
- Export DEVLOG and verify format
- Import existing Kiro specifications

### Testing Tools and Frameworks

- **Unit Tests**: Vitest
- **Property Tests**: fast-check
- **Integration Tests**: Vitest with test containers
- **E2E Tests**: Playwright
- **Coverage**: c8 (target: 80% line coverage)
- **Mocking**: Vitest mocks for external services

### Continuous Testing

- Run unit and property tests on every commit
- Run integration tests on pull requests
- Run E2E tests nightly
- Monitor test execution time and optimize slow tests
- Track flaky tests and fix root causes
