# Behavior Wizard - Detailed Step-by-Step Guide

## Complete 6-Step Workflow

This document provides a comprehensive breakdown of each step in the behavior recording wizard, including UI elements, user interactions, and technical implementation details.

---

## Step 0: Choose Behavior Type

### Purpose
Determine whether this is a positive (good) or negative (bad) behavior incident.

### UI Elements

#### Header
- **Icon**: Sparkles icon in purple gradient circle (w-20 h-20)
- **Title**: "Behavior Type" with animated gradient text
- **Subtitle**: "Is this a good or bad behavior?"
- **Badge**: "Quick & Easy Recording" with lightning bolt icon

#### Two Main Cards

**1. Good Behavior Card (Positive)**
- **Color Scheme**: Emerald green gradient (#10B981 → #059669 → #047857)
- **Icon**: ThumbsUp icon in gradient circle
- **Badge**: "⭐ Rewards"
- **Title**: 
  - English: "Good Behavior"
  - Arabic: "سلوك إيجابي"
- **Description**:
  - English: "Reward positive actions with stars"
  - Arabic: "كافئ التصرفات الإيجابية بالنجوم"
- **Examples**:
  - Excellent homework / واجب ممتاز
  - Helping classmates / مساعدة الزملاء
  - Leadership / القيادة

**2. Bad Behavior Card (Negative)**
- **Color Scheme**: Red gradient (#EF4444 → #DC2626 → #B91C1C)
- **Icon**: ThumbsDown icon in gradient circle
- **Badge**: "⚠️ Violations"
- **Title**:
  - English: "Bad Behavior"
  - Arabic: "سلوك سلبي"
- **Description**:
  - English: "Record violations with severity levels"
  - Arabic: "سجل المخالفات مع مستويات الخطورة"
- **Examples**:
  - Classroom disruption / إزعاج الصف
  - Disrespect / عدم الاحترام
  - Missing homework / عدم إحضار الواجب

### Interactions
- **3D Tilt Effect**: Cards tilt based on mouse position
- **Hover Effects**: 
  - Glow animation around card
  - Animated gradient orbs
  - Shimmer effect across card
  - Arrow appears on right side
  - Bottom accent line expands
- **Click**: Selects behavior type and advances to Step 1

### Technical Details
- Uses Framer Motion for animations
- 3D perspective with rotateX/rotateY transforms
- Spring animations for smooth transitions
- Gradient backgrounds with blur effects

---

## Step 1: Select Student

### Purpose
Identify which student the behavior incident involves.

### Two Modes Available

#### Mode A: List View (Default)

**Header**
- **Icon**: Users icon in blue gradient
- **Title**: "Who?"
- **Subtitle**: "Select the student or scan their card"

**Quick Action Buttons**
1. **Scan Card** (Purple gradient)
   - Icon: QrCode
   - Text: "Quick & Easy"
   - Action: Switches to Scanner Mode
   
2. **Browse List** (White with border)
   - Icon: Users
   - Text: "Search manually"
   - Currently active

**Search Bar**
- Placeholder: "Search by name or number..."
- Icon: Search icon on left
- Filters by: Arabic name, English name, student number
- Real-time filtering

**Student Grid**
- Layout: Responsive grid (1-4 columns based on screen size)
- Shows up to 20 students
- Label: "Recent Students" with lightning icon

**Student Card Components**
Each card includes:
- **Avatar**: Circular with first letter of Arabic name
- **Selection Checkmark**: Top-right corner (animated)
- **Name**: Arabic name (RTL) in bold
- **Secondary Info**: English name or grade level
- **Badges**: 
  - Grade level badge
  - Student number badge
- **3D Tilt Effect**: On hover
- **Selection State**: 
  - Blue gradient background when selected
  - Glow effect
  - Bottom accent line
  - Animated checkmark

#### Mode B: Scanner View

**Header**
- **Icon**: QrCode icon in purple gradient
- **Title**: "Scan Student Card"
- **Subtitle**: "Hold the card up to the scanner"

**Scanner Area**
- Large square frame (aspect-square)
- Dashed purple border
- Corner markers (4 corners)
- Scanning animation (moving gradient)
- Center icon:
  - QrCode icon (when waiting)
  - CheckCircle icon (when scanned)

**Status Indicator**
- **Ready**: Purple badge with pulsing dot "Ready to Scan"
- **Scanned**: Green badge with checkmark "Student Scanned!"

**Manual Input**
- Text input for student ID
- Enter key to submit
- "Switch to List View" button

### Interactions
- **Card Selection**: Click student card → Auto-advance to Step 2
- **Scanner**: Scan card or enter ID → Auto-advance to Step 2
- **Mode Switch**: Toggle between List and Scanner views
- **Search**: Real-time filtering of student list

### Technical Details
- Uses `useStudents()` hook for data
- Filters students client-side
- Limits display to 20 students for performance
- Auto-continues after 150ms delay on selection

---

## Step 2: Select Behavior Category

### Purpose
Choose the specific behavior from categorized options.

### UI Structure

#### Header
- **Icon**: Star (positive) or Warning (negative) in gradient
- **Title**: 
  - Positive: "What did they do well?"
  - Negative: "What happened?"
- **Subtitle**:
  - Positive: "Select the positive behavior"
  - Negative: "Select the violation type"

### Categories

#### For Good Behaviors (Positive)

**1. Academic Excellence** 📚
- Color: Blue gradient (from-blue-500 to-blue-600)
- Behaviors:
  - ✍️ Excellent Homework / واجب منزلي ممتاز
  - 🙋 Active Class Participation / مشاركة فعالة في الصف
  - 🤝 Helping Classmates / مساعدة الزملاء
  - 💡 Creative Thinking / تفكير إبداعي

**2. Character & Conduct** ⭐
- Color: Amber gradient (from-amber-500 to-amber-600)
- Behaviors:
  - 🙏 Respect for Others / احترام الآخرين
  - 💎 Honesty & Integrity / الصدق والأمانة
  - 👑 Leadership & Initiative / القيادة والمبادرة
  - 🎯 Responsibility / المسؤولية

**3. Social Skills** 🤗
- Color: Purple gradient (from-purple-500 to-purple-600)
- Behaviors:
  - 👥 Teamwork / العمل الجماعي
  - 💝 Kindness & Empathy / اللطف والتعاطف
  - 🕊️ Conflict Resolution / حل النزاعات

#### For Bad Behaviors (Negative)

**1. Classroom Behavior** 🏫
- Color: Orange gradient (from-orange-500 to-orange-600)
- Behaviors:
  - 📢 Class Disruption / إزعاج الصف
  - 🙉 Not Listening / عدم الاستماع
  - 🗣️ Talking Without Permission / الحديث بدون إذن
  - 😴 Sleeping in Class / النوم في الصف
  - 📱 Phone Usage / استخدام الهاتف

**2. Academic Violations** 📝
- Color: Red gradient (from-red-500 to-red-600)
- Behaviors:
  - 📋 Missing Homework / عدم إحضار الواجب
  - 🚫 Cheating / الغش
  - 📚 Missing Materials / عدم إحضار الأدوات
  - ⏰ Late Submission / تأخر في التسليم

**3. General Conduct** ⚠️
- Color: Rose gradient (from-rose-500 to-rose-600)
- Behaviors:
  - 😤 Disrespect / عدم الاحترام
  - 🥊 Fighting / الشجار
  - 😠 Bullying / التنمر
  - 🔨 Vandalism / إتلاف الممتلكات
  - 🤬 Inappropriate Language / لغة غير لائقة

**4. Attendance & Discipline** 🕐
- Color: Gray gradient (from-gray-500 to-gray-600)
- Behaviors:
  - ⏱️ Tardiness / التأخر
  - 🚪 Skipping Class / الغياب بدون عذر
  - 🏃 Leaving Without Permission / المغادرة بدون إذن

### Interactions
- **Category Expansion**: Click category header to expand/collapse
- **Chevron Animation**: Rotates 180° when expanded
- **Behavior Selection**: Click behavior button → Auto-advance to Step 3
- **Grid Layout**: 2 columns for behavior buttons
- **Selection State**: Gradient background when selected

### Technical Details
- First category expanded by default
- AnimatePresence for smooth expand/collapse
- Height animation for category content
- Staggered animations for behavior buttons

---

## Step 3: Set Severity/Reward Level

### Purpose
Determine the intensity of the behavior (stars for positive, severity for negative).

### UI Structure

#### Header
- **Icon**: Star (positive) or Warning (negative) in gradient
- **Title**:
  - Positive: "How many stars?"
  - Negative: "How serious?"
- **Subtitle**:
  - Positive: "Choose the reward level"
  - Negative: "Choose the severity level"

### Levels

#### For Good Behaviors (Stars)

**⭐ Level 1 - One Star**
- **Color**: Emerald (#10B981)
- **Arabic**: نجمة واحدة
- **English**: 1 Star
- **Description**: 
  - Arabic: سلوك جيد
  - English: Good behavior
- **Visual**: 1 star icon filled

**⭐⭐ Level 2 - Two Stars**
- **Color**: Amber (#F59E0B)
- **Arabic**: نجمتان
- **English**: 2 Stars
- **Description**:
  - Arabic: سلوك ممتاز
  - English: Excellent behavior
- **Visual**: 2 star icons filled

**⭐⭐⭐ Level 3 - Three Stars**
- **Color**: Purple (#8B5CF6)
- **Arabic**: ثلاث نجوم
- **English**: 3 Stars
- **Description**:
  - Arabic: سلوك استثنائي
  - English: Outstanding behavior
- **Visual**: 3 star icons filled

#### For Bad Behaviors (Severity)

**🟡 Level 1 - Private**
- **Color**: Amber (#F59E0B)
- **Arabic**: المستوى الأول
- **English**: Level 1 - Private
- **Description**:
  - Arabic: يسجل من قبل المعلم فقط، لا يراه أحد آخر
  - English: Recorded by teacher only, no one else can see it
- **Visibility Badge**: "👁️ Teacher Only"
- **Icon**: AlertTriangle
- **Use Case**: Minor infractions, internal classroom management

**🟠 Level 2 - Shared**
- **Color**: Red (#EF4444)
- **Arabic**: المستوى الثاني
- **English**: Level 2 - Shared
- **Description**:
  - Arabic: يشارك مع المعلمين والإدارة، بدون اتخاذ إجراء
  - English: Shared with teachers and administration, no action taken
- **Visibility Badge**: "👁️ Teachers & Admin"
- **Icon**: AlertOctagon
- **Use Case**: Pattern monitoring, collaborative awareness

**🔴 Level 3 - Action Required**
- **Color**: Deep Red (#DC2626)
- **Arabic**: المستوى الثالث
- **English**: Level 3 - Action Required
- **Description**:
  - Arabic: يذهب للإدارة ويجب اتخاذ إجراء، يتطلب مسح البطاقة
  - English: Goes to administration, action required, card scan needed
- **Visibility Badge**: "👁️ Admin Action Required"
- **Icon**: AlertOctagon
- **Use Case**: Serious violations requiring immediate intervention

### Visual Indicators
- **Progress Bars**: 3 horizontal bars showing level intensity
- **Selection State**: Gradient background, larger scale, shadow
- **Icon Animation**: Rotate and scale on hover

### Level 3 Warning Box (Negative Only)
- **Background**: Red-50 with red-200 border
- **Icon**: Info icon in red circle
- **Title**: "Level 3 Requires Action"
- **Message** (Arabic): 
  > المستوى الثالث يتطلب من الإدارة (شؤون الطلاب أو الأخصائي الاجتماعي) مسح بطاقة الطالب عند وصوله. إذا لم يحضر، ستبقى حالته مقيدة.

### Interactions
- **Level Selection**: Click level card → Auto-advance to Step 4
- **Hover Effects**: Scale, shadow, icon animation
- **Visual Feedback**: Progress bars fill based on level

### Technical Details
- Auto-continues after 150ms delay
- Different icons for positive (Star) vs negative (AlertTriangle/AlertOctagon)
- Visibility badges only shown for negative behaviors

---

## Step 4: Add Details (Optional)

### Purpose
Provide additional context, notes, or evidence for the behavior incident.

### UI Structure

#### Header
- **Icon**: FileText icon in gradient
- **Title**: "Add Details"
- **Subtitle**: "Optional: Add more context or notes"

#### Quick Action Buttons (3 columns)

**1. Voice Input** 🎤
- Icon: Mic (purple)
- Text: "Voice"
- Future: Voice-to-text transcription

**2. Photo Attachment** 📷
- Icon: Camera (purple)
- Text: "Photo"
- Future: Evidence documentation

**3. AI Suggestions** ✨
- Icon: Sparkles (purple)
- Text: "AI Suggest"
- Future: AI-powered note suggestions

#### Text Area
- **Placeholder** (RTL): "أضف تفاصيل إضافية هنا... (اختياري)"
- **Direction**: RTL for Arabic input
- **Min Height**: 200px
- **Max Characters**: 500
- **Character Counter**: Bottom-left, turns red at 90% capacity
- **Border**: Gray-200, purple-500 on focus

#### Quick Templates
Label: "Quick Templates:"

**For Positive Behaviors:**
- "أظهر تحسناً ملحوظاً في الأداء" (Showed noticeable improvement)
- "ساعد زملاءه بشكل استثنائي" (Helped classmates exceptionally)
- "أكمل العمل بجودة عالية" (Completed work with high quality)

**For Negative Behaviors:**
- "تكرر السلوك عدة مرات" (Behavior repeated multiple times)
- "رفض الاستماع للتوجيهات" (Refused to listen to instructions)
- "أثر على تعلم الآخرين" (Affected others' learning)

#### Continue Button
- **Text**: "Continue to Review"
- **Style**: Full-width, gradient background matching behavior type
- **Action**: Advances to Step 5

### Interactions
- **Text Input**: Real-time character counting
- **Template Buttons**: Click to insert template text
- **Quick Actions**: Currently placeholders for future features
- **Continue**: Proceeds to review step

### Technical Details
- Character limit enforced at 500
- RTL text direction for Arabic
- Templates use Arabic text
- Gradient colors match behavior type (positive/negative)

---

## Step 5: Review & Submit

### Purpose
Final confirmation of all selections before submitting the behavior report.

### UI Structure

#### Header
- **Icon**: CheckCircle2 in gradient
- **Title**: "Review & Submit"
- **Subtitle**: "Check everything looks good"

#### Time Badge
- **Icon**: Lightning bolt (Zap)
- **Text**: "Completed in Xs"
- **Style**: Purple-50 background with purple border
- **Calculation**: Time since wizard started

### Review Cards

#### 1. Student Card
**Header**: User icon + "Student"

**Content**:
- **Avatar**: Gradient circle with first letter
- **Name**: Arabic name (RTL, bold, xl)
- **Info**: Grade level • Student number
- **Loading State**: Skeleton animation while fetching

#### 2. Behavior Card
**Header**: Star (positive) or AlertTriangle (negative) + "Behavior"

**Content**:
- **Type Section**:
  - Label: "Type"
  - Arabic name (RTL, bold, colored)
  - English name (gray)
  
- **Level Section**:
  - Label: "Stars" or "Severity"
  - Visual:
    - Positive: Star icons (filled, amber)
    - Negative: Level badge with color

#### 3. Details Card (If provided)
**Header**: FileText icon + "Additional Notes"

**Content**:
- Full text of details (RTL)
- Leading relaxed for readability

#### 4. Auto-detected Context Card
**Header**: Clock icon + "Auto-detected Context"

**Style**: Purple gradient background (from-purple-50 to-purple-100)

**Content** (2x2 grid):
- **Period**: Number (e.g., "2")
- **Subject**: Arabic text (e.g., "اللغة العربية")
- **Room**: Number (e.g., "207")
- **Time**: Current time (HH:MM format)

### Submit Button
- **Text**: "Submit Behavior Report"
- **Loading State**: "Submitting..." with spinner
- **Style**: Full-width, gradient, large padding
- **Disabled**: When submitting
- **Hover**: Scale up, lift shadow

### Interactions
- **Review**: Scroll through all cards
- **Submit**: Click button to save
- **Loading**: Button shows spinner during submission
- **Success**: Triggers success overlay (handled by parent)

### Technical Details
- Fetches student data from Supabase
- Displays loading skeleton while fetching
- Maps behavior IDs to display labels
- Calculates elapsed time from start
- Auto-detects context (period, subject, room)
- Gradient colors match behavior type

---

## Success Overlay (Post-Submit)

### Shown After Submission

**Background**: Black/50 with backdrop blur

**Card**:
- **Icon**: CheckCircle2 (emerald, rotating animation)
- **Title**: "Successfully Recorded!"
- **Time Badge**: "Completed in Xs" with lightning icon
- **Animations**:
  - Card: Scale from 0 with rotation
  - Icon: Scale spring animation
  - Text: Fade in from bottom

**Duration**: Shows for 2.5 seconds then calls `onComplete()`

---

## Database Schema

### Table: `behavior_incidents`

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

### Severity Level Mapping
- Level 1 → `'level_1'`
- Level 2 → `'level_2'`
- Level 3 → `'level_3'`

---

## Row Level Security (RLS) Policies

### Level 1 (Private)
```sql
-- Only the teacher who created it can see it
teacher_id = current_user_person_id
```

### Level 2 (Shared)
```sql
-- All teachers and admin in the school
school_id = current_user_school_id 
AND role IN ('teacher', 'admin')
```

### Level 3 (Action Required)
```sql
-- Everyone in the school (teachers, admin, student affairs)
school_id = current_user_school_id
```

---

## Level 3 Queue System

### Table: `incident_queue`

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

### Workflow
1. Teacher submits Level 3 incident
2. Trigger creates queue entry with status='pending'
3. Student called to office
4. Admin/student affairs scans student card
5. System records `arrived_at` timestamp
6. Admin takes action and resolves
7. Status updated to 'resolved'
8. If student doesn't arrive, status remains 'pending'

---

## Technical Implementation

### File Structure
```
src/features/behavior/components/
├── wizard/
│   ├── step-0-behavior-type.tsx      # Behavior type selection
│   ├── step-1-student.tsx            # Student list view
│   ├── step-1-scanner.tsx            # Scanner view
│   ├── step-2-behavior-category.tsx  # Behavior categories
│   ├── step-3-severity.tsx           # Severity/reward levels
│   ├── step-4-details.tsx            # Details and notes
│   └── step-5-review.tsx             # Final review
└── behavior-wizard-flow.tsx          # Main orchestration
```

### State Management
```typescript
const [currentStep, setCurrentStep] = useState(0);
const [behaviorType, setBehaviorType] = useState<'positive' | 'negative' | null>(null);
const [useScanner, setUseScanner] = useState(false);
const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
const [selectedBehavior, setSelectedBehavior] = useState<string | null>(null);
const [severityLevel, setSeverityLevel] = useState<number>(1);
const [details, setDetails] = useState('');
```

### Navigation
- **Forward**: Auto-advance after selection (150ms delay)
- **Back**: 
  - Step 0: Cancel wizard
  - Step 1 (Scanner): Switch to list view
  - Other steps: Go to previous step
- **URL State**: Step number synced to URL query parameter

### Animations
- **Library**: Framer Motion
- **Types**:
  - Spring animations for natural movement
  - Fade in/out for transitions
  - Scale for emphasis
  - Rotate for icons
  - Stagger for lists
  - 3D tilt for cards

### Performance
- Student list limited to 20 items
- Debounced search filtering
- Lazy loading of student data
- Optimistic UI updates

---

## Color Schemes

### Positive Behaviors
- **Primary**: Emerald (#10B981, #059669, #047857)
- **Stars**: Amber (#F59E0B), Purple (#8B5CF6)

### Negative Behaviors
- **Primary**: Red (#EF4444, #DC2626, #B91C1C)
- **Level 1**: Amber (#F59E0B)
- **Level 2**: Red (#EF4444)
- **Level 3**: Deep Red (#DC2626)

### UI Elements
- **Purple Accent**: #8B5CF6 (buttons, badges)
- **Gray Scale**: #F3F4F6, #E5E7EB, #6B7280, #374151

---

## Accessibility

### RTL Support
- Arabic text uses `dir="rtl"`
- Layout adjusts for right-to-left reading
- Icons positioned appropriately

### Keyboard Navigation
- Tab through interactive elements
- Enter key to submit forms
- Escape to cancel (future)

### Visual Feedback
- Clear selection states
- Loading indicators
- Success/error messages
- Color-coded severity levels

### Touch Targets
- Minimum 44x44px for mobile
- Adequate spacing between buttons
- Large tap areas for cards

---

## Future Enhancements

1. **Parent Notifications**: Automatic SMS/email for Level 2 & 3
2. **Pattern Detection**: AI-powered behavior pattern analysis
3. **Reward System**: Point accumulation for positive behaviors
4. **Analytics Dashboard**: Behavior trends and insights
5. **Multi-language**: Support for more languages
6. **Offline Mode**: Queue submissions when offline
7. **Voice Input**: Voice-to-text for notes
8. **Photo Attachment**: Evidence documentation
9. **Bulk Entry**: Record multiple students at once
10. **Templates**: Customizable quick templates per school

---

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
- [ ] Character limit enforcement
- [ ] Template insertion
- [ ] Auto-detected context
- [ ] Student data loading
- [ ] Submission success/failure

---

## Related Documentation

- [Behavior Wizard Redesign](./BEHAVIOR_WIZARD_REDESIGN.md)
- [Behavior Wizard Quick Start](./BEHAVIOR_WIZARD_QUICK_START.md)
- [Exit Wizard Documentation](./EXIT_WIZARD_IMPROVEMENTS.md)
- [Wizard Documentation](./WIZARD_DOCUMENTATION.md)
- [Behavior Dashboard](./BEHAVIOR_DASHBOARD_REDESIGN.md)
