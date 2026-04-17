# 🔐 Login with Username - Complete Guide

## ✅ Feature Status: ACTIVE

The login page now supports **both username AND email** for authentication!

---

## 🎯 How It Works

### User Experience:
1. User enters either:
   - **Username**: `ahmed.harthi`
   - **Email**: `ahmed.harthi@school.om`
2. System automatically detects which one was entered
3. If username → looks up email from database
4. Authenticates with Supabase Auth

### Technical Flow:
```
User Input
    ↓
Contains '@'?
    ↓
NO → Lookup email from users table (by username)
YES → Use as email directly
    ↓
Authenticate with Supabase Auth
    ↓
Success → Redirect to dashboard
```

---

## 📝 Test Accounts

### Teachers:
| Username | Email | Password | Role |
|----------|-------|----------|------|
| `ahmed.harthi` | ahmed.harthi@school.om | Teacher123! | معلم |
| `fatima.saeedi` | fatima.saeedi@school.om | Teacher123! | معلمة |
| `mohammed.balushi` | mohammed.balushi@school.om | Teacher123! | معلم |
| `noura.shehhi` | noura.shehhi@school.om | Teacher123! | معلمة |
| `saeed.maamari` | saeed.maamari@school.om | Teacher123! | معلم |

### Principal:
| Username | Email | Password | Role |
|----------|-------|----------|------|
| `abdullah.hinai` | abdullah.hinai@school.om | Principal123! | مدير |

---

## 🚀 Quick Test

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

**Both work!** ✅

---

## 🎨 UI Updates

### Login Form:
- ✅ Label: "اسم المستخدم أو البريد الإلكتروني"
- ✅ Placeholder: `ahmed.harthi أو ahmed.harthi@school.om`
- ✅ Helper text: "يمكنك تسجيل الدخول باستخدام اسم المستخدم أو البريد الإلكتروني"

### Development Mode:
- ✅ Shows real test accounts (ahmed.harthi, fatima.saeedi, etc.)
- ✅ Quick-fill buttons for fast testing
- ✅ Only visible in development mode

---

## 🔧 Technical Implementation

### Database Schema:
```sql
-- users table has username column
ALTER TABLE users ADD COLUMN username VARCHAR(50);
CREATE INDEX idx_users_username ON users(username);
ALTER TABLE users ADD CONSTRAINT users_username_key UNIQUE (username);
```

### Login Logic (src/app/login/page.tsx):
```typescript
// Check if input contains '@'
if (!usernameOrEmail.includes('@')) {
  // Lookup email from username
  const { data: userData } = await supabase
    .from('users')
    .select('email')
    .eq('username', usernameOrEmail.toLowerCase())
    .eq('is_active', true)
    .eq('is_locked', false)
    .single();
    
  if (userData) {
    emailToUse = userData.email;
  }
}

// Authenticate with Supabase
await supabase.auth.signInWithPassword({
  email: emailToUse,
  password,
});
```

---

## 📋 Setup Checklist

To enable username login, ensure:

- [x] Username column added to users table
- [x] Unique constraint on username
- [x] Index created for fast lookups
- [x] Login page updated to support username
- [x] Test accounts created with usernames
- [x] Forgot password supports username

---

## 🐛 Troubleshooting

### Issue: "Username not found"
**Cause:** Username doesn't exist in database  
**Solution:** Check if user record has username field populated

### Issue: "Login fails with username"
**Cause:** Username lookup returns no email  
**Solution:** Verify user is active and not locked:
```sql
SELECT username, email, is_active, is_locked 
FROM users 
WHERE username = 'ahmed.harthi';
```

### Issue: "Can login with email but not username"
**Cause:** Username column might be NULL  
**Solution:** Update user record:
```sql
UPDATE users 
SET username = 'ahmed.harthi' 
WHERE email = 'ahmed.harthi@school.om';
```

---

## 🎯 Best Practices

### Username Format:
- ✅ Lowercase only
- ✅ Alphanumeric + dots + underscores
- ✅ 3-50 characters
- ✅ Unique across school
- ❌ No spaces
- ❌ No special characters (except . and _)

### Examples:
- ✅ `ahmed.harthi`
- ✅ `fatima_saeedi`
- ✅ `mohammed123`
- ❌ `Ahmed.Harthi` (uppercase)
- ❌ `ahmed harthi` (space)
- ❌ `ahmed@harthi` (special char)

---

## 📚 Related Files

- **Login Page:** `src/app/login/page.tsx`
- **SQL Script:** `scripts/sql/ADD-USERNAME-SUPPORT.sql`
- **Test Data:** `scripts/sql/13-FINAL-TEST-DATA-WITH-UUIDS.sql`
- **Credentials:** `scripts/sql/LOGIN-CREDENTIALS.md`

---

## ✨ Features

### Current:
- ✅ Login with username OR email
- ✅ Forgot password with username OR email
- ✅ Case-insensitive username lookup
- ✅ Active/locked user validation
- ✅ Development mode test accounts

### Future Enhancements:
- 🔮 Username availability check on signup
- 🔮 Username change in settings
- 🔮 Username suggestions based on name
- 🔮 Username validation on frontend

---

**Ready to use!** 🎉

Users can now login with either their username or email address!
