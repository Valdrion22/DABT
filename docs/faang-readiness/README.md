# Dabt FAANG-Readiness Program

This folder is the implementation dossier for raising Dabt to a production-grade engineering bar. It is written for AI agents and engineers who may not have the original planning conversation.

The goal is not to claim "FAANG level" in docs. The goal is to make the repository prove it through automated checks, reliable workflows, security controls, observability, and polished user experience.

## Start Here

Read these files in order:

1. [00-agent-brief.md](00-agent-brief.md)
2. [01-current-state.md](01-current-state.md)
3. [02-definition-of-faang-ready.md](02-definition-of-faang-ready.md)
4. [03-roadmap.md](03-roadmap.md)
5. [04-quality-gates.md](04-quality-gates.md)
6. [05-stabilization-backlog.md](05-stabilization-backlog.md)
7. [06-testing-strategy.md](06-testing-strategy.md)
8. [07-security-enterprise-hardening.md](07-security-enterprise-hardening.md)
9. [08-observability-operations.md](08-observability-operations.md)
10. [09-product-ux-polish.md](09-product-ux-polish.md)
11. [10-workflow-hardening.md](10-workflow-hardening.md)
12. [11-acceptance-scorecard.md](11-acceptance-scorecard.md)

## Scope

The first hardening pass focuses on the highest-risk school workflows:

- Authentication and role switching
- Attendance
- Exits
- Behavior records
- Scanner flows
- Dashboards
- Supabase access, RLS, service-role safety
- Build, typecheck, lint, test, CI, security, and operational readiness

Low-risk marketing/static pages can be polished later after the core app is stable.

## Non-Negotiable Rule

Do not treat a successful `next build` as proof of quality until TypeScript build errors are no longer ignored. The current app can build while skipping type validation, so the truthful gates are `typecheck`, `lint`, `test`, and then `build`.

## Working Agreement For AI Agents

- Do not rewrite the app in one pass.
- Do not delete user changes unless explicitly asked.
- Fix the gates first, then add coverage, then polish.
- Prefer small PR-sized changes.
- Every change should move one scorecard item from red to green.
- Update this folder when a decision changes.
