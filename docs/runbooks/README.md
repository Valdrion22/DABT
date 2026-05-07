# Runbooks

Operational checklists kept short, terse, and current. If you can't act on a
line during an incident, that line is wrong - rewrite it.

- [Deployment checklist](deployment-checklist.md) - gates every release.
- [Incident response](incident-response.md) - what to do when the school day
  is on fire.

## Conventions

- Every runbook owns its acceptance criteria. "Did this go green?" must be
  answerable in one command or one screenshot.
- Don't paste secrets. Reference where the secret lives, not its value.
- When a runbook step changes, update the runbook in the same PR as the code
  change.
