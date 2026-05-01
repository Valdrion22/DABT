# CR100 Card Printing System - Premium Redesign

**Status:** ✅ In Progress  
**Date:** 2026-04-30  
**Goal:** Production-grade student card printing with manual slot selection

---

## What's Been Built

### 1. Database Schema ✅
**File:** `migrations/add_printer_profiles_and_enhanced_print_log.sql`

**New Tables:**
- `printer_profiles` - Stores printer calibration settings per school/user
  - cards_per_page_default (6 or 8)
  - feed_direction (top_to_bottom | bottom_to_top)
  - face_orientation (face_up | face_down)
  - rotation_degrees (0 | 180)
  - margin_offset_x/y (calibration adjustments)
  - is_default (one default profile per user)

**Enhanced Tables:**
- `card_print_log` - Added slot tracking fields
  - cards_per_page
  - slots_used[] (array of slot numbers - AUDIT ONLY)
  - printer_profile_id
  - feed_direction, face_orientation, rotation_degrees
  - is_test_sheet
  - print_confirmed

**Key Rule:** `slots_used` is for audit/history ONLY. System does NOT track which physical paper slots are empty. User manually selects empty slots every print session.

### 2. Type System ✅
**File:** `src/lib/print/types.ts`

**Core Types:**
```typescript
type CardsPerPage = 6 | 8;
type FeedDirection = 'top_to_bottom' | 'bottom_to_top';
type FaceOrientation = 'face_up' | 'face_down';
type RotationDegrees = 0 | 180;

interface PrinterProfile { ... }
interface SlotSelection { ... }
interface PrintSettings { ... }
interface CR100CardData { ... }
interface PrintLogEntry { ... }
```

### 3. UI Components ✅

#### Slot Selector
**File:** `src/features/print/components/slot-selector.tsx`

**Features:**
- Visual A4 paper with slot grid
- Manual slot selection (click to toggle)
- Quick actions: Auto-select, Select All, Clear All
- Real-time validation (students vs slots)
- Selected slots highlighted in purple
- Empty slots shown in gray
- Status display with counts
- Error messages if students exceed slots

**UX:**
- User sees A4 paper with 6 or 8 slots
- Clicks empty slots to select
- System validates before allowing print
- No paper state persistence

#### Paper Orientation Assistant
**File:** `src/features/print/components/paper-orientation-assistant.tsx`

**Features:**
- Animated SVG illustration
- Shows printer tray + A4 paper
- Paper moves based on feed direction
- Selected slots highlighted on paper
- Top edge marker (red)
- Direction arrow (animated)
- Step-by-step instructions:
  1. Feed direction
  2. Face orientation
  3. Rotation (if needed)
  4. Selected slots

**Animation:**
- Paper slides into printer
- Arrow pulses
- Updates based on settings
- Rotation visual if 180° selected

#### Printer Settings
**File:** `src/features/print/components/printer-settings.tsx`

**Features:**
- Cards per page selector (6 or 8)
- Feed direction buttons
- Face orientation buttons
- Rotation buttons (0° or 180°)
- Print test sheet button
- Save profile button
- Help text with tips

### 4. Print Generator ✅
**File:** `src/lib/print/cr100-card-generator.ts`

**Enhanced Function:**
```typescript
generateCR100PrintHTML(
  students: CR100CardData[],
  language: 'ar' | 'en',
  settings?: PrintSettings
)
```

**New Features:**
- Manual slot selection support
- Empty slot placeholders (hidden in print)
- Slot-to-card mapping
- Settings display in header
- Maintains exact CR100 dimensions
- Grayscale-optimized design

**Slot Logic:**
```typescript
if (useSlotSelection) {
  // Map students to selected slots
  selectedSlots.forEach((slotNumber, index) => {
    slotCardMap[slotNumber] = cardHTMLs[index];
  });
  
  // Render all slots (empty or filled)
  Array.from({ length: totalSlots }, (_, i) => {
    const slotNumber = i + 1;
    return slotCardMap[slotNumber] || emptySlotHTML;
  });
}
```

### 5. Test Sheet Generator ✅
**File:** `src/lib/print/test-sheet-generator.ts`

**Features:**
- Prints numbered slots (1-8 or 1-6)
- Large slot numbers (72px)
- Slot labels
- Cutting guides
- Same A4 layout as cards
- Helps users calibrate printer

**Purpose:**
- User prints test sheet first
- Sees how printer feeds paper
- Adjusts settings accordingly
- Saves profile

---

## What's Next

### 6. Main Print Flow Component (TODO)
**File:** `src/features/print/components/print-wizard.tsx`

**Steps:**
1. Select language (AR/EN)
2. Select cards per page (6/8)
3. Configure printer settings
4. Select empty slots
5. View paper orientation assistant
6. Preview cards
7. Print

### 7. API Endpoints (TODO)

#### Save Printer Profile
```typescript
POST /api/printer-profiles
{
  profile_name: string;
  cards_per_page_default: 6 | 8;
  feed_direction: string;
  face_orientation: string;
  rotation_degrees: 0 | 180;
  is_default: boolean;
}
```

#### Log Print Job
```typescript
POST /api/card-print-log
{
  student_ids: number[];
  print_type: 'single' | 'selected' | 'class' | 'bulk';
  language: 'ar' | 'en';
  cards_per_page: 6 | 8;
  slots_used: number[];
  printer_profile_id?: string;
  feed_direction?: string;
  face_orientation?: string;
  rotation_degrees?: number;
  is_test_sheet: boolean;
}
```

#### Get Printer Profiles
```typescript
GET /api/printer-profiles?school_id={id}
```

### 8. Integration with Existing Pages (TODO)

**Update:**
- `src/app/dashboard/teacher/cards/teacher-cards-client.tsx`
- `src/app/dashboard/student-affairs/cards/student-cards-client.tsx`
- `src/app/dashboard/principal/cards/principal-cards-client.tsx`

**Changes:**
- Replace simple print button with wizard
- Add printer settings step
- Add slot selection step
- Add orientation assistant
- Add test sheet option
- Save print logs

### 9. Translations (TODO)

**Add to:** `src/lib/i18n/translations.ts`

```typescript
print: {
  selectSlots: 'اختر الأماكن الفارغة',
  selectEmptySlots: 'حدد الأماكن الفارغة في الورقة',
  slotSelected: 'محدد',
  slotEmpty: 'فارغ',
  autoSelect: 'اختيار تلقائي',
  selectAll: 'اختيار الكل',
  clearAll: 'إلغاء الكل',
  printerSettings: 'إعدادات الطابعة',
  cardsPerPage: 'عدد البطاقات في الصفحة',
  feedDirection: 'اتجاه إدخال الورقة',
  topToBottom: 'من الأعلى للأسفل',
  bottomToTop: 'من الأسفل للأعلى',
  faceOrientation: 'وضع الوجه المطبوع',
  faceUp: 'الوجه للأعلى',
  faceDown: 'الوجه للأسفل',
  rotation: 'تدوير الورقة',
  noRotation: 'بدون تدوير',
  rotate180: 'تدوير 180°',
  printTestSheet: 'طباعة ورقة اختبار',
  saveSettings: 'حفظ الإعدادات',
  paperOrientation: 'كيفية إدخال الورقة',
  insertPaper: 'أدخل الورقة بهذا الاتجاه',
  printedSideUp: 'الوجه المطبوع للأعلى',
  printedSideDown: 'الوجه المطبوع للأسفل',
  selectedSlots: 'الأماكن المحددة',
  printingWillOccur: 'ستتم الطباعة في الأماكن المحددة',
  studentsExceedSlots: 'عدد الطلاب أكبر من الأماكن المحددة',
  readyToPrint: 'جاهز للطباعة',
  testSheet: 'ورقة اختبار',
  calibration: 'معايرة',
}
```

### 10. Tests (TODO)

**Test Files:**
- `src/features/print/components/__tests__/slot-selector.test.tsx`
- `src/features/print/components/__tests__/paper-orientation-assistant.test.tsx`
- `src/features/print/components/__tests__/printer-settings.test.tsx`
- `src/lib/print/__tests__/cr100-card-generator.test.ts`
- `src/lib/print/__tests__/test-sheet-generator.test.ts`

**Test Cases:**
1. Slot selection validates students vs slots
2. Empty slots render correctly
3. Slot-to-card mapping works
4. Paper orientation updates with settings
5. Test sheet generates correct slots
6. Printer profile saves/loads
7. Print log records slots_used
8. RLS protects printer profiles
9. Arabic/English layouts correct
10. Print CSS hides UI elements

---

## Key Design Decisions

### No Paper State Persistence
**Why:** Physical paper can be lost, rotated, or reused unpredictably. System cannot reliably track which slots are empty on a physical sheet.

**Solution:** User manually selects empty slots every print session. `slots_used` in database is for audit/history only, NOT for restoring paper state.

### Manual Slot Selection UX
**Why:** Staff need visual confirmation of which slots will print.

**Solution:** Interactive A4 grid showing all slots. Click to toggle. Real-time validation. Clear visual feedback.

### Animated Paper Assistant
**Why:** Printer feed direction varies by model. Staff need clear instructions.

**Solution:** Animated SVG showing paper insertion, feed direction, rotation, and selected slots. Updates based on settings.

### Test Sheet First
**Why:** Printer calibration is critical for slot accuracy.

**Solution:** Print test sheet → observe output → adjust settings → save profile → print cards.

### Printer Profiles
**Why:** Settings vary by printer model and user preference.

**Solution:** Save profiles per school/user. One default profile. Reuse settings across sessions.

---

## Implementation Status

| Component | Status | File |
|-----------|--------|------|
| Database Schema | ✅ Done | `migrations/add_printer_profiles_and_enhanced_print_log.sql` |
| Type System | ✅ Done | `src/lib/print/types.ts` |
| Slot Selector | ✅ Done | `src/features/print/components/slot-selector.tsx` |
| Paper Assistant | ✅ Done | `src/features/print/components/paper-orientation-assistant.tsx` |
| Printer Settings | ✅ Done | `src/features/print/components/printer-settings.tsx` |
| CR100 Generator | ✅ Done | `src/lib/print/cr100-card-generator.ts` |
| Test Sheet | ✅ Done | `src/lib/print/test-sheet-generator.ts` |
| Print Wizard | ✅ Done | `src/features/print/components/print-wizard.tsx` |
| API Endpoints | ✅ Done | `src/app/api/printer-profiles/`, `src/app/api/card-print-log/` |
| Page Integration | ✅ Done | `src/app/dashboard/teacher/cards/` |
| Translations | ⏳ TODO | `src/lib/i18n/translations.ts` |
| Tests | ⏳ TODO | `__tests__/` |

---

## Next Steps

1. Run migration: `migrations/add_printer_profiles_and_enhanced_print_log.sql`
2. Create print wizard component
3. Create API endpoints
4. Update existing card pages
5. Add translations
6. Write tests
7. Test with real printer
8. Document printer-specific settings
9. Create user guide
10. Deploy

---

**Last Updated:** 2026-04-30  
**Status:** Foundation Complete, Integration Pending
