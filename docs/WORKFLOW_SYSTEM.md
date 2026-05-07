# Workflow System Documentation

## Overview

The workflow system provides automated, enterprise-grade workflows for behavior incidents and exit requests. Both workflows follow FAANG-quality patterns with comprehensive validation, notifications, and audit logging.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Workflow Layer                          │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ Behavior Workflow    │  │ Exit Workflow        │        │
│  │ - Validation         │  │ - Validation         │        │
│  │ - Notifications      │  │ - Notifications      │        │
│  │ - Escalation         │  │ - Return Tracking    │        │
│  │ - Audit Logging      │  │ - Audit Logging      │        │
│  └──────────────────────┘  └──────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   React Query Hooks                         │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ useBehaviorMutations │  │ useExitMutations     │        │
│  │ - Cache Management   │  │ - Cache Management   │        │
│  │ - Optimistic Updates │  │ - Optimistic Updates │        │
│  │ - Error Handling     │  │ - Error Handling     │        │
│  │ - Toast Notifications│  │ - Toast Notifications│        │
│  └──────────────────────┘  └──────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Server Actions                            │
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │ Behavior Mutations   │  │ Exit Mutations       │        │
│  │ - Database Ops       │  │ - Database Ops       │        │
│  │ - Validation         │  │ - Validation         │        │
│  │ - Authorization      │  │ - Authorization      │        │
│  └──────────────────────┘  └──────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

## Behavior Workflow

### Features

1. **Automatic Severity-Based Routing**
   - Low severity: Logged only
   - Medium severity: Notify student affairs
   - High/Urgent severity: Notify principal, vice principal, and student affairs

2. **Positive Behavior Recognition**
   - Exceptional positive behavior notifies principal
   - Encourages positive reinforcement culture

3. **Comprehensive Tracking**
   - Full audit trail
   - Student behavior history
   - Pattern detection support

### Usage Example

```typescript
import { submitBehaviorIncident } from '@/lib/workflows/behavior-workflow';

const result = await submitBehaviorIncident({
  student_id: 'student-uuid',
  behavior_type: 'negative',
  category: 'disruption',
  severity: 'high',
  title: 'Classroom disruption',
  description: 'Student repeatedly interrupted class',
  occurred_at: new Date().toISOString(),
});

if (result.success) {
  console.log('Behavior recorded:', result.behavior_id);
  console.log('Notifications sent to:', result.notifications_sent);
}
```

### React Query Hook

```typescript
import { useCreateBehavior } from '@/lib/hooks/useBehaviorMutations';

function BehaviorForm() {
  const { mutate, isPending, error } = useCreateBehavior();

  const handleSubmit = (data) => {
    mutate({
      student_id: data.studentId,
      type: 'negative',
      incident_type: 'disruption',
      severity_level: 'level_2',
      description: data.description,
      incident_time: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit'}
      </button>
      {error && <p className="error">{error.message}</p>}
    </form>
  );
}
```

## Exit Workflow

### Features

1. **Health Card Integration**
   - Validates against health card rules
   - Enforces minimum duration requirements
   - Checks daily exit limits
   - Determines scan return requirements

2. **School Hours Validation**
   - Prevents exits extending beyond school hours
   - 5-minute grace period for flexibility
   - Calculates remaining time

3. **Concurrent Exit Prevention**
   - Ensures students can't have multiple active exits
   - Prevents data inconsistencies

4. **Auto-Approval System**
   - Authorized staff auto-approve their own requests
   - Reduces administrative overhead
   - Full audit trail maintained

5. **Return Verification**
   - QR scan verification
   - Manual button verification
   - Random verification checks (30% probability)
   - Overdue detection and notifications

6. **Smart Notifications**
   - Student affairs notified for all exits
   - Principal notified for long exits (>30 min)
   - Overdue notifications with escalation

### Usage Example

```typescript
import { submitExitRequest, markStudentReturned } from '@/lib/workflows/exit-workflow';

// Create exit request
const exitResult = await submitExitRequest({
  student_id: 'student-uuid',
  reason: 'Medical appointment',
  destination_id: 'clinic-uuid',
  duration_minutes: 30,
  notes: 'Doctor appointment',
});

if (exitResult.success) {
  console.log('Exit created:', exitResult.exit_id);
  console.log('Warnings:', exitResult.warnings); // e.g., duration adjusted
}

// Mark student returned
const returnResult = await markStudentReturned(
  exitResult.exit_id!,
  'qr_scan'
);

if (returnResult.success) {
  console.log('Duration:', returnResult.actual_duration_minutes, 'minutes');
  if (returnResult.was_overdue) {
    console.log('Student was overdue');
  }
}
```

### React Query Hooks

```typescript
import { 
  useCreateExit, 
  useMarkReturned,
  useMarkReturnedByQR 
} from '@/lib/hooks/useExitMutations';

function ExitRequestForm() {
  const createExit = useCreateExit();
  const markReturned = useMarkReturned();
  const markReturnedByQR = useMarkReturnedByQR();

  const handleCreateExit = (data) => {
    createExit.mutate({
      studentId: data.studentId,
      reason: data.reason,
      destinationId: data.destinationId,
      durationMinutes: data.duration,
    });
  };

  const handleMarkReturned = (exitId) => {
    markReturned.mutate({
      exitId,
      verificationMethod: 'manual_button',
    }, {
      onError: (error) => {
        if (error.message === 'SCAN_REQUIRED') {
          // Show QR scanner
          setShowScanner(true);
        }
      }
    });
  };

  const handleQRScan = (qrData) => {
    markReturnedByQR.mutate({
      studentQRData: qrData,
      expectedExitId: currentExitId,
    });
  };

  return (
    <div>
      {/* UI components */}
    </div>
  );
}
```

## Notification System

### Notification Types

| Type | Priority | Recipients | Trigger |
|------|----------|-----------|---------|
| `behavior_positive` | Low/Medium | Principal (high severity) | Positive behavior recorded |
| `behavior_negative` | Low/Medium/High | Student Affairs, Principal (high severity) | Negative behavior recorded |
| `exit_request` | Low/Medium | Student Affairs, Principal (>30 min) | Exit request created |
| `exit_overdue` | Medium/High | Student Affairs, Principal, Vice Principal | Student returns late |

### Notification Structure

```typescript
{
  school_id: string;
  recipient_id: string;
  title: string;           // Arabic title
  message: string;         // Arabic message with details
  type: NotificationType;
  priority: 'low' | 'medium' | 'high';
  related_entity_type: 'behavior_record' | 'exit_request';
  related_entity_id: string;
  action_url: string;      // Deep link to entity
}
```

## Audit Logging

All workflow actions are logged for compliance and accountability:

```typescript
{
  school_id: string;
  actor_profile_id: string;
  action: string;          // e.g., 'exit_request_created', 'behavior_incident_created'
  entity_table: string;    // e.g., 'exit_requests', 'behavior_records'
  entity_id: string;
  old_values?: object;     // Previous state (for updates)
  new_values?: object;     // New state
  timestamp: string;       // Auto-generated
}
```

### Audit Actions

**Behavior Workflow:**
- `behavior_incident_created`
- `behavior_status_updated`
- `behavior_escalated`
- `behavior_resolved`

**Exit Workflow:**
- `exit_request_created`
- `exit_auto_approval`
- `exit_returned`
- `exit_returned_overdue`
- `exit_cancelled`
- `random_check_outcome`
- `concurrent_exit_block`
- `school_hours_block`
- `rate_limit_exceeded`

## Error Handling

### Validation Errors

Both workflows provide user-friendly error messages:

```typescript
// Health card validation
"Student has reached daily exit limit (3 exits)"

// School hours validation
"Exit duration too long. Only 45 minutes remaining until school ends at 14:30"

// Concurrent exit prevention
"Student already has an active exit request"

// Rate limiting
"Rate limit exceeded. Please wait 30 seconds."
```

### Error Recovery

1. **Optimistic Updates**: UI updates immediately, rolls back on error
2. **Automatic Retry**: Network errors retry with exponential backoff
3. **Cache Invalidation**: Ensures data consistency after mutations
4. **Toast Notifications**: Clear user feedback for all operations

## Performance Optimizations

### React Query Cache Management

```typescript
// Hierarchical cache keys
export const exitKeys = {
  all: ['exits'] as const,
  lists: () => [...exitKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...exitKeys.lists(), filters] as const,
  details: () => [...exitKeys.all, 'detail'] as const,
  detail: (id: string) => [...exitKeys.details(), id] as const,
  student: (studentId: string) => [...exitKeys.all, 'student', studentId] as const,
  active: () => [...exitKeys.all, 'active'] as const,
  overdue: () => [...exitKeys.all, 'overdue'] as const,
};
```

### Optimistic Updates

```typescript
onMutate: async ({ exitId, status }) => {
  // Cancel outgoing refetches
  await queryClient.cancelQueries({ queryKey: exitKeys.all });
  
  // Snapshot for rollback
  const previousData = queryClient.getQueryData(exitKeys.detail(exitId));
  
  // Optimistically update
  queryClient.setQueryData(exitKeys.detail(exitId), (old: any) => ({
    ...old,
    status,
  }));
  
  return { previousData };
},
```

### Batch Operations

```typescript
// Batch create exits
const { mutate } = useBatchCreateExits();

mutate({
  exits: [
    { studentId: '1', reason: 'Clinic', destinationId: 'clinic' },
    { studentId: '2', reason: 'Office', destinationId: 'office' },
  ]
});
```

## Security Features

1. **Role-Based Access Control**
   - Only authorized roles can create/manage workflows
   - School-level data isolation
   - Profile verification on every operation

2. **Rate Limiting**
   - 20 exits per minute per teacher
   - Prevents abuse and accidental spam
   - Audit logging for rate limit violations

3. **Data Validation**
   - Input sanitization
   - Type safety with TypeScript
   - Database constraints enforcement

4. **Audit Trail**
   - Complete operation history
   - Actor tracking
   - Timestamp precision

## Testing

### Unit Tests

```typescript
describe('Exit Workflow', () => {
  it('should validate school hours', async () => {
    const result = await submitExitRequest({
      student_id: 'test-student',
      reason: 'Test',
      duration_minutes: 300, // 5 hours - should fail
    });
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('school ends');
  });

  it('should prevent concurrent exits', async () => {
    // Create first exit
    await submitExitRequest({ student_id: 'test-student', reason: 'Test 1' });
    
    // Try to create second exit
    const result = await submitExitRequest({ 
      student_id: 'test-student', 
      reason: 'Test 2' 
    });
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('already has an active exit');
  });
});
```

### Integration Tests

```typescript
describe('Exit Workflow Integration', () => {
  it('should complete full exit lifecycle', async () => {
    // Create exit
    const createResult = await submitExitRequest({
      student_id: 'test-student',
      reason: 'Medical',
      duration_minutes: 15,
    });
    expect(createResult.success).toBe(true);
    
    // Mark returned
    const returnResult = await markStudentReturned(
      createResult.exit_id!,
      'qr_scan'
    );
    expect(returnResult.success).toBe(true);
    expect(returnResult.actual_duration_minutes).toBeGreaterThan(0);
  });
});
```

## Monitoring and Analytics

### Key Metrics

1. **Behavior Metrics**
   - Incidents per day/week/month
   - Positive vs negative ratio
   - Severity distribution
   - Resolution time

2. **Exit Metrics**
   - Average exit duration
   - Overdue rate
   - Most common destinations
   - Peak exit times
   - Return verification method distribution

### Dashboard Queries

```typescript
// Get behavior trends
const { data: behaviorTrends } = useQuery({
  queryKey: ['behavior', 'trends', dateRange],
  queryFn: () => getBehaviorTrends(dateRange),
});

// Get exit analytics
const { data: exitAnalytics } = useQuery({
  queryKey: ['exits', 'analytics', dateRange],
  queryFn: () => getExitAnalytics(dateRange),
});
```

## Best Practices

1. **Always use workflow functions** instead of direct database mutations
2. **Use React Query hooks** for UI integration
3. **Handle errors gracefully** with user-friendly messages
4. **Validate inputs** before calling workflows
5. **Monitor audit logs** for suspicious patterns
6. **Review notifications** regularly to ensure proper routing
7. **Test edge cases** thoroughly (school hours, concurrent operations, etc.)

## Future Enhancements

1. **Behavior Workflow**
   - Parent notification integration
   - Behavior pattern detection (ML)
   - Intervention recommendations
   - Multi-language support for notifications

2. **Exit Workflow**
   - Geofencing for destination verification
   - Real-time location tracking (with consent)
   - Predictive overdue alerts
   - Integration with school bus system

## Support

For issues or questions:
- Check audit logs for detailed error information
- Review notification delivery status
- Verify role permissions
- Check rate limit status
- Contact system administrator

## Related Documentation

- [Security Documentation](./SECURITY.md)
- [Audit System](./AUDIT_SYSTEM.md)
- [Notification System](./NOTIFICATIONS.md)
- [Health Cards](./HEALTH_CARDS.md)
- [School Hours Configuration](./SCHOOL_HOURS.md)
