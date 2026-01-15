# Quickstart Prompt

You are helping set up a new Kiro Studio project. This is a comprehensive web-based platform for spec-driven development with Kiro CLI.

## Project Overview

Kiro Studio provides six integrated modules:
1. **Spec Builder** - AI-powered EARS requirements generation
2. **Property Test Designer** - Visual property-based test creation
3. **Dev Journal** - Auto-generate DEVLOG from git commits
4. **Context Manager** - Smart file selection and token optimization
5. **Session Replay** - Record and replay development sessions
6. **Dashboard** - Central hub with project health metrics

## Technology Stack

- Frontend: Next.js 14+, React 18+, TypeScript, TailwindCSS
- Backend: Node.js 20+, Express, TypeScript
- Database: SQLite with better-sqlite3
- Testing: Vitest, fast-check, Playwright

## Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys (OPENAI_API_KEY required)
   ```

3. **Initialize Database**
   ```bash
   npm run db:migrate
   ```

4. **Start Development**
   ```bash
   npm run dev
   # Frontend: http://localhost:3000
   # Backend: http://localhost:3001
   ```

## Next Steps

- Review the spec: `.kiro/specs/kiro-studio/`
- Check tasks: `.kiro/specs/kiro-studio/tasks.md`
- Read getting started: `.kiro/GETTING_STARTED.md`
- Update DEVLOG.md as you work

## Development Workflow

1. Use `@prime` to load context
2. Use `@plan-feature` for planning
3. Use `@execute` to implement tasks
4. Use `@code-review` for quality checks
5. Update DEVLOG.md regularly

Ready to build something amazing! 🚀
