# Schema Hardening Implementation Plan

**Created:** 2026-04-28
**Status:** Ready for execution

## Overview

Comprehensive schema fixes addressing 18 identified weaknesses across critical issues, design problems, performance risks, and security concerns.

## Execution Order

**Phase 1: Non-Breaking Additions** (safe, no downtime)
- Add timestamps
- Add indexes
- Add audit columns

**Phase 2: Constraints & Validation** (may fail if bad data exists)
- Add foreign keys
- Add CHECK constraints
- Validate data integrity

**Phase 3: Structural Changes** (requires app updates)
- Normalize arrays to junction tables
- Add partitioning
- Consolidate identity system

**Phase 4: Security Hardening** (requires KMS setup)
- Encrypt PII
- Add access logging
- Implement key rotation

## Migration Files

1. `001_add_timestamps_and_soft_delete.sql` - Phase 1
2. `002_add_performance_indexes.sql` - Phase 1
3. `003_add_foreign_key_constraints.sql` - Phase 2
4. `004_add_check_constraints.sql` - Phase 2
5. `005_normalize_subjects_junction.sql` - Phase 3
6. `006_partition_timeseries_tables.sql` - Phase 3
7. `007_add_materialized_views.sql` - Phase 3
8. `008_disable_unnecessary_realtime.sql` - Phase 1
9. `009_consolidate_identity_system.sql` - Phase 3 (BREAKING)
10. `010_encrypt_pii_fields.sql` - Phase 4 (requires KMS)

## Rollback Strategy

Each migration includes:
- Validation queries to check before/after
- Rollback SQL in comments
- Data backup recommendations

## Testing Checklist

- [ ] Run on dev database first
- [ ] Verify FK constraints don't fail
- [ ] Check query performance before/after
- [ ] Test app functionality after each phase
- [ ] Monitor realtime subscription count
- [ ] Verify RLS policies still work

## Risk Assessment

**Low Risk:** Phases 1, 2
**Medium Risk:** Phase 3 (app code changes needed)
**High Risk:** Phase 4 (requires infrastructure)

## Timeline

- Phase 1: 1 day (can run immediately)
- Phase 2: 2 days (need data validation)
- Phase 3: 1 week (app refactoring)
- Phase 4: 2 weeks (KMS setup + migration)

---

**Next Step:** Review plan, then execute Phase 1 migrations.
