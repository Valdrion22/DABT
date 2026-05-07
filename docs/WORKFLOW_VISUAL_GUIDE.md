# Workflow Visual Guide 📊

Quick visual reference for understanding the workflow system.

## 🎭 Behavior Workflow - Visual Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BEHAVIOR WORKFLOW                            │
└─────────────────────────────────────────────────────────────────────┘

    👨‍🏫 TEACHER                    🖥️ SYSTEM                    👥 STAFF
       │                              │                              │
       │ 1. Records Behavior          │                              │
       ├─────────────────────────────>│                              │
       │                              │                              │
       │                              │ 2. Validates                 │
       │                              │    ✓ Permission              │
       │                              │    ✓ Student exists          │
       │                              │    ✓ Data complete           │
       │                              │                              │
       │                              │ 3. Saves to DB               │
       │                              │    [behavior_records]        │
       │                              │                              │
       │                              │ 4. Determines Recipients     │
       │                              │    Low → None                │
       │                              │    Med → Student Affairs     │
       │                              │    High → Principal + SA     │
       │                              │                              │
       │                              │ 5. Send Notifications        │
       │                              ├─────────────────────────────>│
       │                              │                              │ 📧
       │                              │                              │
       │                              │ 6. Create Audit Log          │
       │                              │    [audit_logs]              │
       │                              │                              │
       │ 7. Success Message           │                              │
       │<─────────────────────────────┤                              │
       │ ✅ "Behavior recorded!"      │                              │
       │                              │                              │
```

## 🚪 Exit Workflow - Visual Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         EXIT WORKFLOW                               │
└─────────────────────────────────────────────────────────────────────┘

    👨‍🏫 TEACHER                    🖥️ SYSTEM                    👥 STAFF
       │                              │                              │
       │ 1. Creates Exit Request      │                              │
       ├─────────────────────────────>│                              │
       │                              │                              │
       │                              │ 2. Validation Chain          │
       │                              │    ┌──────────────────┐     │
       │                              │    │ Active Exit?     │     │
       │                              │    │ NO ✓             │     │
       │                              │    └──────────────────┘     │
       │                              │    ┌──────────────────┐     │
       │                              │    │ Health Card?     │     │
       │                              │    │ Check rules ✓    │     │
       │                              │    └──────────────────┘     │
       │                              │    ┌──────────────────┐     │
       │                              │    │ School Hours?    │     │
       │                              │    │ Within hours ✓   │     │
       │                              │    └──────────────────┘     │
       │                              │                              │
       │                              │ 3. Auto-Approve & Save       │
       │                              │    [exit_requests]           │
       │                              │    Status: APPROVED          │
       │                              │                              │
       │                              │ 4. Send Notifications        │
       │                              ├─────────────────────────────>│
       │                              │                              │ 📧
       │                              │                              │
       │ 5. Success + Details         │                              │
       │<─────────────────────────────┤                              │
       │ ✅ "Exit created!"           │                              │
       │ ⏰ "Return by 1:30 PM"       │                              │
       │                              │                              │
       │                              │ 6. Monitor Status            │
       │                              │    🟢 ACTIVE                 │
       │                              │    ⏰ Checking time...       │
       │                              │                              │
       │                              │ [Time passes...]             │
       │                              │                              │
       │                              │ 7. Overdue Check             │
       │                              │    Current: 1:45 PM          │
       │                              │    Expected: 1:30 PM         │
       │                              │    🚨 OVERDUE!               │
       │                              │                              │
       │                              │ 8. Send Overdue Alert        │
       │                              ├─────────────────────────────>│
       │                              │                              │ 🚨
       │                              │                              │
       │ 9. Mark Returned             │                              │
       ├─────────────────────────────>│                              │
       │                              │                              │
       │                              │ 10. Random Check (30%)       │
       │                              │     🎲 Triggered!            │
       │                              │                              │
       │ 11. "Scan QR Required"       │                              │
       │<─────────────────────────────┤                              │
       │ 📱 Scan student QR           │                              │
       │                              │                              │
       │ 12. QR Scanned               │                              │
       ├─────────────────────────────>│                              │
       │                              │                              │
       │                              │ 13. Verify & Complete        │
       │                              │     ✓ QR matches             │
       │                              │     ✓ Calculate duration     │
       │                              │     ✓ Mark returned          │
       │                              │     ✓ Create audit log       │
       │                              │                              │
       │ 14. Success Message          │                              │
       │<─────────────────────────────┤                              │
       │ ✅ "Returned (28 min)"       │                              │
       │ ⚠️ "Was 15 min overdue"     │                              │
       │                              │                              │
```

## 🔄 Workflow Comparison

```
┌────────────────────────────────────────────────────────────────────┐
│                    BEHAVIOR vs EXIT WORKFLOWS                      │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  BEHAVIOR WORKFLOW              EXIT WORKFLOW                      │
│  ─────────────────              ─────────────                      │
│                                                                    │
│  📝 Records incidents           🚪 Manages exits                   │
│  🎯 Severity-based routing      ⏰ Time-based monitoring           │
│  📢 Notify leadership           📢 Notify + alert overdue          │
│  ✅ Track resolution            ✅ Track return                    │
│  📊 Behavior patterns           📊 Exit analytics                  │
│  🔒 Simple validation           🔒 Complex validation              │
│  📝 One-time event              📝 Lifecycle tracking              │
│                                                                    │
│  SIMILARITIES:                                                     │
│  ✓ Automatic notifications                                         │
│  ✓ Complete audit trail                                            │
│  ✓ Role-based access                                               │
│  ✓ Real-time updates                                               │
│  ✓ Error handling                                                  │
│  ✓ Cache management                                                │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

## 📊 Notification Routing

```
┌────────────────────────────────────────────────────────────────────┐
│                      NOTIFICATION ROUTING                          │
└────────────────────────────────────────────────────────────────────┘

BEHAVIOR INCIDENTS:
─────────────────

Positive Behavior:
  Low/Medium → No notification (logged only)
  High/Urgent → 📧 Principal

Negative Behavior:
  Low → No notification (logged only)
  Medium → 📧 Student Affairs
  High → 📧 Principal + Vice Principal + Student Affairs
  Urgent → 📧 Principal + Vice Principal + Student Affairs


EXIT REQUESTS:
─────────────

New Exit:
  Duration ≤ 30 min → 📧 Student Affairs
  Duration > 30 min → 📧 Student Affairs + Principal + Vice Principal

Overdue Return:
  Overdue > 5 min → 🚨 Student Affairs + Principal + Vice Principal
  (High priority notification)


┌────────────────────────────────────────────────────────────────────┐
│                    NOTIFICATION PRIORITY                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  🟢 LOW      → Logged, no immediate action needed                 │
│  🟡 MEDIUM   → Review when convenient                             │
│  🔴 HIGH     → Requires prompt attention                          │
│  🚨 URGENT   → Immediate action required                          │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

## 🔐 Validation Gates

```
┌────────────────────────────────────────────────────────────────────┐
│                      VALIDATION GATES                              │
└────────────────────────────────────────────────────────────────────┘

BEHAVIOR WORKFLOW:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────┐
│ Permission  │───>│   Student   │───>│    Data     │───>│  SAVE   │
│   Check     │    │   Exists    │    │  Complete   │    │         │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────┘
      ✓                  ✓                  ✓                 ✓


EXIT WORKFLOW:
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Permission  │───>│   Active    │───>│   Health    │───>│   School    │
│   Check     │    │    Exit?    │    │    Card     │    │   Hours     │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      ✓                  ✓                  ✓                  ✓
                                            │                  │
                                            ├─ Max exits/day   ├─ Within hours
                                            ├─ Min duration    ├─ Grace period
                                            └─ Scan required   └─ End time
                                                  │                  │
                                                  ▼                  ▼
                                            ┌─────────────────────────┐
                                            │      AUTO-APPROVE       │
                                            │         & SAVE          │
                                            └─────────────────────────┘
                                                        ✓
```

## ⏱️ Timeline View

```
┌────────────────────────────────────────────────────────────────────┐
│                    EXIT REQUEST TIMELINE                           │
└────────────────────────────────────────────────────────────────────┘

1:00 PM  │ 📝 Exit Created
         │ Student: Ahmed
         │ Reason: Clinic
         │ Duration: 30 min
         │ Expected Return: 1:30 PM
         │
         ├─> 📧 Notification sent to Student Affairs
         │
1:05 PM  │ 🟢 Status: ACTIVE
         │ Student left building
         │
1:15 PM  │ ⏰ Monitoring...
         │ 15 minutes remaining
         │
1:30 PM  │ ⏰ Expected return time
         │ Status: Still active
         │
1:35 PM  │ ⚠️ 5 minutes overdue
         │ Status: Still active (grace period)
         │
1:40 PM  │ 🚨 10 minutes overdue
         │ Status: OVERDUE
         │
         ├─> 🚨 Alert sent to:
         │   • Student Affairs
         │   • Principal
         │   • Vice Principal
         │
1:45 PM  │ 📱 Teacher marks returned
         │ System: "Random check - Scan QR"
         │
1:46 PM  │ ✅ QR Scanned & Verified
         │ Actual Duration: 46 minutes
         │ Overdue By: 16 minutes
         │ Status: RETURNED
         │
         ├─> 📝 Audit log created
         ├─> 📧 Overdue notification sent
         │
1:47 PM  │ ✅ Complete
         │ Record saved
         │ Cache updated
```

## 🎯 Decision Tree

```
┌────────────────────────────────────────────────────────────────────┐
│              EXIT REQUEST DECISION TREE                            │
└────────────────────────────────────────────────────────────────────┘

                    Teacher creates exit request
                              │
                              ▼
                    ┌─────────────────────┐
                    │ Has active exit?    │
                    └─────────────────────┘
                         │           │
                        YES          NO
                         │           │
                         ▼           ▼
                    ❌ REJECT   ┌─────────────────────┐
                    "Already    │ Health card rules?  │
                     has exit"  └─────────────────────┘
                                     │           │
                                    YES          NO
                                     │           │
                                     ▼           ▼
                            ┌─────────────┐  ┌─────────────┐
                            │ Max exits?  │  │ Use default │
                            └─────────────┘  │   rules     │
                                 │           └─────────────┘
                            Exceeded  OK          │
                                 │     │          │
                                 ▼     └──────────┘
                            ❌ REJECT        │
                            "Max exits"      ▼
                             reached    ┌─────────────────────┐
                                        │ School hours OK?    │
                                        └─────────────────────┘
                                             │           │
                                            YES          NO
                                             │           │
                                             ▼           ▼
                                        ✅ APPROVE  ❌ REJECT
                                        Auto-approve "After hours"
                                        Send notifs
                                        Start monitor
```

## 📈 Status Flow

```
┌────────────────────────────────────────────────────────────────────┐
│                    EXIT STATUS LIFECYCLE                           │
└────────────────────────────────────────────────────────────────────┘

    PENDING ──────> APPROVED ──────> OUTSIDE ──────> RETURNED
       │               │                │                │
       │               │                │                │
       │               │                ▼                │
       │               │            OVERDUE ─────────────┘
       │               │                │
       │               │                │
       ▼               ▼                ▼
   CANCELLED      CANCELLED        CANCELLED


Status Descriptions:
────────────────────

PENDING     → Waiting for approval (not used in auto-approve)
APPROVED    → Approved, student can leave
OUTSIDE     → Student has left building (optional status)
OVERDUE     → Past expected return time
RETURNED    → Student has returned
CANCELLED   → Exit was cancelled


Automatic Transitions:
─────────────────────

APPROVED → OVERDUE
  Trigger: Current time > Expected return time
  Action: Send overdue notifications

OVERDUE → RETURNED
  Trigger: Teacher marks returned
  Action: Log overdue duration, send notifications
```

## 🔄 Cache Invalidation Strategy

```
┌────────────────────────────────────────────────────────────────────┐
│                  CACHE INVALIDATION FLOW                           │
└────────────────────────────────────────────────────────────────────┘

When Exit Created:
  Invalidate:
    ✓ exitKeys.all
    ✓ exitKeys.student(studentId)
    ✓ exitKeys.active()
    ✓ exitKeys.lists()

When Exit Returned:
  Invalidate:
    ✓ exitKeys.all
    ✓ exitKeys.active()
    ✓ exitKeys.overdue()
    ✓ exitKeys.detail(exitId)
    ✓ exitKeys.student(studentId)

When Behavior Created:
  Invalidate:
    ✓ behaviorKeys.all
    ✓ behaviorKeys.student(studentId)
    ✓ behaviorKeys.lists()

When Behavior Status Updated:
  Invalidate:
    ✓ behaviorKeys.all
    ✓ behaviorKeys.detail(incidentId)


┌────────────────────────────────────────────────────────────────────┐
│                    CACHE HIERARCHY                                 │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ['exits']                          ← Root key                     │
│    ├─ ['exits', 'list']            ← All lists                    │
│    │   └─ ['exits', 'list', {...}] ← Filtered lists               │
│    ├─ ['exits', 'detail']          ← All details                  │
│    │   └─ ['exits', 'detail', id]  ← Specific exit                │
│    ├─ ['exits', 'student', id]     ← Student's exits              │
│    ├─ ['exits', 'active']          ← Active exits                 │
│    └─ ['exits', 'overdue']         ← Overdue exits                │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

## 🎨 UI State Management

```
┌────────────────────────────────────────────────────────────────────┐
│                    REACT QUERY STATES                              │
└────────────────────────────────────────────────────────────────────┘

const { mutate, isPending, isError, error, isSuccess } = useCreateExit();

┌─────────────┐
│   IDLE      │  Initial state
└─────────────┘
      │
      │ mutate() called
      ▼
┌─────────────┐
│  PENDING    │  isPending = true
│             │  Show loading spinner
└─────────────┘
      │
      ├─────────────┬─────────────┐
      │             │             │
      ▼             ▼             ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│ SUCCESS  │  │  ERROR   │  │ TIMEOUT  │
│          │  │          │  │          │
│ Show ✅  │  │ Show ❌  │  │ Retry    │
│ Toast    │  │ Toast    │  │          │
└──────────┘  └──────────┘  └──────────┘
      │             │             │
      │             │             │
      └─────────────┴─────────────┘
                    │
                    ▼
              ┌──────────┐
              │ Invalidate│
              │  Cache    │
              └──────────┘
                    │
                    ▼
              ┌──────────┐
              │ Refetch  │
              │  Data    │
              └──────────┘
```

---

## 🎓 Quick Reference

### Behavior Workflow
- **Purpose**: Track student behavior (positive & negative)
- **Trigger**: Teacher records incident
- **Validation**: Permission, student exists, data complete
- **Notification**: Based on severity
- **Tracking**: Incident history, patterns

### Exit Workflow
- **Purpose**: Manage student exits safely
- **Trigger**: Teacher creates exit request
- **Validation**: Active exits, health card, school hours
- **Notification**: Based on duration + overdue alerts
- **Tracking**: Active exits, returns, overdue monitoring

### Key Differences
- Behavior = One-time event
- Exit = Lifecycle with monitoring
- Behavior = Severity-based routing
- Exit = Time-based + duration-based routing

---

**Need more details?** See [WORKFLOW_EXPLAINED.md](./WORKFLOW_EXPLAINED.md) for detailed explanations.
