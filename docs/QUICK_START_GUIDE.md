# Dabt - Quick Start Guide

**Last Updated:** March 26, 2026  
**For:** Developers joining the project

---

## 🚀 Getting Started (5 Minutes)

### Prerequisites
- Node.js 20+ installed
- npm 10+ installed
- Git installed
- Code editor (VS Code recommended)

### 1. Clone & Install
```bash
# Clone repository
git clone <repository-url>
cd dabt

# Install dependencies
npm install

# This installs dependencies for both web and API workspaces
```

### 2. Set Up Environment Variables
```bash
# Copy environment template
cp .env.example apps/web/.env.local
cp .env.example apps/api/.env

# Edit the files and fill in your values
# See .env.example for detailed instructions
```

### 3. Start Development Servers
```bash
# Terminal 1: Start web app (port 3000)
npm run dev:web

# Terminal 2: Start API (port 4000)
npm run dev:api
```

### 4. Open Browser
```
http://localhost:3000
```

---

## 📁 Project Structure

```
dabt/
├── apps/
│   ├── web/          # Next.js 14 frontend
│   │   ├── src/
│   │   │   ├── app/           # Pages (App Router)
│   │   │   ├── components/    # React components
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── lib/           # Utilities & types
│   │   │   └── ...
│   │   └── package.json
│   │
│   └── api/          # NestJS 10 backend
│       ├── src/
│       │   ├── trpc/          # tRPC routes
│       │   ├── supabase/      # Supabase service
│       │   └── ...
│       └── package.json
│
├── .env.example      # Environment template
└── package.json      # Root workspace config
```

---

## 🔑 Key Concepts

### Authentication
- Uses Clerk for authentication
- `useAuth()` hook provides user data
- `useRequireAuth()` for protected routes

```typescript
import { useAuth } from '@/lib/contexts/auth-context';

function MyComponent() {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please sign in</div>;
  }
  
  return <div>Welcome, {user.name}!</div>;
}
```

### Error Handling
- Global `ErrorBoundary` catches all errors
- Displays user-friendly error UI
- Logs errors for monitoring

### Styling
- Tailwind CSS 4 for styling
- CSS variables in `globals.css`
- `cn()` utility for conditional classes

```typescript
import { cn } from '@/lib/utils';

<div className={cn(
  "base-class",
  isActive && "active-class",
  "another-class"
)} />
```

### Data Fetching
- Currently uses mock data
- `useDashboardData()` hook for dashboard
- Will be replaced with real API calls

---

## 🛠️ Common Commands

### Development
```bash
# Start web dev server
npm run dev:web

# Start API dev server
npm run dev:api

# Type check
npm run typecheck

# Lint
npm run lint

# Run tests
npm test
```

### Build
```bash
# Build all workspaces
npm run build

# Build specific workspace
npm run build -w @dabt/web
npm run build -w @dabt/api
```

### Database
```bash
# Supabase (when set up)
npx supabase start
npx supabase db push

# Turso (when set up)
turso db create dabt-school-1
turso db shell dabt-school-1
```

---

## 🐛 Troubleshooting

### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules apps/*/node_modules
npm install
```

### TypeScript errors
```bash
# Run type check to see all errors
npm run typecheck

# Check specific file
npx tsc --noEmit apps/web/src/path/to/file.tsx
```

### Port already in use
```bash
# Kill process on port 3000
npx kill-port 3000

# Kill process on port 4000
npx kill-port 4000
```

### Environment variables not loading
```bash
# Verify .env.local exists
ls -la apps/web/.env.local

# Check file contents (don't commit this!)
cat apps/web/.env.local

# Restart dev server after changing env vars
```

---

## 📚 Important Files

### Configuration
- `apps/web/next.config.ts` - Next.js configuration
- `apps/web/tailwind.config.js` - Tailwind CSS configuration
- `apps/web/tsconfig.json` - TypeScript configuration
- `apps/api/nest-cli.json` - NestJS configuration

### Styling
- `apps/web/src/app/globals.css` - Global styles & CSS variables
- Design system uses purple (#8B5CF6) as primary color

### Types
- `apps/web/src/lib/types/user.ts` - User types
- `apps/web/src/lib/types/dashboard.ts` - Dashboard types

### Navigation
- `apps/web/src/lib/config/navigation.config.ts` - Navigation structure
- Single source of truth for all navigation items

---

## 🎯 Current Status

### ✅ Implemented
- Basic UI components (sidebar, navigation, dashboard)
- Authentication context (Clerk integration)
- Error boundary
- TypeScript strict mode
- Tailwind CSS styling
- Mock data for development

### 🚧 In Progress
- Real API integration
- Database setup (Supabase, Turso, Firebase)
- Offline support (service worker)
- QR code scanning

### 📋 TODO
- Exit management
- Intelligence pipeline
- Notifications (WhatsApp, SMS)
- Reports
- Real-time updates

---

## 🤝 Contributing

### Before Making Changes
1. Pull latest changes: `git pull`
2. Create feature branch: `git checkout -b feature/your-feature`
3. Run type check: `npm run typecheck`
4. Run tests: `npm test`

### Making Changes
1. Follow existing code style
2. Add TypeScript types (no `any`)
3. Write tests for new features
4. Update documentation

### Submitting Changes
1. Run type check: `npm run typecheck`
2. Run linter: `npm run lint`
3. Run tests: `npm test`
4. Commit with clear message
5. Push and create pull request

---

## 📖 Documentation

### Code Documentation
- See `apps/web/docs/` for detailed documentation
- `COMPREHENSIVE_AUDIT_REPORT.md` - Full audit results
- `FIXES_APPLIED.md` - Recent fixes
- `tech.md` - Technology stack
- `architecture.md` - System architecture
- `code-standards.md` - Coding standards

### External Resources
- [Next.js Docs](https://nextjs.org/docs)
- [NestJS Docs](https://docs.nestjs.com)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Clerk Docs](https://clerk.com/docs)
- [Supabase Docs](https://supabase.com/docs)

---

## 💡 Tips

### VS Code Extensions (Recommended)
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Error Translator
- GitLens

### Keyboard Shortcuts
- `Ctrl/Cmd + B` - Toggle sidebar (in app)
- `Ctrl/Cmd + K` - Quick search (in app)
- `/` - Focus search (in app)

### Performance
- Use `React.memo()` for expensive components
- Use `useMemo()` for expensive computations
- Use `useCallback()` for event handlers
- Lazy load heavy components

### Debugging
- Use React DevTools browser extension
- Check browser console for errors
- Use `console.log()` sparingly (use debugger instead)
- Check Network tab for API calls

---

## 🆘 Getting Help

### Internal Resources
- Check `apps/web/docs/` folder
- Read code comments
- Ask team members

### External Resources
- Stack Overflow
- Next.js Discord
- NestJS Discord
- GitHub Issues

---

**Happy Coding! 🎉**
