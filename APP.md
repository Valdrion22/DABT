# APP.md

Main guidance file for AI assistants (Kiro, Cursor, ChatGPT, Claude) working with DABT v2 codebase.

## Quick Reference

**Project:** Digital Attendance & Behavior Tracking system for Omani schools  
**Stack:** Next.js 15, React 19, TypeScript, Supabase, Tailwind  
**Language:** Bilingual (Arabic RTL + English)

## Documentation Structure

Core documentation split into focused modules. Load only what you need:

### Essential (Load First)
- **#[[file:.ai-docs/01-overview.md]]** - Project overview, features, tech stack
- **#[[file:.ai-docs/02-architecture.md]]** - Architecture decisions, patterns, API structure
- **#[[file:.ai-docs/03-directory-structure.md]]** - File organization, where things live

### Development
- **#[[file:.ai-docs/04-commands.md]]** - npm scripts, testing, building
- **#[[file:.ai-docs/05-environment.md]]** - Environment variables, local setup
- **#[[file:.ai-docs/06-patterns.md]]** - Code patterns, conventions, best practices

### Implementation
- **#[[file:.ai-docs/07-adding-features.md]]** - How to add features, API endpoints, components
- **#[[file:.ai-docs/08-testing.md]]** - Testing strategy, running tests
- **#[[file:.ai-docs/09-deployment.md]]** - Production deployment checklist

### Reference
- **#[[file:.ai-docs/10-troubleshooting.md]]** - Common issues, workarounds
- **#[[file:.ai-docs/11-external-docs.md]]** - Links to detailed feature docs

## Quick Start for AI

1. Read `01-overview.md` for context
2. Read `02-architecture.md` for design decisions
3. Load specific module based on task:
   - Adding feature? → `07-adding-features.md`
   - Fixing bug? → `10-troubleshooting.md`
   - Writing tests? → `08-testing.md`
   - Deployment? → `09-deployment.md`

## File Reference Syntax

Files use `#[[file:path]]` syntax for cross-references. AI tools supporting this syntax (Kiro, Cursor with MCP) will auto-load referenced files when needed.

---

**Last Updated:** 2026-05-02  
**Maintained by:** Development team
