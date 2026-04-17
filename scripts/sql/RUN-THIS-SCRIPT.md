# ✅ Ready to Run: Test Data Setup

## Current Status
All UUIDs are correctly formatted and ready to use!

## 🚀 How to Run the Script

### Step 1: Open Supabase SQL Editor
1. Go to: https://supabase.com/dashboard/project/pnvnqohdutwgrdsgallz/sql/new
2. Click "New Query"

### Step 2: Copy and Paste
1. Open file: `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql`
2. Copy ALL content (Ctrl+A, Ctrl+C)
3. Paste into Supabase SQL Editor

### Step 3: Run the Script
1. Click "Run" button (or press Ctrl+Enter)
2. Wait for completion (should take 2-3 seconds)
3. Check for success messages:
   - ✅ Added 5 teachers and 1 principal
   - ✅ Added 12 students for Grade 10
   - ✅ Added 12 students for Grade 11
   - ✅ Added 12 students for Grade 12
   - 🎉 SETUP COMPLETE!

### Step 4: Verify Results
The script will automatically show:
- Student count by grade (should show 12 students per grade)
- List of all teachers and principal
- Success message with login instructions

---

## 📊 What This Script Creates

### 👥 Users (6 total)
- **5 Teachers:**
  - ahmed.harthi (Math)
  - fatima.saeedi (English)
  - mohammed.balushi (Science)
  - noura.shehhi (Arabic)
  - saeed.maamari (Islamic Studies)
  
- **1 Principal:**
  - abdullah.hinai

### 🎓 Students (36 total)
- **Grade 10 - Section A:** 12 students (8 Omani, 2 Egyptian, 2 Jordanian)
- **Grade 11 - Section A:** 12 students (8 Omani, 2 Egyptian, 2 Syrian)
- **Grade 12 - Section A:** 12 students (8 Omani, 2 Lebanese, 2 Palestinian)

---

## 🔐 Test Login After Running

### Quick Test
```
URL: http://localhost:3000/login
Username: ahmed.harthi
Password: Teacher123!
```

### All Login Credentials
See: `scripts/sql/LOGIN-CREDENTIALS.md`

---

## ⚠️ Important Notes

1. **Auth Users Must Exist First**
   - You already created 6 users in Supabase Auth ✅
   - Their UUIDs are in the script ✅

2. **Script is Idempotent**
   - Safe to run multiple times
   - Uses `ON CONFLICT DO UPDATE` and `ON CONFLICT DO NOTHING`
   - Won't create duplicates

3. **School UUID**
   - Using: `550e8400-e29b-41d4-a716-446655440000`
   - School: مدرسة التطوير (Development School)

---

## 🐛 Troubleshooting

### If you get UUID format error:
- Make sure you copied the ENTIRE script
- Check that no characters were lost during copy/paste
- The UUIDs are already correct in the file!

### If students don't appear:
```sql
-- Check student count
SELECT COUNT(*) FROM students WHERE is_active = true;
-- Should return: 36
```

### If teachers don't appear:
```sql
-- Check users
SELECT username, email, role FROM users WHERE is_active = true;
-- Should return: 6 rows
```

---

## ✅ Success Checklist

After running the script, you should see:

- [ ] Success messages in SQL editor
- [ ] 36 students in verification query
- [ ] 6 users (5 teachers + 1 principal) in verification query
- [ ] Can login with `ahmed.harthi` / `Teacher123!`
- [ ] Students appear in teacher dashboard
- [ ] All data shows correct school (مدرسة التطوير)

---

**Ready to run!** 🎉

Just copy the content of `13-FINAL-TEST-DATA-WITH-UUIDS.sql` and paste it into Supabase SQL Editor, then click Run!
