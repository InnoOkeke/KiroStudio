// Common API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ErrorResponse;
}

export interface ErrorResponse {
  code: string;
  message: string;
  details?: any;
}

// Spec Builder Types
export interface Requirement {
  id: string;
  title: string;
  userStory: string;
  acceptanceCriteria: AcceptanceCriterion[];
  glossaryTerms: string[];
}

export interface AcceptanceCriterion {
  id: string;
  text: string;
  earsPattern: EARSPattern;
  validationStatus: ValidationStatus;
}

export type EARSPattern =
  | 'ubiquitous'
  | 'event-driven'
  | 'state-driven'
  | 'unwanted'
  | 'optional'
  | 'complex';

export interface ValidationStatus {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  message: string;
  suggestion?: string;
}

export interface ValidationWarning {
  code: string;
  message: string;
}

// Property Test Designer Types
export interface Property {
  id: string;
  name: string;
  pattern: PropertyPattern;
  description: string;
  requirementRefs: string[];
  generator: GeneratorConfig;
  framework: TestFramework;
}

export type PropertyPattern =
  | 'invariant'
  | 'round-trip'
  | 'idempotence'
  | 'metamorphic'
  | 'model-based'
  | 'error-condition';

export type TestFramework = 'fast-check' | 'hypothesis' | 'quickcheck';

export interface GeneratorConfig {
  type: string;
  constraints: Record<string, any>;
  distribution: 'uniform' | 'weighted' | 'custom';
}

// Dev Journal Types
export interface JournalEntry {
  id: string;
  timestamp: Date;
  type: 'commit' | 'manual' | 'milestone' | 'challenge';
  title: string;
  content: string;
  relatedCommits: string[];
  tags: string[];
}

export interface Milestone {
  id: string;
  name: string;
  date: Date;
  description: string;
  achievements: string[];
}

// Context Manager Types
export interface FileScore {
  path: string;
  relevanceScore: number;
  tokenCount: number;
  dependencies: string[];
  lastModified: Date;
}

export interface ContextSet {
  id: string;
  name: string;
  files: string[];
  totalTokens: number;
  purpose: string;
}

export interface SteeringRule {
  id: string;
  name: string;
  content: string;
  inclusion: 'always' | 'conditional' | 'manual';
  fileMatchPattern?: string;
}

// Session Replay Types
export interface Session {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  events: SessionEvent[];
  annotations: Annotation[];
}

export interface SessionEvent {
  id: string;
  timestamp: Date;
  type: 'file-change' | 'command' | 'decision-point';
  data: any;
  diff?: FileDiff;
}

export interface FileDiff {
  path: string;
  before: string;
  after: string;
  additions: number;
  deletions: number;
}

export interface Annotation {
  id: string;
  eventId: string;
  content: string;
  type: 'explanation' | 'warning' | 'tip';
}

// Dashboard Types
export interface Project {
  id: string;
  name: string;
  path: string;
  specs: Spec[];
  lastActivity: Date;
  health: ProjectHealth;
}

export interface Spec {
  id: string;
  featureName: string;
  content: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectHealth {
  specCompleteness: number;
  testCoverage: number;
  documentationStatus: number;
  issues: HealthIssue[];
}

export interface HealthIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  location?: string;
}

export interface Activity {
  id: string;
  projectId: string;
  module: string;
  action: string;
  timestamp: Date;
  details: string;
}
