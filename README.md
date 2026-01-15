# Kiro Studio

**The Complete Spec-Driven Development Platform for Kiro CLI**

Kiro Studio is a comprehensive web-based platform that enhances the entire spec-driven development lifecycle for Kiro CLI users. It unifies specification creation, property-based test design, development documentation, context management, and session replay into a single cohesive platform.

## 🎯 Overview

Kiro Studio provides six integrated modules:

1. **Spec Builder** - Convert natural language to EARS-compliant requirements with AI assistance
2. **Property Test Designer** - Visual property-based test creation with code generation
3. **Dev Journal** - Auto-generate DEVLOG from git commits and manual entries
4. **Context Manager** - Smart file selection and token optimization for Kiro CLI
5. **Session Replay** - Record and replay development sessions for learning and tutorials
6. **Dashboard** - Central hub for all projects with health metrics and quick actions

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Kiro CLI installed
- Git repository initialized

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd kiro-studio

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Initialize database
npm run db:migrate

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

## 📖 Features

### Spec Builder
- Natural language to EARS requirements conversion
- Real-time INCOSE compliance validation
- AI-powered correctness property generation
- Export/import Kiro-compatible specifications

### Property Test Designer
- Visual property pattern selection (invariants, round-trips, metamorphic, etc.)
- Drag-and-drop test data generator designer
- Multi-framework code generation (fast-check, Hypothesis, QuickCheck)
- Counter-example visualization for failed tests

### Dev Journal
- Automatic timeline generation from git commits
- Rich text editor for manual entries
- Milestone tracking and visualization
- One-click DEVLOG.md export

### Context Manager
- AI-powered file relevance scoring
- Token usage estimation and optimization
- Steering rule generation from code patterns
- Visual dependency graph

### Session Replay
- Record file changes and terminal commands
- Timeline scrubbing and playback controls
- Code diff visualization at decision points
- Tutorial generation from sessions

### Dashboard
- Project overview with health metrics
- Activity feed from all modules
- Fuzzy search across projects
- Quick actions and keyboard shortcuts

## 🏗️ Architecture

Kiro Studio is built with:

- **Frontend**: Next.js 14+ (App Router), React 18+, TypeScript, TailwindCSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: SQLite with better-sqlite3
- **Testing**: Vitest (unit), fast-check (property-based), Playwright (E2E)

## 📁 Project Structure

```
kiro-studio/
├── .kiro/                    # Kiro CLI configuration
│   ├── specs/                # Feature specifications
│   │   └── kiro-studio/      # This project's spec
│   ├── steering/             # Steering files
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
└── README.md                 # This file
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run unit tests
npm run test:unit

# Run property-based tests
npm run test:property

# Run E2E tests
npm run test:e2e

# Run tests with coverage
npm run test:coverage
```

## 📝 Development Workflow

1. **Load Context**: Use `@prime` to understand the codebase
2. **Plan Features**: Use `@plan-feature` for comprehensive planning
3. **Implement**: Use `@execute` to build features systematically
4. **Review**: Use `@code-review` to maintain code quality
5. **Document**: Update DEVLOG.md as you work

## 🎓 Documentation

- [Requirements](.kiro/specs/kiro-studio/requirements.md) - Detailed requirements with EARS patterns
- [Design](.kiro/specs/kiro-studio/design.md) - Architecture and design decisions
- [Tasks](.kiro/specs/kiro-studio/tasks.md) - Implementation task list
- [DEVLOG](DEVLOG.md) - Development timeline and decisions

## 🤝 Contributing

This project was built for the Dynamous Kiro Hackathon. Contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🏆 Hackathon Submission

This project demonstrates:
- **Deep Kiro CLI Integration**: Reads/writes `.kiro/` directory, integrates with Kiro workflows
- **Comprehensive Documentation**: Spec-driven development with complete requirements and design
- **Innovation**: Visual property-based testing designer, AI-powered spec generation
- **Real-world Value**: Solves actual pain points in spec-driven development

## 🙏 Acknowledgments

- Built with [Kiro CLI](https://kiro.dev)
- Template from [Dynamous Kiro Hackathon](https://github.com/coleam00/dynamous-kiro-hackathon)
- Inspired by the spec-driven development methodology

---

**Built with ❤️ using Kiro CLI**
