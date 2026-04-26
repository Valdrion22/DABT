# Project System - High Priority Feature

System for managing school projects where students work outside class under supervision. Students get exit cards allowing them to leave class during project work times.

## Overview

Some students work on school projects (science fair, library assistant, office helper, etc.) and need to exit class regularly. Exit cards give them permission to leave during specific times without standard approval process.

## Use Cases

### 1. School Projects
- Science fair projects
- Art exhibitions
- School newspaper
- Technology club projects
- Sports team training

### 2. School Service Roles
- Library assistants
- Office helpers
- IT support students
- Student council members
- Peer tutors

### 3. External Programs
- Internships
- Community service
- Special education programs
- Gifted student programs

## Database Schema

### exit_cards Table

```sql
CREATE TABLE exit_cards (
  id uuid PRIMARY KEY,
  student_id integer REFERENCES students(id),
  school_id uuid REFERENCES schools(id),
  
  -- Card type
  card_type varchar(50), -- 'project', 'library_assistant', 'office_helper', 'other'
  title varchar(200), -- e.g., "Science Fair Project", "Library Assistant"
  description text,
  
  -- Permissions
  allowed_times varchar(100), -- e.g., "Period 1-3", "Morning only", "Anytime"
  allowed_days varchar(100), -- e.g., "Monday, Wednesday", "Weekdays", "All days"
  requires_teacher_approval boolean DEFAULT false,
  
  -- Project details
  project_name varchar(200),
  supervisor_id uuid REFERENCES users(id), -- Teacher supervisor (optional)
  supervisor_name varchar(200), -- External supervisor if no teacher
  participating_students integer[], -- Array of student IDs in project
  
  -- Validity
  valid_from timestamp DEFAULT now(),
  valid_until timestamp,
  is_active boolean DEFAULT true,
  
  -- Metadata
  issued_by uuid REFERENCES users(id),
  issued_at timestamp DEFAULT now(),
  notes text
);
```

## Features

### 1. Exit Card Management (Principal/Admin Only)

**Create Exit Card:**
```typescript
interface CreateExitCardInput {
  studentId: number;
  cardType: 'project' | 'library_assistant' | 'office_helper' | 'other';
  title: string;
  description?: string;
  allowedTimes?: string; // "Period 1-3", "Morning only"
  allowedDays?: string; // "Monday, Wednesday"
  requiresTeacherApproval?: boolean;
  projectName?: string;
  supervisorId?: string; // Teacher UUID
  supervisorName?: string; // External supervisor
  participatingStudents?: number[]; // Other students in project
  validFrom?: Date;
  validUntil?: Date;
  notes?: string;
}
```

**Example - Science Fair Project:**
```typescript
{
  studentId: 123,
  cardType: 'project',
  title: 'Science Fair Project - Solar Energy',
  description: 'Building solar panel prototype for regional science fair',
  allowedTimes: 'Period 1-2',
  allowedDays: 'Monday, Wednesday, Friday',
  requiresTeacherApproval: false,
  projectName: 'Solar Energy Research',
  supervisorName: 'أ. محمد العلي',
  participatingStudents: [123, 124, 125],
  validFrom: '2026-01-01',
  validUntil: '2026-03-31',
  notes: 'Student needs access to science lab during these periods'
}
```

**Example - Library Assistant:**
```typescript
{
  studentId: 456,
  cardType: 'library_assistant',
  title: 'Library Assistant',
  description: 'Helps organize books and assist students',
  allowedTimes: 'Anytime',
  allowedDays: 'All days',
  requiresTeacherApproval: true, // Teacher must approve each exit
  supervisorName: 'أ. فاطمة الحارثي (Librarian)',
  validFrom: '2026-01-01',
  validUntil: '2026-06-30'
}
```

### 2. Teacher View

When teacher views student profile:
- See exit card badge (purple)
- Shows card title + type
- Shows allowed times/days
- Shows supervisor name
- Shows if approval required

**Badge Display:**
```
┌─────────────────────────────────────┐
│ 🟣 بطاقة خروج / Exit Card          │
│                                     │
│ Science Fair Project                │
│ Project: Solar Energy Research      │
│                                     │
│ [Project] [Period 1-2] [المشرف: أ. محمد] │
│                                     │
│ Valid until: March 31, 2026         │
└─────────────────────────────────────┘
```

### 3. Exit Flow with Card

**Student with Exit Card:**
1. Teacher creates exit request
2. System checks for active exit card
3. If card valid + within allowed times → auto-approve
4. If requires_teacher_approval → teacher must confirm
5. Exit created with reference to card

**Exit Request Enhancement:**
```typescript
interface ExitRequest {
  // ... existing fields
  exit_card_id?: uuid; // Reference to exit card if used
  auto_approved_by_card?: boolean; // True if card auto-approved
}
```

### 4. Project Management Page (Future)

**Principal Dashboard:**
- List all active projects
- See participating students
- View project timeline
- Manage exit cards
- Track project exits

**Project Details:**
```
Project: Science Fair - Solar Energy
Supervisor: أ. محمد العلي
Students: 3 participating
  - أحمد محمد (Grade 10-A)
  - سارة علي (Grade 10-A)
  - خالد حسن (Grade 10-B)

Schedule:
  Monday: Period 1-2
  Wednesday: Period 1-2
  Friday: Period 1-2

Exit History:
  - 15 exits this month
  - Average duration: 45 minutes
  - All returns on time
```

## Implementation Phases

### Phase 1: Database + Basic Cards (Current)
- ✅ Create exit_cards table
- ✅ Add RLS policies
- ✅ Show cards in student profile
- ✅ Migration script

### Phase 2: Card Management UI
- [ ] Principal page: Create/edit exit cards
- [ ] Card templates (project, library, office)
- [ ] Bulk card creation for multiple students
- [ ] Card expiration notifications

### Phase 3: Exit Flow Integration
- [ ] Check exit card during exit creation
- [ ] Auto-approve if card valid
- [ ] Link exit to card
- [ ] Card usage analytics

### Phase 4: Project Management
- [ ] Projects page for principal
- [ ] Project creation wizard
- [ ] Add multiple students to project
- [ ] Project timeline view
- [ ] Project exit history

### Phase 5: Advanced Features
- [ ] QR code on exit card
- [ ] Mobile app for supervisors
- [ ] Project progress tracking
- [ ] Parent notifications for project work
- [ ] Integration with school calendar

## API Endpoints (Future)

### Create Exit Card
```typescript
POST /api/exit-cards
{
  studentId: number;
  cardType: string;
  title: string;
  // ... other fields
}
```

### Get Student Exit Cards
```typescript
GET /api/students/:id/exit-cards
Response: ExitCard[]
```

### Check Card Validity
```typescript
POST /api/exit-cards/check-validity
{
  studentId: number;
  requestedTime: timestamp;
}
Response: {
  valid: boolean;
  card?: ExitCard;
  reason?: string;
}
```

## Security

- Only principals/admins can create/edit exit cards
- Teachers can view cards for their school
- Cards have expiration dates
- Audit log for card creation/modification
- Cannot create overlapping cards for same student

## Examples

### Science Fair Team
```sql
INSERT INTO exit_cards (
  student_id, school_id, card_type, title, project_name,
  supervisor_name, participating_students,
  allowed_times, allowed_days,
  valid_from, valid_until
) VALUES
  (123, 'school-uuid', 'project', 'Science Fair Project', 'Solar Energy Research',
   'أ. محمد العلي', ARRAY[123, 124, 125],
   'Period 1-2', 'Monday, Wednesday, Friday',
   '2026-01-01', '2026-03-31'),
  (124, 'school-uuid', 'project', 'Science Fair Project', 'Solar Energy Research',
   'أ. محمد العلي', ARRAY[123, 124, 125],
   'Period 1-2', 'Monday, Wednesday, Friday',
   '2026-01-01', '2026-03-31'),
  (125, 'school-uuid', 'project', 'Science Fair Project', 'Solar Energy Research',
   'أ. محمد العلي', ARRAY[123, 124, 125],
   'Period 1-2', 'Monday, Wednesday, Friday',
   '2026-01-01', '2026-03-31');
```

### Library Assistant
```sql
INSERT INTO exit_cards (
  student_id, school_id, card_type, title,
  supervisor_name, allowed_times, allowed_days,
  requires_teacher_approval, valid_from, valid_until
) VALUES (
  456, 'school-uuid', 'library_assistant', 'Library Assistant',
  'أ. فاطمة الحارثي', 'Anytime', 'All days',
  true, '2026-01-01', '2026-06-30'
);
```

## Benefits

1. **Reduced Admin Burden** - No need to approve every exit for project students
2. **Clear Permissions** - Teachers know which students have special exit rights
3. **Accountability** - All exits tracked even with cards
4. **Flexibility** - Different rules for different card types
5. **Transparency** - Parents/teachers see project participation

## Future Enhancements

- **Digital Badges** - Students earn badges for project completion
- **Portfolio** - Track all projects student participated in
- **Recommendations** - Supervisors write recommendations
- **Showcase** - Public gallery of completed projects
- **Awards** - Track science fair wins, competitions
