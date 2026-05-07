# 🗄️ Turso Cache Setup Guide

## Do You Need to Run SQL?

**YES** - You need to create cache tables in Turso (one-time setup)

**NO** - You can use your existing Turso database (no need for a fresh one)

---

## ✅ Step-by-Step Setup

### Step 1: Check if You Already Have Turso

Check your `.env.local` file:

```bash
# Do you have these?
TURSO_URL=libsql://your-database.turso.io
TURSO_TOKEN=your_token_here
```

**If YES:** Use your existing database (go to Step 2)  
**If NO:** Create a new Turso database first (see below)

---

### Step 2: Run the Cache Tables SQL

#### Option A: Using Turso CLI (Recommended)

```bash
# Install Turso CLI (if not installed)
curl -sSfL https://get.tur.so/install.sh | bash

# Login to Turso
turso auth login

# List your databases
turso db list

# Run the SQL file
turso db shell your-database-name < scripts/turso/setup-cache-tables.sql

# Verify tables were created
turso db shell your-database-name "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE '%cache%'"
```

#### Option B: Using Turso Dashboard (Easier)

1. Go to https://turso.tech/app
2. Click on your database
3. Click "SQL Console" or "Query"
4. Open `scripts/turso/setup-cache-tables.sql`
5. Copy the entire file
6. Paste into the SQL console
7. Click "Execute" or "Run"

You should see:
```
✓ cache
✓ cache_stats
✓ query_cache
✓ session_cache
```

---

### Step 3: Verify Setup

Run this in Turso console:

```sql
SELECT name FROM sqlite_master 
WHERE type='table' AND name LIKE '%cache%';
```

Expected output:
```
cache
cache_stats
query_cache
session_cache
```

---

## 🆕 Creating a New Turso Database (If Needed)

### Option 1: Using CLI

```bash
# Create new database
turso db create dabt-cache --location ams

# Get connection URL
turso db show dabt-cache --url

# Create auth token
turso db tokens create dabt-cache

# Add to .env.local
TURSO_URL=libsql://dabt-cache-your-org.turso.io
TURSO_TOKEN=your_token_here
```

### Option 2: Using Dashboard

1. Go to https://turso.tech/app
2. Click "Create Database"
3. Name: `dabt-cache`
4. Location: Choose closest to your users (e.g., Amsterdam for Oman)
5. Click "Create"
6. Copy the URL and Token
7. Add to `.env.local`

---

## 🔍 Troubleshooting

### Error: "no such table: cache"

**Solution:** You haven't run the SQL file yet. Go to Step 2.

### Error: "TURSO_URL is not defined"

**Solution:** Add Turso credentials to `.env.local`:

```bash
TURSO_URL=libsql://your-database.turso.io
TURSO_TOKEN=your_token_here
```

### Error: "table cache already exists"

**Solution:** This is fine! The SQL uses `IF NOT EXISTS`, so it's safe to run multiple times.

### Cache not working?

**Check:**
1. Turso credentials in `.env.local`
2. Tables exist (run verification query)
3. Check console for errors: `[Turso Cache]`

---

## 📊 Monitoring Cache Performance

### Check Cache Stats

```typescript
import { getCacheStats } from '@/lib/cache/turso';

const stats = await getCacheStats(schoolId);
console.log(`Hit rate: ${stats.hitRate}%`);
console.log(`Total hits: ${stats.totalHits}`);
console.log(`Total misses: ${stats.totalMisses}`);
```

### View Cache Data (SQL)

```sql
-- See all cached items
SELECT 
  key,
  school_id,
  resource_type,
  hit_count,
  datetime(expires_at, 'unixepoch') as expires_at
FROM cache
ORDER BY hit_count DESC
LIMIT 10;

-- Cache statistics by school
SELECT 
  school_id,
  total_hits,
  total_misses,
  ROUND(total_hits * 100.0 / (total_hits + total_misses), 2) as hit_rate_percent
FROM cache_stats;

-- Cache size by resource type
SELECT 
  resource_type,
  COUNT(*) as count,
  SUM(LENGTH(value)) as size_bytes
FROM cache
GROUP BY resource_type;
```

---

## 🧹 Maintenance

### Clean Expired Cache (Automatic)

The code automatically cleans expired entries, but you can also run manually:

```sql
-- Delete expired cache entries
DELETE FROM cache WHERE expires_at < unixepoch();
DELETE FROM query_cache WHERE expires_at < unixepoch();
DELETE FROM session_cache WHERE expires_at < unixepoch();
```

### Clear All Cache (Emergency)

```sql
-- Clear everything (use with caution!)
DELETE FROM cache;
DELETE FROM query_cache;
DELETE FROM session_cache;
DELETE FROM cache_stats;
```

### Reset Cache for One School

```sql
-- Replace 'school-id-here' with actual school ID
DELETE FROM cache WHERE school_id = 'school-id-here';
DELETE FROM query_cache WHERE school_id = 'school-id-here';
DELETE FROM cache_stats WHERE school_id = 'school-id-here';
```

---

## 💡 Best Practices

### 1. Use Existing Database
- **Don't create a separate cache database**
- Use your existing Turso database
- Cache tables are lightweight

### 2. Monitor Hit Rate
- Target: >90% hit rate
- Check weekly: `getCacheStats()`
- Adjust TTL if needed

### 3. Set Appropriate TTL
```typescript
// Frequently changing data (1-2 minutes)
{ ttl: 60 }

// Semi-static data (5 minutes)
{ ttl: 300 }

// Static data (1 hour)
{ ttl: 3600 }
```

### 4. Invalidate on Updates
```typescript
import { invalidateCache } from '@/lib/cache/turso';

// After updating student
await db.students.update({ where: { id }, data });
await invalidateCache(schoolId, 'student');
```

---

## 🎯 Summary

**What to do:**
1. ✅ Use your existing Turso database
2. ✅ Run `scripts/turso/setup-cache-tables.sql` (one time)
3. ✅ Verify tables were created
4. ✅ Start using cache in your code

**What NOT to do:**
- ❌ Don't create a new database (use existing)
- ❌ Don't run SQL in Supabase (only in Turso)
- ❌ Don't worry if tables already exist (safe to re-run)

**Time needed:** 5 minutes  
**Cost:** $0 (uses existing Turso free tier)

---

**Questions?** Check `SCALABILITY_TURSO.md` for usage examples.
