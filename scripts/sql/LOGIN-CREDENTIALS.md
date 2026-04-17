# 🔐 Test Account Login Credentials

## School Information
- **School UUID:** `550e8400-e29b-41d4-a716-446655440000`
- **School Name (AR):** مدرسة التطوير
- **School Name (EN):** Development School

---

## 👨‍🏫 Teacher Accounts

### Teacher 1: Ahmed Al-Harthi (Math)
- **Username:** `ahmed.harthi`
- **Email:** `ahmed.harthi@school.om`
- **Password:** `Teacher123!`
- **Name (AR):** أحمد محمد الحارثي
- **Name (EN):** Ahmed Mohammed Al-Harthi

### Teacher 2: Fatima Al-Saeedi (English)
- **Username:** `fatima.saeedi`
- **Email:** `fatima.saeedi@school.om`
- **Password:** `Teacher123!`
- **Name (AR):** فاطمة علي السعيدي
- **Name (EN):** Fatima Ali Al-Saeedi

### Teacher 3: Mohammed Al-Balushi (Science)
- **Username:** `mohammed.balushi`
- **Email:** `mohammed.balushi@school.om`
- **Password:** `Teacher123!`
- **Name (AR):** محمد سالم البلوشي
- **Name (EN):** Mohammed Salem Al-Balushi

### Teacher 4: Noura Al-Shehhi (Arabic)
- **Username:** `noura.shehhi`
- **Email:** `noura.shehhi@school.om`
- **Password:** `Teacher123!`
- **Name (AR):** نورة خالد الشحي
- **Name (EN):** Noura Khalid Al-Shehhi

### Teacher 5: Saeed Al-Maamari (Islamic Studies)
- **Username:** `saeed.maamari`
- **Email:** `saeed.maamari@school.om`
- **Password:** `Teacher123!`
- **Name (AR):** سعيد أحمد المعمري
- **Name (EN):** Saeed Ahmed Al-Maamari

---

## 👔 Principal Account

### Principal: Abdullah Al-Hinai
- **Username:** `abdullah.hinai`
- **Email:** `abdullah.hinai@school.om`
- **Password:** `Principal123!`
- **Name (AR):** عبدالله راشد الهنائي
- **Name (EN):** Abdullah Rashid Al-Hinai

---

## 🎓 Students Summary

### Grade 10 - Section A (12 students)
- 8 Omani boys
- 2 Egyptian boys
- 2 Jordanian boys

### Grade 11 - Section A (12 students)
- 8 Omani boys
- 2 Egyptian boys
- 2 Syrian boys

### Grade 12 - Section A (12 students)
- 8 Omani boys
- 2 Lebanese boys
- 2 Palestinian boys

**Total Students:** 36

---

## 🚀 Quick Login Test

### Option 1: Login with Username
```
URL: http://localhost:3000/login
Username: ahmed.harthi
Password: Teacher123!
```

### Option 2: Login with Email
```
URL: http://localhost:3000/login
Email: ahmed.harthi@school.om
Password: Teacher123!
```

Both methods work! ✅

---

## 📝 Setup Checklist

- [ ] Create 6 users in Supabase Auth Dashboard
- [ ] Copy their UUIDs
- [ ] Update `11-TEST-DATA-STUDENTS-TEACHERS.sql` with UUIDs
- [ ] Run the SQL script
- [ ] Test login with any account above
- [ ] Verify students appear in dashboard

---

## 🔧 Troubleshooting

### Can't login with username?
Make sure you ran the `ADD-USERNAME-SUPPORT.sql` script first!

### Students not showing?
Check if the script ran successfully:
```sql
SELECT COUNT(*) FROM students WHERE is_active = true;
-- Should return: 36
```

### Teachers not showing?
Check users table:
```sql
SELECT username, email, role FROM users WHERE is_active = true;
-- Should return: 6 users (5 teachers + 1 principal)
```

---

**Ready to test!** 🎉
