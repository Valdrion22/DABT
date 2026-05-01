# Install Turso CLI on Windows

**Note:** CLI is optional - your database already works without it!

---

## Option 1: Scoop (Recommended)

```powershell
# Install Scoop package manager
irm get.scoop.sh | iex

# Install Turso CLI
scoop install turso

# Verify
turso --version
```

## Option 2: Manual Download

```powershell
# Download latest release
$url = "https://github.com/tursodatabase/turso-cli/releases/download/v0.95.0/turso-windows-amd64.exe"
Invoke-WebRequest -Uri $url -OutFile "$env:USERPROFILE\turso.exe"

# Add to PATH
$path = [Environment]::GetEnvironmentVariable("Path", "User")
[Environment]::SetEnvironmentVariable("Path", "$path;$env:USERPROFILE", "User")

# Restart PowerShell, then verify
turso --version
```

## Option 3: WSL (Linux Subsystem)

```bash
# In WSL terminal
curl -sSfL https://get.tur.so/install.sh | bash

# Verify
turso --version
```

---

## After Installation

### Login to Turso

```bash
turso auth login
```

### Check Your Database

```bash
# List databases
turso db list

# Connect to your database
turso db shell dabt

# Check tables
.tables

# Exit
.quit
```

### View Database Info

```bash
turso db show dabt
```

---

## Do You Need CLI?

**No!** Your database is already configured and working:

- ✅ Database URL in `.env.local`
- ✅ Token configured
- ✅ App will connect automatically

**CLI is only useful for:**
- Viewing database schema
- Running SQL queries manually
- Managing multiple databases
- Debugging connection issues

**For deployment, you only need:**
1. Add env vars to Vercel
2. Push code
3. Done!

See `QUICK_START.md` for deployment steps.
