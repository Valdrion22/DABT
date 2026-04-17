# Teacher Settings - Simple & Clean

## 🎯 Overview

A minimal, production-ready settings page for teachers. Focused on **personal account management** only—no system controls, no complexity.

## ✨ Features

### 1. Profile
- Edit name (Arabic & English)
- Update email
- Update phone
- Auto-generated avatar from initials
- View school & role (read-only)

### 2. Preferences
- Language: Arabic / English
- Theme: Light / Dark / Auto
- Notifications: On / Off

### 3. Security
- Change password (secure, validated)
- Sign out

## 🚀 Quick Start

```bash
# Navigate to settings
http://localhost:3000/dashboard/settings
```

## 📁 Structure

```
settings/
├── page.tsx                    # Main page (3 sections)
├── README.md                   # This file
├── SETTINGS_GUIDE.md          # Detailed documentation
└── _components/
    ├── CategoryNav.tsx        # Sidebar (3 categories)
    ├── SettingsSectionShell.tsx
    └── sections/
        ├── ProfileSection.tsx
        ├── PreferencesSection.tsx
        └── SecuritySection.tsx
```

## 🔌 Integration

**Connected to:**
- Supabase Auth (password, sessions)
- `users` table (profile data)
- `schools` table (read-only)

**No storage buckets needed** - avatars are auto-generated

## 🎨 Design

- **Apple-inspired**: Clean, minimal, professional
- **Mobile-first**: Responsive on all devices
- **RTL support**: Full Arabic support
- **Smooth animations**: Framer Motion
- **Accessible**: WCAG AA compliant

## ⚙️ Setup

1. Ensure `users` table has required columns
2. Set environment variables
3. Navigate to `/dashboard/settings`

See `SETTINGS_GUIDE.md` for detailed setup instructions.

## 🔒 Security

- Passwords validated (8+ chars, uppercase, lowercase, number)
- Supabase Auth handles hashing
- Cookie-based sessions
- RLS policies enforced

## 📝 What's NOT Included

- ❌ Profile photo upload
- ❌ School rules
- ❌ Behavior settings
- ❌ Class management
- ❌ Exit destinations
- ❌ Complex notifications
- ❌ Admin controls

## 📚 Documentation

- **SETTINGS_GUIDE.md** - Complete documentation
- **Component comments** - Inline documentation

---

**Status:** ✅ Production Ready  
**Version:** 1.0.0  
**Last Updated:** 2026-04-16
