# Auth Module

Clean, modular authentication system.

## Structure

```
auth/
├── types.ts      # Types and interfaces
├── parser.ts     # User data parsing
├── events.ts     # Event handling
└── index.ts      # Public API
```

## Usage

```typescript
import { parseUser, isRelevantAuthEvent, type AuthUser } from '@/lib/auth';

// Parse user from session
const user = await parseUser(supabase, authUser, session);

// Check if event is relevant
if (isRelevantAuthEvent(event)) {
  // Handle event
}
```

## Design

- **Small files**: Each file < 100 lines
- **Single purpose**: One responsibility per file
- **Clean names**: No prefixes or suffixes
- **Easy to edit**: Find what you need fast
