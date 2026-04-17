# Principal Dashboard Setup

## Overview
Created a dedicated principal dashboard that shows when a principal or vice principal logs in to `/dashboard`.

## What Was Changed

### 1. Modified `src/app/dashboard/dashboard-client.tsx`
- Added conditional rendering to check if user role is `principal` or `vice_principal`
- If principal/vice principal → shows `PrincipalDashboardContent`
- If teacher/other roles → shows the existing teacher dashboard (unchanged)

### 2. Created `src/app/dashboard/principal-dashboard-content.tsx`
A new comprehensive principal dashboard with:

#### **Features:**
- **Overview Tab**: Dashboard summary with key metrics
  - Total students, attendance rate, active exits, incidents
  - Quick action cards to navigate to other sections
  - Today's summary with detailed statistics

- **Students Tab**: Complete student management
  - Search and filter all students in the school
  - View student profiles, attendance, behavior history
  - Risk scores and current status

- **Live View Tab (Exits)**: Real-time exit monitoring
  - Active exits with countdown timers
  - Overdue students alerts
  - Exit statistics and trends
  - Quick actions to force return or extend time

- **Teachers Tab**: Teacher management and monitoring
  - All teachers with performance metrics
  - Attendance rates, exit approvals, behavior reports
  - Response times and current teaching status
  - Send messages and view schedules

- **Schedule Tab (Day Editor)**: Schedule template management
  - Create and edit schedule templates (Normal Day, Short Day, Exam Day, etc.)
  - Calendar view to assign templates to specific dates
  - Bulk assignment for date ranges
  - Exit rules configuration
  - Behavior escalation rules

## How It Works

### Route: `/dashboard`
1. User logs in
2. System checks user role from database
3. **If Principal/Vice Principal:**
   - Shows `PrincipalDashboardContent` with 5 tabs
   - Full school-wide access and management tools
4. **If Teacher/Other:**
   - Shows existing teacher dashboard (unchanged)
   - Class-specific tools and features

### Data Flow
```
/dashboard (page.tsx)
  ↓
Fetch user role from Supabase
  ↓
Pass to DashboardClient
  ↓
If principal → PrincipalDashboardContent
If teacher → Teacher Dashboard (existing)
```

## Components Used

### Principal-Specific Components (Already Built)
- `TeachersTab` - Teacher management
- `SystemTab` - Schedule and rules configuration
- `StudentsTab` - Student search and profiles
- `LiveViewTab` - Real-time exit monitoring
- `AnalyticsTab` - Data insights (available but not in main nav)

### Services
- `principalApiService` - API calls for principal data
- `getPrincipalDashboardStats` - Server-side stats fetching

## Key Features for Principal

### 1. **All Students Overview**
- Complete list of all students in school
- Search by name, ID, grade, section
- View attendance history
- See behavior incidents
- Check current status (in class, out, missing)

### 2. **Exit Rate Statistics**
- Real-time active exits count
- Pending approvals
- Overdue students with alerts
- Exit trends and patterns
- Average exit duration

### 3. **Teachers Management**
- Performance metrics per teacher
- Attendance rates
- Exit approval response times
- Behavior reports filed
- Current teaching status
- Direct messaging

### 4. **Day/Schedule Editor**
- Create schedule templates:
  - Normal Day (8 periods, 45 min each)
  - Short Day (6 periods, 30 min each)
  - Exam Day (4 periods, 60 min each)
  - Holiday/Event Day
- Assign templates to calendar dates
- Bulk assignment for date ranges
- Configure break times
- Set exit rules and restrictions

## Design
- Modern, clean interface with gradient headers
- Tab-based navigation for easy switching
- Real-time updates for live data
- Responsive design for all screen sizes
- Color-coded metrics and alerts
- Quick action cards for common tasks

## Next Steps (Optional Enhancements)

1. **Analytics Dashboard**
   - Add AnalyticsTab to main navigation
   - Trend charts and graphs
   - Comparative analysis

2. **Notifications System**
   - Real-time alerts for critical events
   - Push notifications for overdue exits
   - Behavior incident alerts

3. **Reports Generation**
   - Export attendance reports
   - Behavior incident summaries
   - Teacher performance reports
   - Custom date range reports

4. **Mobile Optimization**
   - Dedicated mobile views
   - Touch-optimized controls
   - Simplified navigation for small screens

## Testing

To test the principal dashboard:
1. Log in with a principal account
2. Navigate to `/dashboard`
3. You should see the new principal dashboard with 5 tabs
4. Test each tab:
   - Overview: Check metrics display
   - Students: Search and view student profiles
   - Live View: Monitor active exits
   - Teachers: View teacher list and metrics
   - Schedule: Create/edit schedule templates

## Notes
- Teacher dashboard remains completely unchanged
- All existing functionality preserved
- Principal dashboard uses existing API services
- No database schema changes required
- Role-based access control already in place
