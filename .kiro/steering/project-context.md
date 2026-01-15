---
inclusion: always
---

# Project Context: Kiro Studio

## Project Overview

Kiro Studio is a comprehensive web-based platform for spec-driven development with Kiro CLI. It's being built for the Dynamous Kiro Hackathon.

## Core Purpose

Enhance the entire spec-driven development lifecycle by providing:
1. AI-powered specification creation (EARS-compliant)
2. Visual property-based test design
3. Automated development documentation
4. Intelligent context management
5. Session recording and replay
6. Unified project dashboard

## Technology Stack

- **Frontend**: Next.js 14+ (App Router), React 18+, TypeScript, TailwindCSS, Shadcn/ui
- **Backend**: Node.js 20+, Express, TypeScript
- **Database**: SQLite with better-sqlite3
- **Testing**: Vitest (unit), fast-check (property-based), Playwright (E2E)
- **Tools**: Chokidar (file watching), simple-git (git operations), OpenAI SDK (LLM)

## Project Structure

```
kiro-studio/
├── .kiro/                    # Kiro CLI configuration
│   ├── specs/                # Feature specifications
│   ├── steering/             # Steering files (this file)
│   └── prompts/              # Custom prompts
├── frontend/                 # Next.js frontend
│   ├── app/                  # App router pages
│   ├── components/           # React components
│   └── lib/                  # Utilities and services
├── backend/                  # Express backend
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   └── db/                   # Database layer
├── tests/                    # Test files
├── DEVLOG.md                 # Development log
└── README.md                 # Project documentation
```

## Key Design Principles

1. **Kiro Integration First**: Deep integration with `.kiro/` directory structure
2. **Spec-Driven Development**: Follow requirements → design → tasks workflow
3. **Property-Based Testing**: Universal properties validated across all inputs
4. **Incremental Development**: Build in small, testable increments
5. **Documentation as Code**: Auto-generate documentation from development activity

## Important Files

- **Spec**: `.kiro/specs/kiro-studio/` (requirements.md, design.md, tasks.md)
- **DEVLOG**: `DEVLOG.md` (development timeline and decisions)
- **README**: `README.md` (project overview and setup)

## Development Workflow

1. Load context with `@prime`
2. Plan features with `@plan-feature`
3. Execute tasks with `@execute`
4. Review code with `@code-review`
5. Update DEVLOG.md regularly

## Hackathon Criteria

Remember to optimize for:
- **Application Quality** (40 points): Build something useful and polished
- **Kiro CLI Usage** (20 points): Deep integration with Kiro workflows
- **Documentation** (20 points): Comprehensive README and DEVLOG
- **Innovation** (15 points): Unique features like visual PBT designer
- **Presentation** (5 points): Clear demo and explanation
