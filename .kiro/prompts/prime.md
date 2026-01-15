# Prime Context Prompt

Load comprehensive context about the Kiro Studio project to understand the codebase and current state.

## Project Context

**Name**: Kiro Studio  
**Purpose**: Complete Spec-Driven Development Platform for Kiro CLI  
**Status**: In Development (Hackathon Project)

## Architecture Overview

### Frontend (Next.js 14+)
- **Location**: `frontend/`
- **Structure**: App Router with TypeScript
- **Styling**: TailwindCSS + Shadcn/ui
- **State**: Zustand for global state, React Query for server state

### Backend (Express)
- **Location**: `backend/`
- **API**: RESTful endpoints at `/api/*`
- **Database**: SQLite with better-sqlite3
- **Services**: Modular service layer for business logic

### Key Directories
- `.kiro/specs/kiro-studio/` - Requirements, design, tasks
- `frontend/app/` - Next.js pages
- `frontend/components/` - React components
- `frontend/lib/` - Utilities and services
- `backend/routes/` - API routes
- `backend/services/` - Business logic
- `backend/db/` - Database layer
- `tests/` - Unit, property, and E2E tests

## Current Implementation Status

Check `DEVLOG.md` for the latest progress and `.kiro/specs/kiro-studio/tasks.md` for task status.

## Key Files to Review

1. **Specification**: `.kiro/specs/kiro-studio/requirements.md`
2. **Design**: `.kiro/specs/kiro-studio/design.md`
3. **Tasks**: `.kiro/specs/kiro-studio/tasks.md`
4. **Types**: `frontend/types/index.ts`
5. **Standards**: `.kiro/steering/coding-standards.md`

## Development Guidelines

- Follow TypeScript strict mode
- Use EARS patterns for requirements
- Write property-based tests for universal behaviors
- Update DEVLOG.md after major changes
- Follow git commit conventions from coding-standards.md

## Modules

1. **Spec Builder** - Convert natural language to EARS requirements
2. **Property Test Designer** - Visual PBT creation with code generation
3. **Dev Journal** - Auto-generate DEVLOG from git activity
4. **Context Manager** - Optimize file selection for Kiro CLI
5. **Session Replay** - Record and replay development sessions
6. **Dashboard** - Project overview and health metrics

Context loaded! Ready to assist with development.
