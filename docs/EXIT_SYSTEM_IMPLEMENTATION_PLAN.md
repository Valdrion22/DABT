# Exit System Implementation Plan - Part 2

**Status:** Implementation Required  
**Priority:** High  
**Last Updated:** 2026-04-26

## Executive Summary

Current exit system has basic flow but missing critical features from Part 2 requirements:
- ❌ No health card duration calculation
- ❌ No student context before exit
- ❌ No destination preference/caching
- ❌ No active exit display with countdown
- ❌ No late warning escalation
- ❌ No class handover logic
- ❌ Limited offline support
- ✅ Basic exit creation works
- ✅ Return button exists
- ✅ Scanner integration exists

---

## Gap Analysis

### 1. Destination System

**Current State:**
- Hardcoded destinations in step-2-destination.tsx
- No preference tracking
- No "bathroom" guarantee
- No usage-based sorting

**Required:**
- Bathroom must always exist
- Most-used destinations appear first per teacher
- Destination preference cache
- Smart sorting based on usage

**Implementation:**
```typescript
// src/lib/cache/destination-preferences.ts
interface DestinationPreference {
  teacherId: string;
  destinationId: string;
  usageCount: number;
  lastUsed: Date;
}

export async function getTeacherDestinationPreferences(teacherId: string) {
  // Check cache first
  const cached = await cacheManager.get(`dest_pref_${teacherId}`);
  if (cached) return cached;
  
  // Query exit_requests grouped by destination
  const { data } = await supabase
    .from('exit_requests')
    .select('destination_id')
    .eq('requested_by', teacherId)
    .gte('requested_at', thirtyDaysAgo());
  
  // Count and sort
  const counts = data.reduce((acc, req) => {
    acc[req.destination_id] = (acc[req.destination_id] || 0) + 1;
    return acc;
  }, {});
  
  // Cache for 1 hour
  await cacheManager.set(`dest_pref_${teacherId}`, counts, 3600);
  return counts;
}
```

### 2. Student Context Display

**Current State:**
- No context shown before exit creation
- No health card preview
- No recent exit history
- No warnings

**Required:**
- Show student context when selected
- Display active health card
- Show recent exits today
- Show behavior notes if visible
- Show current status (already out, late, etc.)

**Implementation:**
```typescript
// src/lib/api/server/queries/student-exit-context.ts
export async function getStudentExitContext(studentId: number, schoolId: string) {
  const [student, healthCards, todayExits, activeExit, behaviorNotes] = await Promise.all([
    supabase.from('students').select('*').eq('id', studentId).single(),
    supabase.from('health_cards').select('*').eq('student_id', studentId).eq('is_active', true),
    supabase.from('exit_requests')
      .select('*')
      .eq('student_id', studentId)
      .gte('requested_at', startOfToday())
      .order('requested_at', { ascending: false }),
    supabase.from('exit_requests')
      .select('*')
      .eq('student_id', studentId)
      .in('status', ['approved', 'overdue'])
      .maybeSingle(),
    supabase.from('behavior_incidents')
      .select('*')
      .eq('student_id', studentId)
      .gte('incident_time', sevenDaysAgo())
      .order('incident_time', { ascending: false })
      .limit(3)
  ]);
  
  return {
    student: student.data,
    healthCards: healthCards.data || [],
    todayExits: todayExits.data || [],
    activeExit: activeExit.data,
    behaviorNotes: behaviorNotes.data || [],
    warnings: generateWarnings(student.data, activeExit.data, todayExits.data)
  };
}

function generateWarnings(student, activeExit, todayExits) {
  const warnings = [];
  
  if (activeExit) {
    warnings.push({
      level: 'error',
      message: 'Student is currently outside',
      destination: activeExit.destination_id
    });
  }
  
  if (todayExits.length >= 3) {
    warnings.push({
      level: 'warning',
      message: `Student has exited ${todayExits.length} times today`
    });
  }
  
  if (student.attendance_status === 'late') {
    warnings.push({
      level: 'info',
      message: 'Student was late today'
    });
  }
  
  return warnings;
}
```

### 3. Health Card Duration Calculation

**Current State:**
- Health cards exist in DB
- Health card display component exists
- ❌ NO duration calculation logic
- ❌ NO minimum enforcement
- ❌ NO teacher restriction

**Required:**
```typescript
// src/lib/exits/duration-calculator.ts
interface DurationCalculationInput {
  studentId: number;
  schoolId: string;
  destinationId: string;
  teacherId: string;
  currentTime: Date;
}

interface DurationCalculationResult {
  allowedMinutes: number;
  minimumMinutes: number;
  reason: string;
  source: 'default' | 'health_card_permanent' | 'health_card_temporary' | 'exit_card';
  canTeacherReduce: boolean;
  healthCardApplied: boolean;
  exitCardApplied: boolean;
  warnings: string[];
}

export async function calculateExitAllowedDuration(
  input: DurationCalculationInput
): Promise<DurationCalculationResult> {
  const { studentId, schoolId, destinationId } = input;
  
  // Get default duration for destination
  const destination = getDestinationById(destinationId);
  let allowedMinutes = destination?.defaultDuration || 15;
  let minimumMinutes = allowedMinutes;
  let source: DurationCalculationResult['source'] = 'default';
  let canTeacherReduce = true;
  let healthCardApplied = false;
  const warnings: string[] = [];
  
  // Check for active health card
  const { data: healthCard } = await supabase
    .from('health_cards')
    .select('*')
    .eq('student_id', studentId)
    .eq('is_active', true)
    .maybeSingle();
  
  if (healthCard) {
    healthCardApplied = true;
    
    // Apply health card rules
    if (healthCard.min_exit_duration_minutes) {
      if (healthCard.min_exit_duration_minutes > allowedMinutes) {
        allowedMinutes = healthCard.min_exit_duration_minutes;
        minimumMinutes = healthCard.min_exit_duration_minutes;
        canTeacherReduce = false;
        source = healthCard.condition_type === 'temporary' 
          ? 'health_card_temporary' 
          : 'health_card_permanent';
        
        warnings.push(
          `Health card requires minimum ${minimumMinutes} minutes for this destination`
        );
      }
    }
    
    // Check max exits per day
    if (healthCard.max_exits_per_day) {
      const todayCount = await getStudentExitCountForToday(supabase, schoolId, studentId);
      if (todayCount >= healthCard.max_exits_per_day) {
        throw new Error(
          `Student has reached daily exit limit (${healthCard.max_exits_per_day})`
        );
      }
    }
    
    // Check period restrictions
    const currentPeriod = await getCurrentPeriodInfo(supabase, schoolId);
    if (currentPeriod) {
      if (currentPeriod.period_type === 'assembly' && !healthCard.allow_assembly_entry) {
        throw new Error('Student cannot exit during assembly per health card');
      }
      if (currentPeriod.period_type === 'recess' && !healthCard.allow_recess_entry) {
        throw new Error('Student cannot exit during recess per health card');
      }
    }
  }
  
  return {
    allowedMinutes,
    minimumMinutes,
    reason: `${source} - ${destination?.name_en || 'Unknown'}`,
    source,
    canTeacherReduce,
    healthCardApplied,
    exitCardApplied: false,
    warnings
  };
}
```

### 4. Active Exit Display with Countdown

**Current State:**
- exits-client.tsx shows recent departures
- ❌ NO live countdown
- ❌ NO remaining time display
- ❌ NO overdue visual escalation

**Required:**
```typescript
// Component: src/features/exits/components/active-exit-card.tsx
interface ActiveExitCardProps {
  exit: ExitRequest;
  student: Student;
  onReturn: (exitId: string) => void;
}

export function ActiveExitCard({ exit, student, onReturn }: ActiveExitCardProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [overdueMinutes, setOverdueMinutes] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const expectedReturn = new Date(exit.expected_return_at);
      const diff = expectedReturn.getTime() - now.getTime();
      
      if (diff > 0) {
        setTimeRemaining(Math.floor(diff / 60000)); // minutes
        setOverdueMinutes(0);
      } else {
        setTimeRemaining(0);
        setOverdueMinutes(Math.floor(Math.abs(diff) / 60000));
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [exit.expected_return_at]);
  
  const getOverdueLevel = (): 'none' | 'yellow' | 'orange' | 'red' => {
    if (overdueMinutes === 0) return 'none';
    if (overdueMinutes <= 5) return 'yellow';
    if (overdueMinutes <= 10) return 'orange';
    return 'red';
  };
  
  const overdueLevel = getOverdueLevel();
  
  return (
    <motion.div
      layout
      className={`rounded-2xl p-4 border-2 ${
        overdueLevel === 'red' ? 'bg-red-50 border-red-300 animate-pulse' :
        overdueLevel === 'orange' ? 'bg-orange-50 border-orange-300' :
        overdueLevel === 'yellow' ? 'bg-yellow-50 border-yellow-300' :
        'bg-white border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
            <span className="font-bold text-purple-700">
              {getInitials(student.full_name_ar)}
            </span>
          </div>
          <div>
            <p className="font-bold text-slate-900">{student.full_name_ar}</p>
            <p className="text-sm text-slate-600">
              {getDestinationName(exit.destination_id)}
            </p>
          </div>
        </div>
        
        <div className="text-right">
          {timeRemaining > 0 ? (
            <>
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                {timeRemaining}m
              </div>
              <div className="text-xs text-slate-600">remaining</div>
            </>
          ) : (
            <>
              <div className={`text-2xl font-bold tabular-nums ${
                overdueLevel === 'red' ? 'text-red-600' :
                overdueLevel === 'orange' ? 'text-orange-600' :
                'text-yellow-600'
              }`}>
                +{overdueMinutes}m
              </div>
              <div className="text-xs text-red-600 font-bold">OVERDUE</div>
            </>
          )}
        </div>
      </div>
      
      <div className="mt-3 flex items-center gap-2">
        <ReturnButton
          exitId={exit.id}
          studentName={student.full_name_ar}
          requiresScan={exit.requires_scan_return}
          overdueLevel={overdueLevel}
        />
      </div>
    </motion.div>
  );
}
```

### 5. Late Warning Escalation System

**Current State:**
- checkOverdueExitsClient() exists
- Runs every 30 seconds client-side
- ❌ NO escalation levels
- ❌ NO alert log creation
- ❌ NO admin notification data

**Required:**
```typescript
// src/lib/exits/warning-escalation.ts
interface WarningLevel {
  level: 1 | 2 | 3;
  name_en: string;
  name_ar: string;
  color: string;
  requiresAdminAttention: boolean;
}

const WARNING_LEVELS: WarningLevel[] = [
  {
    level: 1,
    name_en: 'Late Return Notice',
    name_ar: 'تنبيه تأخر عن العودة',
    color: 'yellow',
    requiresAdminAttention: false
  },
  {
    level: 2,
    name_en: 'Extended Delay Alert',
    name_ar: 'تنبيه تأخر ممتد',
    color: 'orange',
    requiresAdminAttention: true
  },
  {
    level: 3,
    name_en: 'Urgent Follow-up Required',
    name_ar: 'متابعة عاجلة مطلوبة',
    color: 'red',
    requiresAdminAttention: true
  }
];

export async function escalateLateReturns() {
  const supabase = createClient();
  
  // Get all approved exits
  const { data: activeExits } = await supabase
    .from('exit_requests')
    .select(`
      *,
      students (id, full_name_ar, grade, section),
      health_cards (extra_time_minutes)
    `)
    .in('status', ['approved', 'overdue']);
  
  if (!activeExits) return;
  
  const now = new Date();
  
  for (const exit of activeExits) {
    const expectedReturn = new Date(exit.expected_return_at);
    const overdueMs = now.getTime() - expectedReturn.getTime();
    const overdueMinutes = Math.floor(overdueMs / 60000);
    
    if (overdueMinutes <= 0) continue;
    
    // Determine warning level
    let warningLevel: WarningLevel;
    let overdueLevel: 'yellow' | 'orange' | 'red';
    
    if (overdueMinutes <= 5) {
      warningLevel = WARNING_LEVELS[0];
      overdueLevel = 'yellow';
    } else if (overdueMinutes <= 10) {
      warningLevel = WARNING_LEVELS[1];
      overdueLevel = 'orange';
    } else {
      warningLevel = WARNING_LEVELS[2];
      overdueLevel = 'red';
    }
    
    // Update exit status
    await supabase
      .from('exit_requests')
      .update({
        status: 'overdue',
        overdue_level: overdueLevel
      })
      .eq('id', exit.id);
    
    // Create alert log if admin attention required
    if (warningLevel.requiresAdminAttention) {
      await supabase
        .from('alert_log')
        .insert({
          school_id: exit.school_id,
          alert_type: 'exit_overdue',
          severity: warningLevel.level === 3 ? 'critical' : 'high',
          title: warningLevel.name_en,
          title_ar: warningLevel.name_ar,
          message: `Student ${exit.students.full_name_ar} is ${overdueMinutes} minutes overdue from ${exit.destination_id}`,
          student_id: exit.student_id,
          teacher_id: exit.requested_by,
          related_entity_type: 'exit_request',
          related_entity_id: exit.id,
          metadata: {
            overdueMinutes,
            destination: exit.destination_id,
            expectedReturn: exit.expected_return_at,
            warningLevel: warningLevel.level
          }
        });
    }
  }
}
```

### 6. Class Handover Logic

**Current State:**
- ❌ NO handover tracking
- ❌ NO period change detection
- ❌ NO responsibility transfer

**Required:**
```typescript
// src/lib/exits/class-handover.ts
export async function handleClassHandover() {
  const supabase = createClient();
  
  // Get current period
  const currentPeriod = await getCurrentPeriodInfo(supabase, schoolId);
  
  // Get active exits from previous periods
  const { data: activeExits } = await supabase
    .from('exit_requests')
    .select('*, class_sessions!inner(*)')
    .eq('status', 'approved')
    .neq('class_sessions.period_id', currentPeriod.id);
  
  for (const exit of activeExits || []) {
    // Mark as handed over
    await supabase
      .from('exit_requests')
      .update({
        exit_responsibility_status: 'handed_over',
        handover_at: new Date().toISOString(),
        handover_reason: 'Period ended while student was out'
      })
      .eq('id', exit.id);
    
    // Create alert for student affairs
    await supabase
      .from('alert_log')
      .insert({
        school_id: exit.school_id,
        alert_type: 'exit_handover',
        severity: 'medium',
        title: 'Student Exit Handover',
        message: `Student still out after period change`,
        student_id: exit.student_id,
        related_entity_type: 'exit_request',
        related_entity_id: exit.id
      });
  }
}
```

### 7. Offline Support Enhancement

**Current State:**
- Basic cache exists
- ❌ NO offline exit creation
- ❌ NO pending sync queue
- ❌ NO conflict resolution

**Required:**
```typescript
// src/lib/cache/offline-exits.ts
interface PendingExit {
  id: string; // local UUID
  studentId: number;
  destinationId: string;
  reason: string;
  durationMinutes: number;
  createdAt: Date;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
}

export async function createExitOffline(exitData: Omit<PendingExit, 'id' | 'syncStatus' | 'retryCount'>) {
  const pendingExit: PendingExit = {
    ...exitData,
    id: crypto.randomUUID(),
    syncStatus: 'pending',
    retryCount: 0
  };
  
  // Store in IndexedDB
  await idb.set(`pending_exit_${pendingExit.id}`, pendingExit);
  
  // Add to sync queue
  await addToSyncQueue('exit', pendingExit.id);
  
  return pendingExit;
}

export async function syncPendingExits() {
  const pendingExits = await idb.getAll('pending_exit_*');
  
  for (const exit of pendingExits) {
    if (exit.syncStatus === 'syncing') continue;
    
    try {
      // Mark as syncing
      await idb.set(`pending_exit_${exit.id}`, { ...exit, syncStatus: 'syncing' });
      
      // Attempt sync
      const result = await createExitRequest(
        exit.studentId,
        exit.reason,
        exit.destinationId,
        exit.durationMinutes
      );
      
      if (result.success) {
        // Remove from pending
        await idb.delete(`pending_exit_${exit.id}`);
      } else {
        // Mark as failed, increment retry
        await idb.set(`pending_exit_${exit.id}`, {
          ...exit,
          syncStatus: 'failed',
          retryCount: exit.retryCount + 1
        });
      }
    } catch (error) {
      console.error('Sync failed:', error);
      await idb.set(`pending_exit_${exit.id}`, {
        ...exit,
        syncStatus: 'failed',
        retryCount: exit.retryCount + 1
      });
    }
  }
}
```

---

## Implementation Priority

### Phase 1: Critical (Week 1)
1. ✅ Health card duration calculation
2. ✅ Student context display
3. ✅ Active exit countdown
4. ✅ Late warning escalation

### Phase 2: Important (Week 2)
5. ✅ Destination preferences
6. ✅ Class handover logic
7. ✅ Alert log creation

### Phase 3: Enhancement (Week 3)
8. ✅ Offline support
9. ✅ Conflict resolution
10. ✅ Admin dashboard integration

---

## Database Schema Additions

```sql
-- Add handover tracking to exit_requests
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS exit_responsibility_status TEXT DEFAULT 'original_teacher';
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS original_teacher_id UUID;
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS original_period_id UUID;
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS current_responsible_teacher_id UUID;
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS handover_at TIMESTAMPTZ;
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS handover_reason TEXT;

-- Add overdue level tracking
ALTER TABLE exit_requests ADD COLUMN IF NOT EXISTS overdue_level TEXT CHECK (overdue_level IN ('yellow', 'orange', 'red', 'none'));

-- Ensure alert_log has metadata column
ALTER TABLE alert_log ADD COLUMN IF NOT EXISTS metadata JSONB;
```

---

## Testing Checklist

### Unit Tests
- [ ] calculateExitAllowedDuration() with no health card
- [ ] calculateExitAllowedDuration() with permanent health card
- [ ] calculateExitAllowedDuration() with temporary health card
- [ ] calculateExitAllowedDuration() with max exits reached
- [ ] getStudentExitContext() returns correct warnings
- [ ] escalateLateReturns() creates correct alert levels
- [ ] handleClassHandover() marks exits correctly

### Integration Tests
- [ ] Create exit with health card applies minimum duration
- [ ] Teacher cannot reduce below health card minimum
- [ ] Active exit countdown updates every second
- [ ] Overdue exit changes color at correct thresholds
- [ ] Return button shows scan requirement when needed
- [ ] Offline exit syncs when connection returns
- [ ] Class handover creates alert for student affairs

### E2E Tests
- [ ] Full exit flow: select student → see context → create exit → countdown → return
- [ ] Health card student bathroom exit uses 7+ minutes
- [ ] Temporary health card student uses 10+ minutes
- [ ] Student with max exits per day is blocked
- [ ] Overdue exit escalates from yellow → orange → red
- [ ] Class ends while student out → handover alert created

---

## Success Criteria

Exit system Part 2 complete when:
- ✅ Bathroom destination always exists
- ✅ Most-used destinations appear first
- ✅ Student context shows before exit
- ✅ Health card rules enforced
- ✅ Teacher cannot reduce below minimum
- ✅ Active exits show live countdown
- ✅ Late warnings escalate correctly
- ✅ Admin alerts created for Level 2/3
- ✅ Class handover works
- ✅ Offline exits sync
- ✅ All tests pass
- ✅ Arabic + English complete
- ✅ No excessive Supabase requests

---

**Next Steps:**
1. Review this plan
2. Implement Phase 1 functions
3. Update exit wizard to use new logic
4. Add active exit countdown component
5. Test health card scenarios
6. Deploy and monitor
