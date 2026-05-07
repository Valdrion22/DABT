# 🎓 DABT v2 - Digital Attendance & Behavior Tracking

> Modern, production-ready attendance and behavior management system for Omani schools

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Latest-green)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8)](https://tailwindcss.com/)

---

## 🌟 Features

### 📊 Attendance Management
- **Real-time tracking** - Live attendance monitoring
- **QR code scanning** - Fast student check-in
- **Automated reports** - Daily, weekly, and monthly reports
- **Parent notifications** - Automatic absence alerts

### 🎯 Behavior Tracking
- **Positive reinforcement** - Track good behavior
- **Incident management** - Document and resolve issues
- **Severity levels** - 3-tier classification system
- **Analytics dashboard** - Behavior trends and insights

### 🚪 Exit Management
- **Digital exit passes** - Paperless exit requests
- **Real-time monitoring** - Track students outside class
- **Approval workflow** - Teacher/admin authorization
- **Safety protocols** - Emergency exit procedures

### 👥 Student Management
- **Comprehensive profiles** - Complete student information
- **Risk assessment** - Behavioral risk scoring
- **Performance tracking** - Academic and behavioral metrics
- **Parent portal** - Family access to student data

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Modern web browser

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/dabt-v2.git
cd dabt-v2

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run database migrations
npm run db:migrate

# Start development server
npm run dev              # HTTP (port 2035)
# OR
npm run dev:https        # HTTPS (port 2035) - Required for camera access
```

Visit `http://localhost:2035` (or `https://localhost:2035` for HTTPS).

**🔒 Need HTTPS?** (Required for camera/QR scanner)
Configure HTTPS in your development environment for camera/QR scanner features.

### First-Time Setup

1. **Configure Supabase**
   - Create a new Supabase project
   - Run the SQL scripts in `scripts/sql/`
   - Update `.env.local` with your credentials

2. **Seed Test Data** (optional)
   ```bash
   npm run db:seed
   ```

3. **Create Admin User**
   - Visit `/login`
   - Use the default admin credentials (see docs)

📚 **Detailed setup guide:** [docs/development/QUICK_START.md](./docs/development/QUICK_START.md)

---

## 🌍 Internationalization (i18n)

**Status:** ✅ **Fully Migrated** (May 2026)

DABT Edu supports **Arabic (AR)** and **English (EN)** with a centralized translation system.

### Quick Facts
- **1,090 translations** across 11 sections
- **98 files migrated** to use translation catalog
- **93.3% automation** rate
- **Type-safe** with TypeScript autocomplete
- **RTL/LTR** layout support

### Usage
```tsx
import { useTranslation } from '@/lib/i18n';

export function MyComponent() {
  const { t, isRTL } = useTranslation();
  
  return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      <h1>{t.dashboard.title}</h1>
      <p>{t.common.welcome}</p>
    </div>
  );
}
```

### Documentation
- **Migration Guide:** [`I18N_MIGRATION_GUIDE.md`](./I18N_MIGRATION_GUIDE.md)
- **Complete Report:** [`I18N_COMPLETE.md`](./I18N_COMPLETE.md)
- **Quick Reference:** [`I18N_MIGRATION_SUMMARY.md`](./I18N_MIGRATION_SUMMARY.md)

---

## 📁 Project Structure

```
dabt-v2/
├── docs/                 # 📚 All documentation
│   ├── architecture/     # System design & architecture
│   ├── development/      # Development guides
│   ├── refactoring/      # Migration & refactoring docs
│   └── production/       # Deployment & production guides
│
├── scripts/              # 🛠️ Utility scripts
│   ├── python/           # Python automation tools
│   ├── sql/              # Database scripts
│   └── dev/              # Development scripts
│
├── src/                  # 💻 Source code
│   ├── app/              # Next.js 15 App Router
│   ├── components/       # React components
│   ├── lib/              # Core library code
│   ├── hooks/            # React hooks
│   ├── types/            # TypeScript types
│   └── styles/           # Global styles
│
├── public/               # Static assets
└── supabase/             # Supabase configuration
```

📚 **Full structure guide:** [docs/architecture/PROJECT_STRUCTURE_AUDIT.md](./docs/architecture/PROJECT_STRUCTURE_AUDIT.md)

---

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start HTTP dev server (port 2035)
npm run dev:https        # Start HTTPS dev server (port 2035) - Required for camera
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run typecheck        # TypeScript type checking
npm run lint             # ESLint code linting
npm run format           # Prettier code formatting

# Database
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed test data
npm run db:reset         # Reset database

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report

# Utilities
npm run analyze          # Analyze bundle size
npm run clean            # Clean build artifacts
```

### Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Follow the code style guide
   - Write tests for new features
   - Update documentation

3. **Test your changes**
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   ```

4. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: your feature description"
   git push origin feature/your-feature-name
   ```

5. **Create a pull request**

📚 **Development guide:** [docs/development/](./docs/development/)

---

## 🏗️ Tech Stack

### Frontend
- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS
- **[shadcn/ui](https://ui.shadcn.com/)** - Re-usable components
- **[Framer Motion](https://www.framer.com/motion/)** - Animations

### Backend
- **[Supabase](https://supabase.com/)** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Real-time subscriptions
  - Row Level Security (RLS)
  - Storage

### State Management
- **[Zustand](https://zustand-demo.pmnd.rs/)** - Lightweight state management
- **React Context** - Component-level state

### Development Tools
- **[ESLint](https://eslint.org/)** - Code linting
- **[Prettier](https://prettier.io/)** - Code formatting
- **[Jest](https://jestjs.io/)** - Testing framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type checking

---

## 📖 Documentation

### For Developers
- **[Quick Start Guide](./docs/development/QUICK_START.md)** - Get up and running
- **[Architecture Guide](./docs/architecture/ARCHITECTURE_GUIDE.md)** - System design
- **[Migration Guide](./docs/refactoring/MIGRATION_GUIDE.md)** - Code patterns
- **[API Documentation](./docs/api/)** - API reference
- **[Security Documentation](./docs/SECURITY.md)** - Security features & best practices

### For DevOps
- **[Production Guide](./docs/production/PRODUCTION_READINESS_UPGRADE_PLAN.md)** - Deployment
- **[Build Configuration](./docs/development/BUILD_STATUS.md)** - Build setup

### For Project Managers
- **[Feature Checklist](./docs/development/IMPLEMENTATION_CHECKLIST.md)** - Progress tracking
- **[Refactoring Status](./docs/refactoring/)** - Technical debt management

📚 **Full documentation:** [docs/README.md](./docs/README.md)

---

## 🔒 Security

### Authentication
- Supabase Auth with JWT tokens
- Role-based access control (RBAC)
- Row Level Security (RLS) policies

### Data Protection
- All queries filtered by `school_id`
- Encrypted data at rest and in transit
- Secure session management

### Best Practices
- Input validation with Zod schemas
- SQL injection prevention
- XSS protection
- CSRF tokens

📚 **Security guide:** [docs/architecture/SECURITY.md](./docs/architecture/SECURITY.md)

---

## 🔐 Credential Rotation & Test Suite

### Running the Test Suite

The connection test suite validates all infrastructure components:

```bash
# Run all tests
npm test

# Run connection tests specifically
npm test -- --testPathPattern="connection-tests"

# Run with coverage
npm test -- --coverage
```

### Test Suite Components

The test suite (`src/lib/__tests__/connection-tests.test.ts`) validates:

1. **Supabase Connection Tests**
   - Service role key authentication
   - RLS policy enforcement
   - Schema table accessibility
   - RLS policy existence on all tables

2. **Turso Connection Tests**
   - libsql client initialization with URL and auth token
   - WAL mode enabled
   - Supabase table replication

3. **Cache Performance Tests**
   - Cache hit ratio > 90% for hot queries
   - TTL configuration validation
   - Cache-aside pattern implementation

4. **Latency Performance Tests**
   - p95 ≤ 200ms for cached reads
   - p95 ≤ 800ms for direct Supabase reads
   - p95 ≤ 400ms for Turso reads under 1k rps

5. **Schema Validation Tests**
   - All 48 tables from `current.sql` accessible

### Credential Rotation

#### Supabase Credentials

1. **Rotate Anon/Service Keys**
   ```bash
   # 1. Generate new keys in Supabase Dashboard
   #    Settings > API > New API keys

   # 2. Update environment variables
   #    .env.local (development)
   #    .env.production (production secrets manager)

   # 3. Restart the application
   npm run dev

   # 4. Re-run the test suite
   npm test -- --testPathPattern="connection-tests"
   ```

2. **Rotate Database Password**
   ```bash
   # 1. Update in Supabase Dashboard
   #    Settings > Database > Connection string

   # 2. Update DATABASE_URL in environment

   # 3. Verify connection
   npm test -- --testPathPattern="connection-tests"
   ```

#### Turso Credentials

1. **Rotate Turso Auth Token**
   ```bash
   # 1. Generate new token in Turso Dashboard
   #    Database > Settings > Security > New Token

   # 2. Update TURSO_TOKEN in environment

   # 3. Verify edge cache replication
   npm test -- --testPathPattern="connection-tests"
   ```

#### Redis Credentials

1. **Rotate Redis Password**
   ```bash
   # 1. Update REDIS_PASSWORD in environment

   # 2. Verify cache operations
   npm test -- --testPathPattern="connection-tests"
   ```

### Docker Local Development

Start the full local stack with Docker Compose:

```bash
# Start all services (Supabase, Turso, Redis)
docker-compose -f docker-compose.yml up -d

# Start with Next.js app
docker-compose -f docker-compose.yml -f docker-compose.override.yml up -d

# Stop all services
docker-compose -f docker-compose.yml down

# View logs
docker-compose -f docker-compose.yml logs -f
```

Services available:
- Supabase DB: `localhost:5432`
- Supabase Studio: `localhost:3001`
- Supabase API: `localhost:54321`
- Turso Proxy: `localhost:8080`
- Turso SQLite: `localhost:8081`
- Redis: `localhost:6379`
- Redis Commander: `localhost:8082`

### Environment Variables Reference

| Variable | Service | Description | Rotation Impact |
|----------|---------|-------------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | Project URL | Requires full re-test |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase | Public anon key | Client-side needs restart |
| `SUPABASE_SERVICE_KEY` | Supabase | Service role key | Server-side needs restart |
| `TURSO_URL` | Turso | Database URL | Cache replication re-test |
| `TURSO_TOKEN` | Turso | Auth token | Edge cache re-test |
| `UPSTASH_REDIS_REST_URL` | Redis | Redis REST URL | Cache operations re-test |
| `UPSTASH_REDIS_REST_TOKEN` | Redis | Redis auth token | Cache operations re-test |
| `REDIS_PASSWORD` | Redis | Redis password | Local Redis re-test |
| `CRON_SECRET` | App | Cron job secret | Cron endpoints re-test |

---

## 🌍 Internationalization

DABT v2 supports multiple languages:
- **Arabic (ar)** - Primary language
- **English (en)** - Secondary language

Language switching is available in the user interface.

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Write/update tests**
5. **Update documentation**
6. **Submit a pull request**

📚 **Contributing guide:** [CONTRIBUTING.md](./CONTRIBUTING.md)

---

## 📊 Project Status

### Current Phase: Production Readiness ✅
- ✅ Core features complete
- ✅ Database schema finalized
- ✅ Authentication implemented
- ✅ RLS policies enforced
- ✅ Code refactored
- ✅ Documentation complete
- 🚧 Testing in progress
- 🚧 Performance optimization

### Roadmap
- **Q2 2026** - Beta testing with pilot schools
- **Q3 2026** - Production deployment
- **Q4 2026** - Mobile app development

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 👥 Team

**DABT v2 Development Team**
- Project Lead: [Name]
- Lead Developer: [Name]
- UI/UX Designer: [Name]
- Database Architect: [Name]

---

## 📞 Support

### Getting Help
- 📧 Email: support@dabt.om
- 💬 Discord: [Join our server](https://discord.gg/dabt)
- 📖 Documentation: [docs/](./docs/)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/dabt-v2/issues)

### Reporting Bugs
Please use the [issue tracker](https://github.com/your-org/dabt-v2/issues) and include:
- Description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details

---

## 🙏 Acknowledgments

- **Omani Ministry of Education** - Project sponsorship
- **Supabase** - Backend infrastructure
- **Vercel** - Hosting platform
- **Open source community** - Amazing tools and libraries

---

## 📈 Stats

![GitHub stars](https://img.shields.io/github/stars/your-org/dabt-v2?style=social)
![GitHub forks](https://img.shields.io/github/forks/your-org/dabt-v2?style=social)
![GitHub issues](https://img.shields.io/github/issues/your-org/dabt-v2)
![GitHub pull requests](https://img.shields.io/github/issues-pr/your-org/dabt-v2)

---

**Built with ❤️ for Omani schools**

*Last updated: April 16, 2026*
