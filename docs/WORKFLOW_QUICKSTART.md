# Workflow System - Quick Start Guide 🚀

Get up and running with the workflow system in 5 minutes.

## 📋 What You Need to Know

The workflow system has **2 main workflows**:

1. **Behavior Workflow** - Track student behavior (positive & negative)
2. **Exit Workflow** - Manage student exits safely

Both workflows handle validation, notifications, and audit logging automatically.

---

## 🎭 Using Behavior Workflow

### Step 1: Import the Hook

```typescript
import { useCreateBehavior } from '@/lib/hooks/useBehaviorMutations';
```

### Step 2: Use in Your Component

```typescript
function BehaviorForm() {
  const { mutate, isPending, error } = useCreateBehavior();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    mutate({
      student_id: 'student-uuid',
      type: 'negative', // or 'positive'
      incident_type: 'disruption',
      severity_level: 'level_2', // level_1, level_2, level_3
      description: 'Student repeatedly interrupted class',
      incident_time: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit'}
      </button>
      {error && <p className="error">{error.message}</p>}
    </form>
  );
}
```

### That's It! ✅

The workflow automatically:
- ✅ Validates the data
- ✅ Saves to database
- ✅ Notifies the right people (based on severity)
- ✅ Creates audit log
- ✅ Shows success toast
- ✅ Updates cache

---

## 🚪 Using Exit Workflow

### Step 1: Import the Hooks

```typescript
import { 
  useCreateExit, 
  useMarkReturned 
} from '@/lib/hooks/useExitMutations';
```

### Step 2: Create Exit Request

```typescript
function ExitForm() {
  const createExit = useCreateExit();

  const handleCreateExit = (e) => {
    e.preventDefault();
    
    createExit.mutate({
      studentId: 'student-uuid',
      reason: 'Medical appointment',
      destinationId: 'clinic-uuid', // optional
      durationMinutes: 30,
    });
  };

  return (
    <form onSubmit={handleCreateExit}>
      {/* Your form fields */}
      <button type="submit" disabled={createExit.isPending}>
        {createExit.isPending ? 'Creating...' : 'Create Exit'}
      </button>
    </form>
  );
}
```

### Step 3: Mark Student Returned

```typescript
function ActiveExitsList() {
  const markReturned = useMarkReturned();

  const handleMarkReturned = (exitId) => {
    markReturned.mutate({
      exitId,
      verificationMethod: 'manual_button',
    }, {
      onError: (error) => {
        if (error.message === 'SCAN_REQUIRED') {
          // Random verification check triggered
          alert('Please scan student QR code');
          // Show your QR scanner component
        }
      }
    });
  };

  return (
    <div>
      {/* List of active exits */}
      <button onClick={() => handleMarkReturned('exit-uuid')}>
        Mark Returned
      </button>
    </div>
  );
}
```

### That's It! ✅

The workflow automatically:
- ✅ Validates (health card, school hours, concurrent exits)
- ✅ Auto-approves the exit
- ✅ Saves to database
- ✅ Notifies student affairs (and principal if >30 min)
- ✅ Monitors for overdue
- ✅ Sends alerts if late
- ✅ Verifies return (with random QR checks)
- ✅ Creates audit log
- ✅ Shows success toast
- ✅ Updates cache

---

## 🎯 Common Use Cases

### 1. Record Positive Behavior

```typescript
mutate({
  student_id: 'ahmed-123',
  type: 'positive',
  incident_type: 'helping_others',
  severity_level: 'level_2',
  description: 'Helped classmates with homework',
  incident_time: new Date().toISOString(),
});
```

### 2. Record Negative Behavior (High Severity)

```typescript
mutate({
  student_id: 'student-456',
  type: 'negative',
  incident_type: 'fighting',
  severity_level: 'level_3', // High severity
  description: 'Physical altercation in hallway',
  incident_time: new Date().toISOString(),
});
// Automatically notifies principal, vice principal, and student affairs
```

### 3. Quick Exit (15 minutes)

```typescript
createExit.mutate({
  studentId: 'fatima-789',
  reason: 'Bathroom',
  durationMinutes: 15,
});
// Automatically validates and approves
```

### 4. Long Exit (Medical)

```typescript
createExit.mutate({
  studentId: 'omar-321',
  reason: 'Doctor appointment',
  destinationId: 'clinic-uuid',
  durationMinutes: 60,
});
// Automatically notifies principal (>30 min)
```

### 5. Mark Returned with QR Scan

```typescript
const markReturnedByQR = useMarkReturnedByQR();

markReturnedByQR.mutate({
  studentQRData: 'STUDENT:123',
  expectedExitId: 'exit-uuid',
});
// Verifies QR matches student and marks returned
```

---

## 🔍 Checking Status

### Check if Mutation is Loading

```typescript
const { mutate, isPending } = useCreateExit();

if (isPending) {
  return <Spinner />;
}
```

### Handle Errors

```typescript
const { mutate, error, isError } = useCreateExit();

if (isError) {
  return <ErrorMessage>{error.message}</ErrorMessage>;
}
```

### Handle Success

```typescript
const { mutate, isSuccess } = useCreateExit();

useEffect(() => {
  if (isSuccess) {
    console.log('Exit created successfully!');
    // Redirect or show success message
  }
}, [isSuccess]);
```

### Get Data from Mutation

```typescript
const { mutate, data } = useCreateExit();

mutate(exitData, {
  onSuccess: (result) => {
    console.log('Exit ID:', result.id);
    console.log('Expected return:', result.expected_return_at);
  }
});
```

---

## 🚨 Error Handling

### Common Errors

```typescript
// Student already has active exit
"Student already has an active exit request"

// Health card limit reached
"Student has reached daily exit limit (3 exits)"

// After school hours
"Exit duration too long. Only 45 minutes remaining until school ends at 14:30"

// Random verification required
"SCAN_REQUIRED" // Special error code
```

### Handling Special Errors

```typescript
markReturned.mutate(data, {
  onError: (error) => {
    if (error.message === 'SCAN_REQUIRED') {
      // Show QR scanner
      setShowQRScanner(true);
    } else if (error.message.includes('already has an active exit')) {
      // Show active exit details
      showActiveExitDialog();
    } else {
      // Generic error
      toast.error(error.message);
    }
  }
});
```

---

## 📊 Querying Data

### Get Student's Behavior History

```typescript
import { getStudentBehaviorHistory } from '@/lib/workflows/behavior-workflow';

const history = await getStudentBehaviorHistory('student-id', {
  limit: 10,
  behavior_type: 'negative',
});

if (history.success) {
  console.log('Incidents:', history.data);
}
```

### Get Active Exits

```typescript
import { getActiveExits } from '@/lib/workflows/exit-workflow';

const exits = await getActiveExits({
  includeOverdue: true,
  limit: 20,
});

if (exits.success) {
  console.log('Active exits:', exits.data);
}
```

### Get Overdue Exits

```typescript
import { getOverdueExits } from '@/lib/workflows/exit-workflow';

const overdue = await getOverdueExits({ limit: 10 });

if (overdue.success) {
  console.log('Overdue exits:', overdue.data);
}
```

---

## 🎨 UI Examples

### Loading State

```typescript
function ExitButton() {
  const { mutate, isPending } = useCreateExit();

  return (
    <button 
      onClick={() => mutate(exitData)}
      disabled={isPending}
      className={isPending ? 'opacity-50 cursor-not-allowed' : ''}
    >
      {isPending ? (
        <>
          <Spinner className="mr-2" />
          Creating...
        </>
      ) : (
        'Create Exit'
      )}
    </button>
  );
}
```

### Error Display

```typescript
function ExitForm() {
  const { mutate, error, isError } = useCreateExit();

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* Form fields */}
      </form>
      
      {isError && (
        <div className="bg-red-50 border border-red-200 rounded p-4 mt-4">
          <p className="text-red-800 font-medium">Error</p>
          <p className="text-red-600">{error.message}</p>
        </div>
      )}
    </div>
  );
}
```

### Success Feedback

```typescript
function BehaviorForm() {
  const { mutate, isSuccess } = useCreateBehavior();

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* Form fields */}
      </form>
      
      {isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded p-4 mt-4">
          <p className="text-green-800 font-medium">✅ Success!</p>
          <p className="text-green-600">Behavior recorded successfully</p>
        </div>
      )}
    </div>
  );
}
```

---

## 🔧 Advanced Usage

### Batch Create Exits

```typescript
import { useBatchCreateExits } from '@/lib/hooks/useExitMutations';

function BulkExitForm() {
  const batchCreate = useBatchCreateExits();

  const handleBulkCreate = () => {
    batchCreate.mutate({
      exits: [
        { studentId: '1', reason: 'Clinic', durationMinutes: 20 },
        { studentId: '2', reason: 'Office', durationMinutes: 15 },
        { studentId: '3', reason: 'Library', durationMinutes: 30 },
      ]
    });
  };

  return (
    <button onClick={handleBulkCreate}>
      Create Multiple Exits
    </button>
  );
}
```

### Update Behavior Status

```typescript
import { useUpdateBehaviorStatus } from '@/lib/hooks/useBehaviorMutations';

function BehaviorActions() {
  const updateStatus = useUpdateBehaviorStatus();

  const handleResolve = (incidentId) => {
    updateStatus.mutate({
      incidentId,
      status: 'resolved',
    });
  };

  return (
    <button onClick={() => handleResolve(123)}>
      Mark as Resolved
    </button>
  );
}
```

### Optimistic Updates

```typescript
// The hooks already handle optimistic updates automatically!
// When you mark an exit as returned, the UI updates immediately
// If the request fails, it automatically rolls back

const markReturned = useMarkReturned();

markReturned.mutate({ exitId: '123' });
// UI updates immediately ⚡
// If error occurs, automatically rolls back 🔄
```

---

## 📚 Next Steps

1. **Read the detailed docs**: [WORKFLOW_EXPLAINED.md](./WORKFLOW_EXPLAINED.md)
2. **See visual guides**: [WORKFLOW_VISUAL_GUIDE.md](./WORKFLOW_VISUAL_GUIDE.md)
3. **Technical details**: [WORKFLOW_SYSTEM.md](./WORKFLOW_SYSTEM.md)
4. **Implementation summary**: [WORKFLOW_IMPLEMENTATION_SUMMARY.md](../WORKFLOW_IMPLEMENTATION_SUMMARY.md)

---

## 🆘 Troubleshooting

### Issue: Toast notifications not showing

**Solution**: Make sure the toast utility is imported and initialized:
```typescript
import { toast } from '@/lib/utils/toast';
```

### Issue: "User not authenticated" error

**Solution**: Ensure user is logged in before calling mutations:
```typescript
const { data: session } = useSession();

if (!session) {
  return <LoginPrompt />;
}
```

### Issue: Cache not updating

**Solution**: The hooks handle cache invalidation automatically. If you're using custom queries, make sure to use the correct query keys:
```typescript
import { exitKeys } from '@/lib/hooks/useExitMutations';

useQuery({
  queryKey: exitKeys.active(),
  queryFn: getActiveExits,
});
```

### Issue: TypeScript errors

**Solution**: Make sure you're using the correct types:
```typescript
import type { Database } from '@/types/database.types';

type ExitRequest = Database['public']['Tables']['exit_requests']['Row'];
```

---

## ✅ Checklist

Before deploying:

- [ ] Test behavior workflow (positive & negative)
- [ ] Test exit workflow (create & return)
- [ ] Test overdue detection
- [ ] Test QR verification
- [ ] Test notifications
- [ ] Test error handling
- [ ] Test with different user roles
- [ ] Test health card rules
- [ ] Test school hours validation
- [ ] Review audit logs

---

## 🎉 You're Ready!

You now know how to:
- ✅ Create behavior incidents
- ✅ Create exit requests
- ✅ Mark students returned
- ✅ Handle errors
- ✅ Query data
- ✅ Use advanced features

The workflows handle all the complex logic automatically. Just call the hooks and let the system do the rest! 🚀

**Questions?** Check the [full documentation](./WORKFLOW_SYSTEM.md) or ask your team lead.
