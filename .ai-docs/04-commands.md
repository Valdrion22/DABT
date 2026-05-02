# Development Commands

## Server & Building

```bash
npm run dev              # Start HTTP dev server on port 2035
npm run dev:https        # Start HTTPS dev server (required for camera/QR scanner)
npm run build            # Build for production
npm run start            # Start production server
npm run clean            # Clean build artifacts and caches
```

## Code Quality

```bash
npm run typecheck        # TypeScript type checking
npm run typecheck:watch  # TypeScript watch mode
npm run lint             # ESLint code linting
npm run lint:fix         # ESLint with auto-fix
```

## Testing

```bash
npm run test             # Run Jest tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

### Testing Single Features

```bash
npm test -- attendance.test.ts                    # Run single test file
npm test -- --testNamePattern="QR Scanner"        # Run tests matching pattern
npm run test:coverage                             # Generate coverage HTML
```

## Analysis & Utilities

```bash
npm run build:analyze    # Analyze bundle size (ANALYZE=true)
npm run vercel:check     # Pre-deployment verification
npm run clean:temp       # Clean temporary build files
```

## Important Notes

- **HTTPS required** for camera/QR scanner features → use `npm run dev:https`
- **Port 2035** is default for HTTP dev server
- **Type checking** should pass before committing
- **Tests** should pass before deployment
