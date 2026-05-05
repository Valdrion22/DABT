# Database Schema Documentation

## Overview

DABT uses PostgreSQL 15 via Supabase with advanced features including Row-Level Security (RLS), table partitioning, and real-time subscriptions. The schema is designed for multi-tenancy, audit compliance, and high performance.

## Schema Design Principles

1. **Multi-Tenancy**: Every table includes `school_id` for data isolation
2. **Audit Trail**: Comprehensive logging of all sensitive operations
3. **Performance**: Strategic indexing, partitioning for scale
4. **Data Integrity**: Foreign keys, check constraints, triggers
5. **Security**: RLS policies on all tables, SECURITY DEFINER functions

## Core Tables

### Users & Authentication

#### `users`
Primary user table for all system users.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  email TEXT UNIQUE NOT NULL,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  role user_role NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TYPE user_role AS ENUM (
  'admin',
  'principal',
  'vice_principal',
  'teacher',
  'attendance_officer',
  'health_officer',
  'student_affairs',
  'activities_specialist',
  'absence_officer',
  'student',
  'parent'
);
```

**Indexes:**
- `idx_users_school_id` on `(school_id)`
- `idx_users_email` on `(email)`
- `idx_users_role_school` on `(role, school_id) WHERE is_active = true`

**RLS Policies:**
- Users can read other users in their school
- Only admins can modify user records
- Students/parents have limited visibility

**Key Relationships:**
- `school_id` → `schools.id`
- Referenced by: `attendance_logs`, `behavior_incidents`, `exit_requests`

---

#### `user_login_tokens`
Temporary tokens for QR code-based authentication.

```sql
CREATE TABLE user_login_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Purpose**: Enable QR code login without password entry  
**Lifecycle**: 5-minute expiry, single-use  
**Security**: Token hashed, rate-limited generation

---

### Schools

#### `schools`
Multi-school support with configuration.

```sql
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  timezone TEXT DEFAULT 'Asia/Muscat',
  academic_year TEXT NOT NULL,
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Settings JSONB Structure:**
```json
{
  "attendance": {
    "grace_period_minutes": 15,
    "auto_mark_absent": true
  },
  "behavior": {
    "require_approval": true,
    "notification_threshold": 3
  },
  "exits": {
    "max_duration_minutes": 60,
    "require_health_card": false
  }
}
```

---

### Students

#### `students`
Student records with demographic and academic information.

```sql
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id),
  student_number TEXT UNIQUE NOT NULL,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  grade INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 12),
  section TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female')),
  guardian_phone TEXT,
  guardian_email TEXT,
  medical_notes TEXT,
  risk_level TEXT DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Indexes:**
- `idx_students_school_grade_section` on `(school_id, grade, section)`
- `idx_students_number` on `(student_number)`
- `idx_students_risk_level` on `(risk_level) WHERE risk_level != 'low'`

**Constraints:**
- `validate_student_grade`: Ensures grade is within school's supported range
- Unique `(school_id, student_number)`

**RLS Policies:**
- Teachers see students in their assigned classes
- Attendance officers see all students in school
- Students see only their own record

---

### Attendance

#### `attendance_logs`
**Partitioned table** for scalability (partitioned by month).

```sql
CREATE TABLE attendance_logs (
  id UUID DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  scanned_by UUID REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('present', 'late', 'absent', 'excused')),
  period INTEGER CHECK (period BETWEEN 1 AND 8),
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (id, scanned_at)
) PARTITION BY RANGE (scanned_at);
```

**Partitions:**
```sql
-- Monthly partitions for performance
CREATE TABLE attendance_logs_2026_05 PARTITION OF attendance_logs
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
```

**Indexes (per partition):**
- `idx_attendance_school_date` on `(school_id, scanned_at)`
- `idx_attendance_student` on `(student_id, scanned_at DESC)`
- `idx_attendance_status` on `(status) WHERE status != 'present'`

**Why Partitioned:**
- 10M+ records per year
- Query performance (partition pruning)
- Easier archival (drop old partitions)

---

#### `attendance_audit_log`
Immutable audit trail for attendance modifications.

```sql
CREATE TABLE attendance_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_record_id UUID NOT NULL,
  school_id UUID NOT NULL REFERENCES schools(id),
  changed_by_user_id UUID NOT NULL REFERENCES users(id),
  old_status TEXT,
  new_status TEXT,
  old_period INTEGER,
  new_period INTEGER,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Purpose**: Compliance, dispute resolution, security audits  
**Retention**: Permanent (legal requirement)  
**Access**: Leadership roles only

---

#### `teacher_pickups`
Tracks when teachers pick up students from class.

```sql
CREATE TABLE teacher_pickups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  picked_up_by UUID NOT NULL REFERENCES users(id),
  picked_up_at TIMESTAMPTZ DEFAULT now(),
  returned_at TIMESTAMPTZ,
  reason TEXT,
  notes TEXT
);
```

**Use Case**: Teacher requests student during class  
**Workflow**: Pick up → Activity → Return  
**Reporting**: Track time out of class

---

### Behavior Tracking

#### `behavior_incidents`
Positive and negative behavior logging.

```sql
CREATE TABLE behavior_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  reported_by UUID NOT NULL REFERENCES users(id),
  incident_type TEXT NOT NULL CHECK (incident_type IN ('positive', 'negative')),
  category TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('minor', 'moderate', 'severe')),
  description TEXT NOT NULL,
  action_taken TEXT,
  requires_followup BOOLEAN DEFAULT false,
  parent_notified BOOLEAN DEFAULT false,
  incident_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Categories:**
- Positive: academic_excellence, good_behavior, leadership, participation
- Negative: tardiness, disruption, disrespect, academic_dishonesty, violence

**Indexes:**
- `idx_behavior_student_date` on `(student_id, incident_date DESC)`
- `idx_behavior_school_type` on `(school_id, incident_type, incident_date)`
- `idx_behavior_followup` on `(requires_followup) WHERE requires_followup = true`

**Triggers:**
- `notify_student_affairs_behavior`: Auto-notify on severe incidents
- `update_behavior_incidents_updated_at`: Timestamp maintenance

---

### Exit Management

#### `exit_requests`
Student exit pass system with approval workflow.

```sql
CREATE TABLE exit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  requested_by UUID NOT NULL REFERENCES users(id),
  exit_type TEXT NOT NULL CHECK (exit_type IN ('bathroom', 'nurse', 'office', 'early_dismissal', 'other')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'completed', 'cancelled')),
  exit_time TIMESTAMPTZ,
  return_time TIMESTAMPTZ,
  duration_minutes INTEGER,
  reason TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  health_card_id UUID REFERENCES health_cards(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Workflow:**
1. Teacher requests exit for student
2. System checks health card permissions (if applicable)
3. Auto-approve or require manual approval
4. Student exits (timestamp recorded)
5. Student returns (duration calculated)

**Business Rules:**
- Bathroom exits: Max 1 per period per student
- Health card holders: Extended duration allowed
- Early dismissal: Requires principal approval

**Indexes:**
- `idx_exit_student_status` on `(student_id, status, created_at DESC)`
- `idx_exit_school_date` on `(school_id, exit_time)`
- `idx_exit_pending` on `(status) WHERE status = 'pending'`

---

### Health Management

#### `health_cards`
Medical conditions and special permissions.

```sql
CREATE TABLE health_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  condition_ar TEXT NOT NULL,
  condition_en TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')),
  requires_medication BOOLEAN DEFAULT false,
  medication_details TEXT,
  emergency_contact TEXT,
  emergency_phone TEXT,
  special_permissions JSONB DEFAULT '{}',
  valid_from DATE NOT NULL,
  valid_until DATE,
  is_active BOOLEAN DEFAULT true,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Special Permissions JSONB:**
```json
{
  "extended_bathroom_time": true,
  "frequent_nurse_visits": true,
  "early_dismissal_allowed": true,
  "physical_activity_restrictions": ["running", "contact_sports"],
  "dietary_restrictions": ["nuts", "dairy"]
}
```

**Use Cases:**
- Chronic conditions (diabetes, asthma)
- Temporary injuries
- Dietary restrictions
- Activity limitations

---

### Guardian Consent

#### `guardian_consents`
Digital consent forms with GDPR compliance.

```sql
CREATE TABLE guardian_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  student_id INTEGER NOT NULL REFERENCES students(id),
  consent_type TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'granted', 'denied', 'revoked')),
  granted_by TEXT,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  ip_address INET,
  user_agent TEXT,
  signature_data TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

**Consent Types:**
- photo_video: Photography/videography
- field_trips: Off-campus activities
- medical_treatment: Emergency medical care
- data_sharing: Third-party data sharing
- online_learning: Digital platform usage

**Audit Trail:**
- IP address and user agent logged
- Digital signature captured
- Revocation history maintained
- Compliance reporting available

---

### Class Scheduling

#### `class_sessions`
Teacher-class assignments for access control.

```sql
CREATE TABLE class_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id),
  teacher_id UUID NOT NULL REFERENCES users(id),
  grade INTEGER NOT NULL,
  section TEXT NOT NULL,
  subject TEXT,
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
  period INTEGER CHECK (period BETWEEN 1 AND 8),
  start_time TIME,
  end_time TIME,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Purpose**: Defines teacher-class relationships for RBAC  
**Access Control**: Teachers can request students from ANY class they teach at ANY time  
**Not Time-Bound**: Assignment grants permanent access (within academic year)

**Indexes:**
- `idx_class_sessions_teacher` on `(teacher_id, is_active)`
- `idx_class_sessions_schedule` on `(school_id, day_of_week, period)`

---

## Views

### `teachers`
Filtered view of users with teacher role.

```sql
CREATE VIEW teachers AS
SELECT 
  id, school_id, email, full_name_ar, full_name_en,
  role, is_active, created_at, updated_at
FROM users
WHERE role IN ('teacher', 'admin', 'principal', 'vice_principal');
```

**Security**: SECURITY DEFINER (allows teachers to see colleagues)  
**Use Case**: Teacher selection dropdowns, collaboration features

---

### `students_teacher_view`
Students visible to teachers based on class assignments.

```sql
CREATE VIEW students_teacher_view AS
SELECT DISTINCT
  s.id, s.school_id, s.student_number,
  s.full_name_ar, s.full_name_en,
  s.grade, s.section, s.risk_level
FROM students s
JOIN class_sessions cs ON 
  s.school_id = cs.school_id AND
  s.grade = cs.grade AND
  s.section = cs.section
WHERE cs.teacher_id = auth.uid() AND cs.is_active = true;
```

**Security**: SECURITY DEFINER (bypasses RLS for teacher access)  
**Access Control**: Based on `class_sessions` assignments

---

### `teacher_class_access`
Summary of teacher-class relationships.

```sql
CREATE VIEW teacher_class_access AS
SELECT DISTINCT
  cs.school_id,
  cs.teacher_id,
  cs.grade,
  cs.section,
  u.full_name_ar as teacher_name_ar,
  u.full_name_en as teacher_name_en,
  COUNT(DISTINCT cs.id) as total_periods_per_week
FROM class_sessions cs
JOIN users u ON cs.teacher_id = u.id
WHERE cs.is_active = true
GROUP BY cs.school_id, cs.teacher_id, cs.grade, cs.section, 
         u.full_name_ar, u.full_name_en;
```

**Use Case**: Access control reporting, admin dashboards

---

### `consent_compliance_report`
GDPR compliance reporting.

```sql
CREATE VIEW consent_compliance_report AS
SELECT 
  s.school_id,
  s.grade,
  s.section,
  COUNT(*) as total_students,
  COUNT(gc.id) FILTER (WHERE gc.status = 'granted') as consents_granted,
  COUNT(gc.id) FILTER (WHERE gc.status = 'pending') as consents_pending,
  COUNT(gc.id) FILTER (WHERE gc.status = 'denied') as consents_denied
FROM students s
LEFT JOIN guardian_consents gc ON s.id = gc.student_id
GROUP BY s.school_id, s.grade, s.section;
```

**Security**: SECURITY DEFINER (leadership access only)  
**Purpose**: Legal compliance, parent communication tracking

---

### `health_card_permissions`
Active health cards with permissions.

```sql
CREATE VIEW health_card_permissions AS
SELECT 
  hc.id, hc.school_id, hc.student_id,
  s.full_name_ar, s.full_name_en,
  hc.condition_ar, hc.condition_en,
  hc.severity, hc.special_permissions,
  hc.valid_from, hc.valid_until
FROM health_cards hc
JOIN students s ON hc.student_id = s.id
WHERE hc.is_active = true
  AND hc.valid_from <= CURRENT_DATE
  AND (hc.valid_until IS NULL OR hc.valid_until >= CURRENT_DATE);
```

**Security**: SECURITY DEFINER (teachers need access for safety)  
**Use Case**: Exit request validation, emergency response

---

## Functions

### Authentication

#### `generate_user_login_token(user_id UUID, expiry_minutes INTEGER)`
Creates temporary login token for QR code auth.

```sql
CREATE FUNCTION generate_user_login_token(
  p_user_id UUID,
  p_expiry_minutes INTEGER DEFAULT 5
) RETURNS TEXT
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_token TEXT;
BEGIN
  v_token := encode(gen_random_bytes(32), 'base64');
  
  INSERT INTO user_login_tokens (user_id, token, expires_at)
  VALUES (p_user_id, v_token, now() + (p_expiry_minutes || ' minutes')::INTERVAL);
  
  RETURN v_token;
END;
$$ LANGUAGE plpgsql;
```

**Security**: Rate-limited (5 tokens per user per hour)  
**Expiry**: 5 minutes default  
**Single-Use**: Token invalidated after use

---

### Access Control

#### `is_staff_in_school(user_id UUID)`
Checks if user is staff member in their school.

```sql
CREATE FUNCTION is_staff_in_school(p_user_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = p_user_id
      AND role IN ('admin', 'principal', 'vice_principal', 'teacher', 
                   'attendance_officer', 'health_officer', 'student_affairs')
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql;
```

---

### Business Logic

#### `check_last_period_bathroom_access(student_id INT, period INT, school_id UUID)`
Enforces "one bathroom break per period" rule.

```sql
CREATE FUNCTION check_last_period_bathroom_access(
  p_student_id INTEGER,
  p_period INTEGER,
  p_school_id UUID
) RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1 FROM exit_requests
    WHERE student_id = p_student_id
      AND school_id = p_school_id
      AND exit_type = 'bathroom'
      AND DATE(created_at) = CURRENT_DATE
      AND EXTRACT(HOUR FROM created_at) = (
        SELECT start_time FROM class_sessions
        WHERE school_id = p_school_id AND period = p_period
        LIMIT 1
      )
  );
END;
$$ LANGUAGE plpgsql;
```

---

#### `get_exit_duration_with_health_card(student_id INT, exit_type UUID, default_minutes INT)`
Calculates allowed exit duration considering health card.

```sql
CREATE FUNCTION get_exit_duration_with_health_card(
  p_student_id INTEGER,
  p_exit_type TEXT,
  p_default_minutes INTEGER
) RETURNS INTEGER
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_health_card JSONB;
  v_duration INTEGER;
BEGIN
  SELECT special_permissions INTO v_health_card
  FROM health_cards
  WHERE student_id = p_student_id
    AND is_active = true
    AND valid_from <= CURRENT_DATE
    AND (valid_until IS NULL OR valid_until >= CURRENT_DATE)
  LIMIT 1;
  
  IF v_health_card IS NOT NULL AND 
     (v_health_card->>'extended_bathroom_time')::BOOLEAN = true THEN
    v_duration := p_default_minutes * 2;
  ELSE
    v_duration := p_default_minutes;
  END IF;
  
  RETURN v_duration;
END;
$$ LANGUAGE plpgsql;
```

---

## Triggers

### Audit Logging

#### `log_consent_change()`
Automatically logs consent status changes.

```sql
CREATE TRIGGER consent_change_audit
  AFTER UPDATE OF status ON guardian_consents
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION log_consent_change();
```

---

### Notifications

#### `notify_student_affairs_behavior()`
Sends real-time notification on severe behavior incidents.

```sql
CREATE TRIGGER behavior_notification
  AFTER INSERT ON behavior_incidents
  FOR EACH ROW
  WHEN (NEW.severity = 'severe')
  EXECUTE FUNCTION notify_student_affairs_behavior();
```

---

### Timestamp Maintenance

#### `update_updated_at()`
Automatically updates `updated_at` column.

```sql
CREATE TRIGGER update_timestamp
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

---

## Indexes Strategy

### Composite Indexes
Optimized for common query patterns:

```sql
-- Multi-column indexes for frequent joins
CREATE INDEX idx_attendance_school_student_date 
  ON attendance_logs(school_id, student_id, scanned_at DESC);

-- Covering indexes for dashboard queries
CREATE INDEX idx_behavior_dashboard 
  ON behavior_incidents(school_id, incident_date DESC, incident_type)
  INCLUDE (student_id, severity);
```

### Partial Indexes
Reduce index size for filtered queries:

```sql
-- Only index active records
CREATE INDEX idx_students_active 
  ON students(school_id, grade, section)
  WHERE is_active = true;

-- Only index pending requests
CREATE INDEX idx_exit_pending 
  ON exit_requests(school_id, created_at DESC)
  WHERE status = 'pending';
```

---

## Row-Level Security (RLS)

### Policy Examples

#### Students Table
```sql
-- Teachers see students in their classes
CREATE POLICY "Teachers see assigned students"
  ON students FOR SELECT
  USING (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
    AND (grade, section) IN (
      SELECT grade, section FROM class_sessions
      WHERE teacher_id = auth.uid() AND is_active = true
    )
  );

-- Attendance officers see all students in school
CREATE POLICY "Attendance officers see all students"
  ON students FOR SELECT
  USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() AND role = 'attendance_officer'
    )
  );
```

#### Attendance Logs
```sql
-- Users can only insert attendance for their school
CREATE POLICY "Insert own school attendance"
  ON attendance_logs FOR INSERT
  WITH CHECK (
    school_id IN (SELECT school_id FROM users WHERE id = auth.uid())
  );

-- Only leadership can modify attendance
CREATE POLICY "Leadership can update attendance"
  ON attendance_logs FOR UPDATE
  USING (
    school_id IN (
      SELECT school_id FROM users
      WHERE id = auth.uid() 
        AND role IN ('admin', 'principal', 'vice_principal', 'attendance_officer')
    )
  );
```

---

## Performance Considerations

### Query Optimization

1. **Use Indexes**: All foreign keys and common filters indexed
2. **Partition Pruning**: Date-based queries leverage partitioning
3. **Materialized Views**: Pre-computed analytics refreshed hourly
4. **Connection Pooling**: PgBouncer for connection reuse
5. **Query Planning**: EXPLAIN ANALYZE for all critical queries

### Scaling Strategy

1. **Vertical**: Increase database resources (CPU, RAM)
2. **Horizontal**: Read replicas for analytics (Turso)
3. **Partitioning**: Time-based partitioning for large tables
4. **Archival**: Move old data to cold storage (S3)

---

## Backup & Recovery

### Backup Schedule
- **Full Backup**: Daily at 2 AM UTC
- **Incremental**: Every 6 hours
- **Point-in-Time Recovery**: 7-day window
- **Retention**: 30 days for full backups

### Recovery Procedures
1. **Data Corruption**: Point-in-time recovery
2. **Accidental Deletion**: Restore from backup
3. **Schema Changes**: Migration rollback
4. **Disaster Recovery**: Geo-redundant backups

---

## Migration Strategy

### Version Control
All schema changes tracked in `supabase/migrations/`:

```
20260505_security_hardening_complete.sql
20260505_attendance_audit_log_v2.sql
20260505_attendance_review_teacher_pickups_and_indexes.sql
```

### Deployment Process
1. Test migration in staging
2. Generate rollback script
3. Apply during maintenance window
4. Verify data integrity
5. Monitor performance

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-05  
**Schema Version**: 2.0  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
