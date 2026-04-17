# Local Build Cache Configuration

## Problem
When the project folder is on a network drive (like `F:\School\dabt`), Next.js's `.next` build cache can be extremely slow, causing warnings like:
```
⚠ Slow filesystem detected. The benchmark took 703ms.
```

## Solution
Use a **directory junction** to redirect the `.next` folder to a local drive (C:) for much faster builds.

### Quick Setup (Recommended)

**Option 1: Batch File (No Admin Required)**
```bash
.\scripts\setup-local-build.bat
```

**Option 2: PowerShell (Requires Admin)**
```powershell
.\scripts\setup-local-build.ps1
```

### How It Works
- **Build cache location**: `C:\Temp\dabt-next-dev\`
- **Junction**: `.next` folder points to local directory
- **Fast**: Uses local C: drive instead of network F: drive
- **Transparent**: Next.js doesn't know the difference

### Manual Setup
If you prefer to set it up manually:

```bash
# 1. Remove existing .next folder
rmdir /s /q .next

# 2. Create local directory
mkdir C:\Temp\dabt-next-dev

# 3. Create junction (no admin required)
mklink /J .next C:\Temp\dabt-next-dev
```

### Benefits
✅ **Faster builds**: 5-10x faster compilation  
✅ **Faster hot reload**: Instant file change detection  
✅ **No network latency**: All I/O is local  
✅ **Automatic cleanup**: Windows manages temp folder  

### Commands

#### Clean temp build cache
```bash
npm run clean:temp
```

#### Clean all caches (including node_modules cache)
```bash
npm run clean
```

### Troubleshooting

**Q: Where is my build cache now?**  
A: Run this in PowerShell to see the location:
```powershell
node -e "console.log(require('os').tmpdir())"
```
Then look for `.next-dabt` folder inside.

**Q: Can I go back to using `.next` in the project folder?**  
A: Yes, edit `next.config.js` and change:
```javascript
distDir: '.next',
```

**Q: Will this affect production builds?**  
A: No, production builds (`npm run build`) work the same way. This only affects development mode.

**Q: What if I run out of disk space?**  
A: Run `npm run clean:temp` or let Windows automatically clean old temp files.

### Notes
- The temp directory is **not tracked by git** (it's outside the project)
- Each project gets its own temp folder (`.next-projectname`)
- Safe to delete anytime - Next.js will rebuild on next `npm run dev`
