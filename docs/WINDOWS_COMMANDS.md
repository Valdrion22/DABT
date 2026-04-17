# Windows PowerShell Commands for Development

## Clear Next.js Cache

### PowerShell (Recommended)
```powershell
Remove-Item -Recurse -Force .next
```

### CMD
```cmd
rmdir /s /q .next
```

### Git Bash (if installed)
```bash
rm -rf .next
```

## Common Development Commands

### Start Development Server
```powershell
npm run dev
```

### Build for Production
```powershell
npm run build
```

### Run Type Check
```powershell
npm run type-check
# or
npx tsc --noEmit
```

### Run Linter
```powershell
npm run lint
```

## Database Commands

### Run SQL Script in Supabase
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy script content
4. Paste and run

### Check Database Schema
```powershell
# First, run the pre-migration check
# Copy contents of: scripts/sql/00-PRE-MIGRATION-CHECK.sql
# Paste in Supabase SQL Editor and run
```

## Troubleshooting

### Clear All Caches
```powershell
# Remove Next.js cache
Remove-Item -Recurse -Force .next

# Remove node_modules (if needed)
Remove-Item -Recurse -Force node_modules

# Reinstall dependencies
npm install
```

### Check for Port Conflicts
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process by PID (replace 1234 with actual PID)
taskkill /PID 1234 /F
```

### View Running Processes
```powershell
Get-Process | Where-Object {$_.ProcessName -like "*node*"}
```

## Git Commands

### Check Status
```powershell
git status
```

### Commit Changes
```powershell
git add .
git commit -m "Your message"
```

### Push to Remote
```powershell
git push origin main
```

## File Operations

### List Files
```powershell
Get-ChildItem
# or
ls
```

### Create Directory
```powershell
New-Item -ItemType Directory -Path "folder-name"
# or
mkdir folder-name
```

### Copy Files
```powershell
Copy-Item source.txt destination.txt
```

### Move Files
```powershell
Move-Item source.txt destination.txt
```

### Delete Files
```powershell
Remove-Item file.txt
```

### Delete Directory
```powershell
Remove-Item -Recurse -Force directory-name
```

## Environment Variables

### View Environment Variable
```powershell
$env:NODE_ENV
```

### Set Environment Variable (Session)
```powershell
$env:NODE_ENV = "development"
```

### Set Environment Variable (Permanent)
```powershell
[System.Environment]::SetEnvironmentVariable("NODE_ENV", "development", "User")
```

## Package Management

### Install Package
```powershell
npm install package-name
```

### Install Dev Dependency
```powershell
npm install --save-dev package-name
```

### Update Packages
```powershell
npm update
```

### Check Outdated Packages
```powershell
npm outdated
```

## Useful Aliases

Add these to your PowerShell profile (`$PROFILE`):

```powershell
# Open profile for editing
notepad $PROFILE

# Add these lines:
function dev { npm run dev }
function build { npm run build }
function clean { Remove-Item -Recurse -Force .next }
function fresh { 
  Remove-Item -Recurse -Force .next
  npm run dev
}
```

Then reload:
```powershell
. $PROFILE
```

Now you can use:
- `dev` instead of `npm run dev`
- `build` instead of `npm run build`
- `clean` to remove .next folder
- `fresh` to clean and start dev server
