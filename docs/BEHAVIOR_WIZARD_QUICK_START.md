# Behavior Wizard - Quick Start Guide

## What's New?

The behavior wizard has been completely redesigned to match the exit wizard flow with a comprehensive severity and reward system.

## Quick Overview

### 6-Step Flow

1. **Choose Type**: Good or Bad behavior
2. **Select Student**: Scanner or list view
3. **Pick Behavior**: Categorized behaviors
4. **Set Level**: Stars (good) or Severity (bad)
5. **Add Details**: Optional context and notes
6. **Review & Submit**: Final confirmation

## Good Behaviors (Stars)

### ⭐ 1 Star - Good
Basic positive actions like completing homework or participating in class.

### ⭐⭐ 2 Stars - Excellent
Above and beyond actions like helping classmates or showing leadership.

### ⭐⭐⭐ 3 Stars - Outstanding
Exceptional achievements like creative problem-solving or exemplary character.

## Bad Behaviors (Severity Levels)

### 🟡 Level 1 - Private
- **Visibility**: Teacher only
- **Action**: None required
- **Examples**: Minor disruption, forgot materials
- **Use**: Internal classroom management

### 🟠 Level 2 - Shared
- **Visibility**: All teachers + administration
- **Action**: Monitoring only
- **Examples**: Repeated disruptions, disrespect
- **Use**: Pattern tracking, collaborative awareness

### 🔴 Level 3 - Action Required
- **Visibility**: Everyone (teachers, admin, student affairs)
- **Action**: REQUIRED - Card scan + intervention
- **Examples**: Fighting, bullying, serious violations
- **Use**: Serious incidents requiring immediate action

## Level 3 Workflow

```
Teacher submits → Queue created → Student called → 
Card scanned → Admin reviews → Action taken → Resolved
```

### Important Notes:
- Student status remains **restricted** until resolved
- Admin/student affairs **must scan** student card
- If student doesn't arrive, status stays **pending**
- Queue system handles busy administrators

## Behavior Categories

### Good Behaviors
- 📚 **Academic Excellence**: Homework, participation, helping others
- ⭐ **Character & Conduct**: Respect, honesty, leadership
- 🤗 **Social Skills**: Teamwork, kindness, empathy

### Bad Behaviors
- 🏫 **Classroom**: Disruption, not listening, phone use
- 📝 **Academic Violations**: Missing homework, cheating
- ⚠️ **Conduct**: Disrespect, fighting, bullying
- 🕐 **Attendance**: Tardiness, skipping class

## Key Features

✅ **Scanner Support**: Quick card scanning for fast entry
✅ **RTL Support**: Full Arabic language support
✅ **Auto-Context**: Period, subject, room auto-detected
✅ **Quick Suggestions**: Pre-filled common notes
✅ **Mobile Optimized**: Touch-friendly interface
✅ **Visual Feedback**: Color-coded levels and animations

## Access the Wizard

Navigate to: **Dashboard → Behavior → New Behavior**

Or use the quick action button from the behavior dashboard.

## Database Tables

- `behavior_incidents`: Main behavior records
- `incident_queue`: Level 3 incident queue
- `incident_queue_with_students`: View with student info
- `student_behavior_summary`: Aggregated statistics

## API Endpoints

```typescript
// Create behavior incident
POST /api/behavior/incidents

// Get incident queue
GET /api/behavior/queue?status=pending

// Scan student card
POST /api/behavior/scan-arrival
{
  "incident_id": "uuid"
}

// Resolve incident
POST /api/behavior/resolve
{
  "incident_id": "uuid",
  "resolution_notes": "string"
}
```

## Testing

1. **Good Behavior**: Select student → Choose behavior → Pick stars → Submit
2. **Level 1**: Select student → Choose violation → Level 1 → Submit
3. **Level 3**: Select student → Choose violation → Level 3 → Submit → Check queue

## Troubleshooting

**Scanner not working?**
- Switch to list view
- Enter student ID manually
- Check camera permissions

**Can't see Level 1 incidents?**
- Level 1 is private to the teacher who created it
- This is by design for privacy

**Level 3 not in queue?**
- Check if incident was created successfully
- Verify trigger is enabled
- Check RLS policies

## Next Steps

1. Test the wizard with sample data
2. Configure scanner hardware
3. Train teachers on severity levels
4. Set up admin queue monitoring
5. Configure parent notifications (future)

## Related Docs

- [Full Redesign Documentation](./BEHAVIOR_WIZARD_REDESIGN.md)
- [Exit Wizard](./EXIT_WIZARD_IMPROVEMENTS.md)
- [Behavior Dashboard](./BEHAVIOR_DASHBOARD_REDESIGN.md)
