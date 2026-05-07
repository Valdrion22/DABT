# What Do the Workflows Do? 🤔

A simple explanation of the behavior and exit workflow systems.

## 🎯 The Big Picture

Think of workflows as **automated assistants** that handle repetitive tasks and ensure nothing falls through the cracks. They:
- ✅ Validate data automatically
- 📢 Notify the right people
- 📝 Keep detailed records
- 🔒 Enforce rules and policies

---

## 🎭 Behavior Workflow

### What Problem Does It Solve?

**Before:** Teacher records a behavior incident → Has to manually notify principal/student affairs → Might forget → No tracking

**After:** Teacher records incident → System automatically notifies the right people → Everything is tracked → Nothing is forgotten

### How It Works (Step by Step)

```
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Teacher Records Behavior                          │
│  ┌──────────────────────────────────────────────┐          │
│  │ Student: Ahmed                                │          │
│  │ Type: Negative                                │          │
│  │ Category: Disruption                          │          │
│  │ Severity: High                                │          │
│  │ Description: Repeatedly interrupted class     │          │
│  └──────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: System Validates & Saves                          │
│  ✓ Teacher has permission                                   │
│  ✓ Student exists in school                                 │
│  ✓ Data is complete                                         │
│  ✓ Saved to database                                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: System Decides Who to Notify                      │
│                                                             │
│  IF Severity = Low:                                         │
│    → No notification (just logged)                          │
│                                                             │
│  IF Severity = Medium:                                      │
│    → Notify Student Affairs                                 │
│                                                             │
│  IF Severity = High or Urgent:                             │
│    → Notify Principal                                       │
│    → Notify Vice Principal                                  │
│    → Notify Student Affairs                                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: Send Notifications                                │
│  📧 Principal receives: "High severity incident - Ahmed"    │
│  📧 Student Affairs receives notification                   │
│  📧 Vice Principal receives notification                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: Create Audit Log                                  │
│  📝 Who: Teacher Ali                                        │
│  📝 What: Created behavior incident                         │
│  📝 When: 2024-01-15 10:30 AM                              │
│  📝 Details: All incident data                              │
└─────────────────────────────────────────────────────────────┘
```

### Real-World Example

**Scenario:** Teacher notices a student helping others during class

```typescript
// Teacher clicks "Record Positive Behavior"
submitBehaviorIncident({
  student_id: 'ahmed-123',
  behavior_type: 'positive',
  category: 'helping_others',
  severity: 'high',
  title: 'Helped classmates with math',
  description: 'Ahmed spent break time helping 3 students understand algebra',
});

// System automatically:
// 1. ✅ Saves the positive behavior
// 2. 📧 Notifies principal (high severity positive = recognition)
// 3. 📝 Logs in audit trail
// 4. 🎉 Shows success message to teacher
```

### What Gets Tracked?

- 📊 **Behavior History**: All incidents for each student
- 📈 **Patterns**: Repeated behaviors (good or bad)
- 👥 **Who Recorded**: Which teacher reported it
- ⏰ **When**: Exact date and time
- 📍 **Where**: Location if provided
- 🎯 **Severity**: How serious it was
- ✅ **Status**: Pending, In Progress, Resolved

---

## 🚪 Exit Workflow

### What Problem Does It Solve?

**Before:** Student needs to leave → Teacher writes on paper → No tracking → Student might not return → No alerts

**After:** Digital exit request → Automatic validation → Real-time tracking → Overdue alerts → QR verification

### How It Works (Step by Step)

```
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Teacher Creates Exit Request                      │
│  ┌──────────────────────────────────────────────┐          │
│  │ Student: Fatima                               │          │
│  │ Reason: Medical appointment                   │          │
│  │ Destination: School clinic                    │          │
│  │ Duration: 30 minutes                          │          │
│  └──────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: System Validates (Multiple Checks)                │
│                                                             │
│  ✓ Does student already have an active exit?               │
│    → NO ✓ (prevents duplicate exits)                       │
│                                                             │
│  ✓ Does student have a health card?                        │
│    → YES → Check rules:                                     │
│       • Max exits per day: 3 (student has 1 today) ✓       │
│       • Min duration: 15 min (requesting 30) ✓             │
│       • Requires QR scan return: YES                        │
│                                                             │
│  ✓ Will student return before school ends?                 │
│    → School ends: 2:30 PM                                   │
│    → Current time: 1:00 PM                                  │
│    → Expected return: 1:30 PM ✓                            │
│                                                             │
│  ✓ Does teacher have permission?                           │
│    → YES ✓                                                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: Auto-Approve & Save                               │
│  ✓ Exit request created                                     │
│  ✓ Status: Approved (auto-approved by teacher)             │
│  ✓ Expected return time: 1:30 PM                           │
│  ✓ Requires QR scan: YES                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: Send Notifications                                │
│                                                             │
│  IF Duration > 30 minutes:                                  │
│    → Notify Principal                                       │
│    → Notify Student Affairs                                 │
│  ELSE:                                                      │
│    → Notify Student Affairs only                            │
│                                                             │
│  📧 "New exit request: Fatima - Medical - 30 min"          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: Student Leaves (Active Monitoring)                │
│  🟢 Status: ACTIVE                                          │
│  ⏰ Expected return: 1:30 PM                                │
│  📍 Destination: Clinic                                     │
│  🔔 System monitors for overdue                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 6: Student Returns                                   │
│                                                             │
│  OPTION A: Teacher clicks "Mark Returned"                  │
│    → System: "Random check! Please scan QR" (30% chance)   │
│    → Teacher must scan student's QR code                    │
│                                                             │
│  OPTION B: Teacher scans QR immediately                    │
│    → Verified return ✓                                      │
│                                                             │
│  System calculates:                                         │
│    • Actual duration: 28 minutes                            │
│    • Was overdue? NO                                        │
│    • Verification: QR Scan                                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 7: Complete & Log                                    │
│  ✓ Status: RETURNED                                         │
│  ✓ Actual duration: 28 minutes                             │
│  ✓ Returned on time                                         │
│  📝 Audit log created                                       │
│  🎉 Success message shown                                   │
└─────────────────────────────────────────────────────────────┘
```

### Overdue Scenario

```
┌─────────────────────────────────────────────────────────────┐
│  OVERDUE DETECTION                                          │
│                                                             │
│  Expected return: 1:30 PM                                   │
│  Current time: 1:45 PM                                      │
│  Status: OVERDUE (15 minutes late)                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  AUTOMATIC ALERTS                                           │
│  🚨 Principal: "Fatima is 15 minutes overdue"              │
│  🚨 Student Affairs: "Overdue exit - Fatima"               │
│  🚨 Vice Principal: Notification sent                       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  WHEN STUDENT RETURNS                                       │
│  ✓ Marked as returned                                       │
│  ⚠️ Flagged as overdue return                              │
│  📧 Overdue notification sent with details                  │
│  📝 Logged for review                                       │
└─────────────────────────────────────────────────────────────┘
```

### Real-World Example

**Scenario:** Student needs to go to clinic

```typescript
// Teacher creates exit request
submitExitRequest({
  student_id: 'fatima-456',
  reason: 'Headache - needs medication',
  destination_id: 'clinic-uuid',
  duration_minutes: 20,
});

// System automatically:
// 1. ✅ Checks if student already has active exit (NO)
// 2. ✅ Checks health card rules (OK)
// 3. ✅ Validates school hours (OK - 20 min before school ends)
// 4. ✅ Auto-approves (teacher has permission)
// 5. 📧 Notifies student affairs
// 6. 📝 Creates audit log
// 7. 🎉 Shows success: "Exit created - Expected return 1:20 PM"

// 20 minutes later, student returns
markStudentReturned('exit-uuid', 'qr_scan');

// System automatically:
// 1. ✅ Verifies QR code matches student
// 2. ⏱️ Calculates actual duration (19 minutes)
// 3. ✅ Marks as returned on time
// 4. 📝 Logs return with verification method
// 5. 🎉 Shows: "Student returned (19 minutes)"
```

---

## 🔐 Security & Validation

### What the Workflows Prevent

| Problem | How Workflow Prevents It |
|---------|-------------------------|
| **Duplicate Exits** | Checks for active exits before creating new one |
| **After-Hours Exits** | Validates against school schedule |
| **Unauthorized Access** | Verifies user role and permissions |
| **Health Card Violations** | Enforces max exits per day, min duration |
| **Lost Students** | Overdue monitoring with automatic alerts |
| **Fake Returns** | Random QR verification checks (30%) |
| **Data Loss** | Complete audit trail of all actions |
| **Spam/Abuse** | Rate limiting (20 exits per minute max) |

---

## 📊 What Gets Tracked?

### Behavior Workflow Tracks:
- 👤 **Who**: Which teacher recorded it
- 👨‍🎓 **Student**: Which student
- 📝 **What**: Type, category, severity, description
- ⏰ **When**: Exact timestamp
- 📍 **Where**: Location (optional)
- 📢 **Notifications**: Who was notified
- ✅ **Status**: Current status (pending/resolved)
- 📈 **History**: All past incidents

### Exit Workflow Tracks:
- 👤 **Who**: Which staff created request
- 👨‍🎓 **Student**: Which student
- 📝 **Why**: Reason for exit
- 📍 **Where**: Destination
- ⏰ **When**: Request time, expected return, actual return
- ⏱️ **Duration**: Expected vs actual
- ✅ **Status**: Pending/Approved/Active/Returned/Overdue
- 🔍 **Verification**: How return was verified (QR/manual)
- 📢 **Notifications**: Who was notified
- 🚨 **Overdue**: If late, by how much
- 📈 **History**: All past exits

---

## 🎯 Benefits

### For Teachers
- ✅ **Less paperwork**: Digital forms instead of paper
- ✅ **Automatic notifications**: Don't need to remember who to tell
- ✅ **Quick process**: Create exit in 30 seconds
- ✅ **Clear feedback**: Instant success/error messages
- ✅ **History access**: See student's past behavior/exits

### For Administrators
- ✅ **Real-time visibility**: See all active exits instantly
- ✅ **Automatic alerts**: Notified of important incidents
- ✅ **Complete records**: Full audit trail
- ✅ **Pattern detection**: Identify repeat issues
- ✅ **Compliance**: Enforces school policies automatically

### For Students
- ✅ **Fair treatment**: Consistent rules for everyone
- ✅ **Quick approvals**: No waiting for paperwork
- ✅ **Clear expectations**: Know the rules
- ✅ **Recognition**: Positive behaviors are tracked too

### For School
- ✅ **Data-driven decisions**: Analytics on behavior/exits
- ✅ **Accountability**: Complete audit trail
- ✅ **Safety**: Know where students are
- ✅ **Efficiency**: Automated processes save time
- ✅ **Compliance**: Meet regulatory requirements

---

## 🚀 How to Use

### For Behavior Incidents

```typescript
// In your React component
import { useCreateBehavior } from '@/lib/hooks/useBehaviorMutations';

function BehaviorForm() {
  const { mutate, isPending } = useCreateBehavior();

  const handleSubmit = (formData) => {
    mutate({
      student_id: formData.studentId,
      type: formData.type, // 'positive' or 'negative'
      incident_type: formData.category,
      severity_level: formData.severity,
      description: formData.description,
      incident_time: new Date().toISOString(),
    });
    // That's it! Workflow handles the rest automatically
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### For Exit Requests

```typescript
// In your React component
import { useCreateExit, useMarkReturned } from '@/lib/hooks/useExitMutations';

function ExitForm() {
  const createExit = useCreateExit();
  const markReturned = useMarkReturned();

  const handleCreateExit = (formData) => {
    createExit.mutate({
      studentId: formData.studentId,
      reason: formData.reason,
      destinationId: formData.destination,
      durationMinutes: formData.duration,
    });
    // Workflow validates, approves, notifies automatically
  };

  const handleMarkReturned = (exitId) => {
    markReturned.mutate({
      exitId,
      verificationMethod: 'manual_button',
    }, {
      onError: (error) => {
        if (error.message === 'SCAN_REQUIRED') {
          // Show QR scanner (random check)
          openQRScanner();
        }
      }
    });
  };

  return <div>...</div>;
}
```

---

## 🤔 Common Questions

### Q: What happens if I create an exit but student doesn't leave?
**A:** You can cancel it. The workflow tracks cancelled exits separately.

### Q: Can I override health card rules?
**A:** No, health card rules are enforced for student safety. Contact admin to modify health card.

### Q: What if school hours aren't configured?
**A:** The workflow allows the exit (fails open for flexibility).

### Q: How often are random QR checks?
**A:** 30% of manual returns trigger a random verification check.

### Q: Can I see all exits for a student?
**A:** Yes, use `getStudentExitHistory(studentId)` to see complete history.

### Q: What if notification fails?
**A:** The exit/behavior is still saved. Notification failure doesn't block the operation.

### Q: Can I create multiple exits at once?
**A:** Yes, use `useBatchCreateExits()` for bulk operations.

### Q: How long is data kept?
**A:** All data is kept indefinitely for compliance and analytics.

---

## 📈 Metrics You Can Track

### Behavior Analytics
- Incidents per day/week/month
- Positive vs negative ratio
- Most common categories
- Repeat offenders
- Resolution time
- Teacher activity

### Exit Analytics
- Average exit duration
- Overdue rate
- Most common destinations
- Peak exit times
- QR verification rate
- Daily exit volume

---

## 🎓 Summary

**Workflows = Smart Automation**

Instead of manually:
- ❌ Checking rules
- ❌ Sending notifications
- ❌ Tracking status
- ❌ Creating logs
- ❌ Monitoring overdue

The workflow does it all automatically:
- ✅ Validates everything
- ✅ Notifies right people
- ✅ Tracks in real-time
- ✅ Logs all actions
- ✅ Alerts when needed

**Result:** Teachers focus on teaching, not paperwork. Administrators get real-time visibility. Students get fair, consistent treatment. School runs more efficiently.

---

## 📚 Related Documentation

- [Full Technical Documentation](./WORKFLOW_SYSTEM.md)
- [Implementation Summary](../WORKFLOW_IMPLEMENTATION_SUMMARY.md)
- [Security Features](./SECURITY.md)
- [API Reference](./API_REFERENCE.md)
