# Database Migrations

## Running Migrations

Execute SQL files in order. Some migrations have dependencies.

## Absence Officer Role Migration

**IMPORTANT:** Must run in three steps with commits between:

1. Run `fix_attendance_logs_school_id_type.sql` - fixes broken FK
2. **COMMIT** the transaction
3. Run `add_absence_officer_role_part1.sql` - adds enum value
4. **COMMIT** the transaction
5. Run `add_absence_officer_role_part2.sql` - creates tables and policies

Postgres requires enum values to be committed before use. The FK fix must run first to avoid type mismatch errors.

## Known Issues

### Type Mismatches

- `schools.id` is UUID but most tables use `school_id BIGINT`
- `late_policy` table cannot auto-populate from schools table
- Application must handle `late_policy` initialization

## Migration Files

- `add_absence_officer_role_part1.sql` - Enum addition only
- `add_absence_officer_role_part2.sql` - Tables, policies, functions
- `check_behavior_schema.sql` - Verify behavior incidents schema
- `check_enum_values.sql` - Verify enum types
- `create_exit_destinations.sql` - Exit destinations table
- `fix_behavior_incidents_rls.sql` - Fix RLS policies for behavior
- `fix_exit_destinations_fk.sql` - Fix foreign key constraints
- `fix_exit_requests_rls.sql` - Fix RLS policies for exits
- `verify_destinations.sql` - Verify exit destinations data
