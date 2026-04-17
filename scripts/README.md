# Supabase Setup Scripts

## Complete Setup Guide

### Step 1: Run Database Migration

First, run the SQL migration files in your Supabase SQL Editor:

1. Go to https://supabase.com/dashboard/project/kgkqegpsfhvvfslodirv/sql/new
2. Copy and paste `supabase-migration.sql` and execute it
3. Copy and paste `supabase-add-teacher-emails.sql` and execute it

This creates all tables, functions, and seed data (school, teachers, students, schedules).

### Step 2: Create Authentication Users

Now run this script to create all 16 user accounts:

```bash
node scripts/setup-supabase-users.js
```

### What This Script Does

Creates 16 authenticated users in Supabase Auth:

**Administration (2 users):**
- Principal: `sulaiman.jabri@school.om` / `principal123`
- Vice Principal: `waleed.ghafri@school.om` / `vice123`

**Teachers (14 users):**
All teachers use password: `teacher123`

1. ahmed.abujoud@school.om - Chemistry
2. abdullah.salfi@school.om - Career Guidance
3. majid.husni@school.om - Arabic (Class Teacher 10/7)
4. moaz.alaq@school.om - Biology
5. omar.dhahiri@school.om - Islamic Studies
6. mukhtar.arabi@school.om - English
7. faris.math@school.om - Mathematics
8. taymour.hassan@school.om - Social Studies
9. fathi.jaber@school.om - Physics
10. khalid.hajri@school.om - Arts
11. mohammed.sayed@school.om - Technology
12. saeed.rubaei@school.om - Physical Education
13. sayed.taha@school.om - Music
14. mohammed.salmi@school.om - Life Skills

### Step 3: Update Environment & Test

1. Make sure `.env.local` has `NEXT_PUBLIC_USE_MOCK=false`
2. Restart your development server
3. Go to the login page
4. Use any of the credentials above to log in

### Verify Setup

Check your users at:
https://supabase.com/dashboard/project/kgkqegpsfhvvfslodirv/auth/users

You should see all 16 users with their metadata (role, person_id, school_id, etc.)

### Troubleshooting

**"User already exists" errors:**
This is fine - it means the users are already created. The script will skip them.

**Connection errors:**
Verify your Supabase credentials in `.env.local` match your project.

**"dotenv not found" error:**
Run: `npm install dotenv`

**Users created but can't log in:**
Make sure `NEXT_PUBLIC_USE_MOCK=false` in `.env.local` and restart your dev server.
