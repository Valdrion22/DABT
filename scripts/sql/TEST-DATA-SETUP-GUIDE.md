# Test Data Setup Guide

## 📋 Overview

This guide will help you set up test data for the Dabt system with:
- **36 Students** (12 per grade: 10, 11, 12)
- **5 Teachers** (different subjects)
- **1 Principal**

## 🚀 Quick Setup Steps

### Step 1: Create Users in Supabase Auth

1. Go to your Supabase Dashboard
2. Navigate to **Authentication > Users**
3. Click **"Add user"** for each account below

#### 👨‍🏫 Teachers (5 accounts)

| Email | Password | Name (Arabic) | Name (English) |
|-------|----------|---------------|----------------|
| `ahmed.harthi@school.om` | `Teacher123!` | أحمد محمد الحارثي | Ahmed Mohammed Al-Harthi |
| `fatima.saeedi@school.om` | `Teacher123!` | فاطمة علي السعيدي | Fatima Ali Al-Saeedi |
| `mohammed.balushi@school.om` | `Teacher123!` | محمد سالم البلوشي | Mohammed Salem Al-Balushi |
| `noura.shehhi@school.om` | `Teacher123!` | نورة خالد الشحي | Noura Khalid Al-Shehhi |
| `saeed.maamari@school.om` | `Teacher123!` | سعيد أحمد المعمري | Saeed Ahmed Al-Maamari |

#### 👔 Principal (1 account)

| Email | Password | Name (Arabic) | Name (English) |
|-------|----------|---------------|----------------|
| `abdullah.hinai@school.om` | `Principal123!` | عبدالله راشد الهنائي | Abdullah Rashid Al-Hinai |

### Step 2: Copy UUIDs

After creating each user:
1. Click on the user in the list
2. Copy their **UUID** (looks like: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
3. Save it in a text file

### Step 3: Get School UUID

Run this query in Supabase SQL Editor:

```sql
SELECT id, name_ar, name_en FROM schools LIMIT 1;
```

Copy the school `id` (UUID).

### Step 4: Update SQL Script

1. Open `scripts/sql/11-TEST-DATA-STUDENTS-TEACHERS.sql`
2. Find the **VARIABLES** section at the top
3. Replace these placeholders with your actual UUIDs:

```sql
v_school_id UUID := 'YOUR_SCHOOL_UUID_HERE';
v_teacher1_uuid UUID := 'TEACHER1_UUID_HERE'; -- ahmed.harthi
v_teacher2_uuid UUID := 'TEACHER2_UUID_HERE'; -- fatima.saeedi
v_teacher3_uuid UUID := 'TEACHER3_UUID_HERE'; -- mohammed.balushi
v_teacher4_uuid UUID := 'TEACHER4_UUID_HERE'; -- noura.shehhi
v_teacher5_uuid UUID := 'TEACHER5_UUID_HERE'; -- saeed.maamari
v_principal_uuid UUID := 'PRINCIPAL_UUID_HERE'; -- abdullah.hinai
```

### Step 5: Run the Script

1. Go to Supabase SQL Editor
2. Paste the entire script
3. Click **"Run"**
4. Wait for success message

## 📊 What Gets Created

### Students Distribution

**Grade 10 - Section A (12 students)**
- 8 Omani boys
- 2 Egyptian boys
- 2 Jordanian boys

**Grade 11 - Section A (12 students)**
- 8 Omani boys
- 2 Egyptian boys
- 2 Syrian boys

**Grade 12 - Section A (12 students)**
- 8 Omani boys
- 2 Lebanese boys
- 2 Palestinian boys

### Sample Student Names

**Grade 10:**
- خالد سعيد الشكيلي (Khalid Saeed Al-Shkaili)
- عمر محمد الحبسي (Omar Mohammed Al-Habsi)
- محمد أحمد حسن (Mohamed Ahmed Hassan) - Egyptian
- زيد محمود العمري (Zaid Mahmoud Al-Omari) - Jordanian

**Grade 11:**
- عبدالرحمن سعيد المعمري (Abdulrahman Saeed Al-Maamari)
- فهد محمد الفارسي (Fahad Mohammed Al-Farsi)
- يوسف محمد علي (Youssef Mohamed Ali) - Egyptian
- عمار فراس الشامي (Ammar Firas Al-Shami) - Syrian

**Grade 12:**
- عبدالله محمد الرواحي (Abdullah Mohammed Al-Rawahi)
- سلطان سعيد المقبالي (Sultan Saeed Al-Maqbali)
- كريم وليد الخوري (Karim Walid Al-Khoury) - Lebanese
- محمود أحمد القدسي (Mahmoud Ahmed Al-Qudsi) - Palestinian

## ✅ Verification

After running the script, verify the data:

### Check Students Count

```sql
SELECT 
  grade,
  section,
  COUNT(*) as student_count
FROM students
WHERE is_active = true
GROUP BY grade, section
ORDER BY grade;
```

Expected result:
```
grade | section | student_count
------|---------|---------------
10    | A       | 12
11    | A       | 12
12    | A       | 12
```

### Check Teachers

```sql
SELECT 
  full_name_ar,
  email,
  role
FROM users
WHERE is_active = true AND role IN ('teacher', 'principal')
ORDER BY role, full_name_ar;
```

Expected: 5 teachers + 1 principal = 6 users

### List All Students

```sql
SELECT 
  student_id_number,
  full_name_ar,
  grade,
  section
FROM students
WHERE is_active = true
ORDER BY grade, student_id_number;
```

## 🔐 Login Credentials

### Teachers
- **Email:** `ahmed.harthi@school.om`
- **Password:** `Teacher123!`
- (Same password for all teachers)

### Principal
- **Email:** `abdullah.hinai@school.om`
- **Password:** `Principal123!`

## 🎯 Testing Scenarios

Now you can test:

1. **Teacher Login**
   - Login as any teacher
   - View students in their grades
   - Create behavior incidents
   - Manage exit requests

2. **Principal Login**
   - Login as principal
   - View all students
   - View all teachers
   - Access system settings

3. **Student Management**
   - Search for students by name
   - Filter by grade (10, 11, 12)
   - View student profiles
   - Scan QR codes

4. **Multi-nationality Testing**
   - Test with Omani students
   - Test with Egyptian students
   - Test with Jordanian/Syrian/Lebanese/Palestinian students

## 🔧 Troubleshooting

### Issue: "User not found" error
**Solution:** Make sure you created the user in Supabase Auth first, then copied the correct UUID.

### Issue: "School not found" error
**Solution:** Verify your school UUID is correct by running:
```sql
SELECT id FROM schools;
```

### Issue: "Duplicate key" error
**Solution:** The script uses `ON CONFLICT` to handle duplicates. If you see this, it means the data already exists. You can:
1. Delete existing data first
2. Or modify the student IDs in the script

### Issue: Students not showing up
**Solution:** Check if `is_active = true`:
```sql
SELECT COUNT(*) FROM students WHERE is_active = true;
```

## 📝 Notes

- All students are **male** (boys school)
- All students are in **Section A**
- Parent contact information is included
- All accounts are **active** by default
- Student IDs follow pattern: `STD-{grade}-{number}`

## 🗑️ Clean Up (if needed)

To remove all test data:

```sql
-- Delete students
DELETE FROM students WHERE student_id_number LIKE 'STD-%';

-- Delete teachers (keep your real users)
DELETE FROM users WHERE email LIKE '%@school.om';
```

---

**Ready to test!** 🎉

After setup, you'll have a fully populated system with realistic test data for development and testing.
