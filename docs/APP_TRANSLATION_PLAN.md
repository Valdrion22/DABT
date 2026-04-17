# App-Wide Translation Implementation Plan

## 🎯 Goal
Apply the translation system to ALL components, pages, and text throughout the entire application.

---

## 📋 Translation Namespaces

### 1. Common (`common.json`)
- Buttons (save, cancel, delete, edit, add, close, submit, back, next, confirm)
- Labels (name, email, password, phone, address, date, time, status)
- Messages (success, error, loading, noData, confirmDelete, saved, updated, deleted)
- Navigation (dashboard, students, teachers, attendance, behavior, settings, logout)
- Languages (english, arabic)

### 2. Dashboard (`dashboard.json`)
- Title, welcome
- Stats (students, teachers, classes, attendance)
- Recent activity, quick actions
- Demo page content

### 3. Students (`students.json`) - NEW
- Student management
- Student profiles
- Student search
- Student lists

### 4. Teachers (`teachers.json`) - NEW
- Teacher management
- Teacher profiles
- Teacher schedules

### 5. Attendance (`attendance.json`) - NEW
- Attendance tracking
- Attendance reports
- Scanner interface

### 6. Behavior (`behavior.json`) - NEW
- Behavior tracking
- Incident reports
- Behavior types

### 7. Scanner (`scanner.json`) - NEW
- QR scanner interface
- Camera permissions
- Scan results

### 8. Settings (`settings.json`) - NEW
- User settings
- Preferences
- Profile settings

### 9. Auth (`auth.json`) - NEW
- Login, logout
- Password reset
- Authentication messages

### 10. Errors (`errors.json`) - NEW
- Error messages
- Validation errors
- Network errors

---

## 🗂️ Files to Translate

### Priority 1: Core Pages
1. ✅ `/login` - Login page
2. ✅ `/dashboard` - Main dashboard
3. `/dashboard/students` - Students page
4. `/dashboard/teachers` - Teachers page
5. `/dashboard/attendance` - Attendance page
6. `/dashboard/behavior` - Behavior page
7. `/dashboard/scanner` - Scanner page
8. `/dashboard/settings` - Settings page

### Priority 2: Components
1. Layout components (topbar, sidebar, navigation)
2. Student components (profile, search, list)
3. Teacher components (schedule, profile)
4. Attendance components (scanner, reports)
5. Behavior components (wizard, reports)
6. Settings components (profile, preferences)

### Priority 3: Shared Components
1. UI components (buttons, cards, modals)
2. Shell components (sidebar, topbar, notifications)
3. Form components (inputs, selects, checkboxes)

---

## 📝 Implementation Steps

### Step 1: Create Translation Files
Create all namespace JSON files for English and Arabic

### Step 2: Extract Hardcoded Text
Scan all files and extract hardcoded text strings

### Step 3: Replace with Translation Keys
Replace hardcoded text with `t()` function calls

### Step 4: Add TranslationProvider
Wrap app with TranslationProvider at root level

### Step 5: Test Each Page
Test language switching on each page

---

## 🚀 Let's Start!

I'll begin with creating the translation files and then systematically apply them to each component.
