# Behavior Wizard Redesign

## Overview

The behavior wizard has been completely redesigned to match the exit wizard flow and implement a comprehensive severity/reward system with proper visibility controls.

## Key Features

### 1. Behavior Type Selection (Step 0)
- **Good Behavior**: Reward positive actions with stars (1-3 stars)
- **Bad Behavior**: Record violations with severity levels (1-3)

### 2. Student Selection (Step 1)
- **Scanner Mode**: Quick card scanning for fast entry
- **List Mode**: Browse and search students manually
- Seamless switching between modes
- Recent students quick-pick

### 3. Behavior Categories (Step 2)

#### Good Behaviors
- **Academic Excellence**: Homework, participation, helping others, creative thinking
- **Character & Conduct**: Respect, honesty, leadership, responsibility
- **Social Skills**: Teamwork, kindness, conflict resolution

#### Bad Behaviors
- **Classroom Behavior**: Disruption, not listening, talking, sleeping, phone use
- **Academic Violations**: Missing homework, cheating, missing materials, late submission
- **General Conduct**: Disrespect, fighting, bullying, vandalism, inappropriate language
- **Attendance & Discipline**: Tardiness, skipping class, leaving without permission

### 4. Severity/Reward Levels (Step 3)

#### For Good Behaviors (Stars)
1. **1 Star**: Good behavior - Basic positive action
2. **2 Stars**: Excellent behavior - Above and beyond
3. **3 Stars**: Outstanding behavior - Exceptional achievement

#### For Bad Behaviors (Severity Levels)
1. **Level 1 - Private**
   - Recorded by teacher only
   - No one else can see it
   - For minor infractions
   - Teacher handles internally

2. **Level 2 - Shared**
   - Shared with teachers and administration
   - No immediate action required
   - Visible for monitoring patterns
   - Collaborative awareness

3. **Level 3 - Action Required**
   - Goes to administration
   - Action must be taken
   - Requires card scan confirmation
   - Student affairs or social worker must respond
   - Status remains restricted until resolved
   - Queue system for busy administrators

### 5. Context & Details (Step 4)
- Auto-detected context (period, subject, room, time)
- Optional notes field
- Quick suggestion buttons
- RTL support for Arabic text

### 6. Review & Submit (Step 5)
- Complete summary of all selections
- Visual confirmation of severity/reward level
- Context display
- Level 3 warning for bad behaviors
- Success animation on submission

## Technical Implementation

### File Structure
```
src/features/behavior/components/
├── wizard/
│   ├── step-0-behavior-type.tsx      # Good/Bad selection
│   ├── step-1-student.tsx            # Student list view
│   ├── step-1-scanner.tsx            # Scanner view
│   ├── step-2-behavior-category.tsx  # Behavior selection
│   ├── step-3-severity.tsx           # Severity/reward levels
│   ├── step-4-details.tsx            # Context and notes
│   └── step-5-review.tsx             # Final review
└── behavior-wizard-flow-new.tsx      # Main wizard orchestration
```

### Database Schema

```sql
CREATE TABLE behavior_incidents (
  id uuid PRIMARY KEY,
  school_id uuid NOT NULL,
  student_id integer NOT NULL,
  teacher_id integer NOT NULL,
  type text NOT NULL CHECK (type IN ('positive', 'negative')),
  violation_type text NOT NULL,
  violation_category text,
  severity_level text CHECK (severity_level IN ('level_1', 'level_2', 'level_3')),
  details text,
  period_number integer,
  subject text,
  room text,
  timestamp timestamptz DEFAULT now(),
  parent_notified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

### Level 3 Queue System

For Level 3 incidents, a queue system is implemented:

```sql
CREATE TABLE incident_queue (
  id uuid PRIMARY KEY,
  incident_id uuid REFERENCES behavior_incidents(id),
  school_id uuid NOT NULL,
  student_id integer NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved')),
  requested_at timestamptz DEFAULT now(),
  arrived_at timestamptz,
  reviewed_at timestamptz,
  resolved_at timestamptz,
  resolved_by uuid REFERENCES users(id)
);
```

## Visibility & Access Control

### Level 1 (Private)
- **Visible to**: Teacher who created it only
- **RLS Policy**: `teacher_id = current_user_person_id`
- **Use case**: Minor classroom management, personal tracking

### Level 2 (Shared)
- **Visible to**: All teachers and administration
- **RLS Policy**: `school_id = current_user_school_id AND role IN ('teacher', 'admin')`
- **Use case**: Pattern monitoring, collaborative awareness

### Level 3 (Action Required)
- **Visible to**: All teachers, administration, student affairs
- **RLS Policy**: `school_id = current_user_school_id`
- **Requires**: Card scan confirmation from admin/student affairs
- **Use case**: Serious violations requiring intervention

## Card Scan Workflow (Level 3)

1. Teacher submits Level 3 incident
2. Incident appears in admin queue
3. Student is called to office
4. Admin/student affairs scans student card
5. System records arrival time
6. Admin takes action and resolves
7. Status updated to 'resolved'
8. If student doesn't arrive, status remains 'pending' (visible to all)

## UI/UX Features

- **Consistent Design**: Matches exit wizard aesthetic
- **Smooth Animations**: Framer Motion for transitions
- **RTL Support**: Full Arabic language support
- **Mobile Optimized**: Touch-friendly, responsive design
- **Quick Actions**: Scanner mode, quick suggestions
- **Visual Feedback**: Color-coded severity levels, star ratings
- **Context Awareness**: Auto-detection of period, subject, room

## Color Scheme

- **Good Behaviors**: Emerald/Green gradient
- **Bad Behaviors**: Red/Orange gradient
- **Level 1**: Amber (#F59E0B)
- **Level 2**: Orange/Red (#EF4444)
- **Level 3**: Deep Red (#DC2626)
- **Stars**: Gold (#F59E0B), Purple (#8B5CF6)

## Future Enhancements

1. **Parent Notifications**: Automatic SMS/email for Level 2 & 3
2. **Pattern Detection**: AI-powered behavior pattern analysis
3. **Reward System**: Point accumulation for positive behaviors
4. **Analytics Dashboard**: Behavior trends and insights
5. **Multi-language**: Support for more languages
6. **Offline Mode**: Queue submissions when offline
7. **Voice Input**: Voice-to-text for notes
8. **Photo Attachment**: Evidence documentation

## Migration Notes

- Old wizard preserved as `behavior-wizard-flow.tsx`
- New wizard is `behavior-wizard-flow-new.tsx`
- Page updated to use new wizard
- Database schema compatible with both versions
- No data migration required

## Testing Checklist

- [ ] Good behavior flow (all 3 star levels)
- [ ] Bad behavior flow (all 3 severity levels)
- [ ] Scanner mode functionality
- [ ] List mode with search
- [ ] Level 3 queue system
- [ ] Card scan confirmation
- [ ] RLS policies for each level
- [ ] Mobile responsiveness
- [ ] RTL text rendering
- [ ] Success animations
- [ ] Error handling
- [ ] Back navigation
- [ ] URL state management

## Related Documentation

- [Exit Wizard Documentation](./EXIT_WIZARD_IMPROVEMENTS.md)
- [Wizard Documentation](./WIZARD_DOCUMENTATION.md)
- [Behavior Dashboard](./BEHAVIOR_DASHBOARD_REDESIGN.md)
