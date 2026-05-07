# Enable Leaked Password Protection

## Overview

Supabase Auth can check passwords against the HaveIBeenPwned database to prevent users from using compromised passwords. This feature is currently disabled in your project.

## The Warning

```
Leaked password protection is currently disabled.
Supabase Auth prevents the use of compromised passwords by checking against HaveIBeenPwned.org.
Enable this feature to enhance security.
```

## How to Enable

### Via Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Settings**
3. Scroll to **Password Settings**
4. Find **"Leaked Password Protection"**
5. Toggle it **ON**
6. Click **Save**

### Via Supabase Management API

```bash
curl -X PATCH 'https://api.supabase.com/v1/projects/{ref}/config/auth' \
  -H "Authorization: Bearer {service_role_key}" \
  -H "Content-Type: application/json" \
  -d '{
    "SECURITY_LEAKED_PASSWORD_PROTECTION": true
  }'
```

Replace:
- `{ref}` with your project reference ID
- `{service_role_key}` with your service role key

## What This Does

When enabled:

1. **On Sign Up**: New users cannot use passwords that appear in known data breaches
2. **On Password Change**: Users cannot change to a compromised password
3. **Privacy Preserved**: Only a hash prefix is sent to HaveIBeenPwned (k-anonymity model)
4. **No Performance Impact**: Check happens asynchronously

## How It Works

Supabase uses the [HaveIBeenPwned Pwned Passwords API](https://haveibeenpwned.com/API/v3#PwnedPasswords):

1. User submits a password
2. Password is hashed with SHA-1
3. First 5 characters of hash are sent to HaveIBeenPwned
4. API returns all hashes starting with those 5 characters
5. Supabase checks if full hash matches any returned hashes
6. If match found, password is rejected

**Privacy**: The full password or hash is never sent to HaveIBeenPwned.

## User Experience

### Before Enabling
```
User: Sets password "password123"
System: ✅ Password accepted (even though it's compromised)
```

### After Enabling
```
User: Sets password "password123"
System: ❌ "This password has been found in a data breach. Please choose a different password."

User: Sets password "MyS3cur3P@ssw0rd2024!"
System: ✅ Password accepted
```

## Error Messages

When a user tries to use a compromised password, they'll see:

```
Password has been found in a data breach and cannot be used.
Please choose a different password.
```

## Testing

After enabling, test with a known compromised password:

```javascript
// This should fail
const { error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'password123'  // Known compromised password
})

console.log(error)  // Should show leaked password error
```

## Recommendations

### ✅ Enable This Feature

- **Low friction**: Only affects users choosing weak passwords
- **High security value**: Prevents credential stuffing attacks
- **Industry standard**: Used by major platforms (Google, Microsoft, etc.)
- **Privacy-preserving**: Uses k-anonymity model

### Additional Password Security

Consider also configuring:

1. **Minimum Password Length**: Set to at least 12 characters
2. **Password Strength Requirements**: Require mix of characters
3. **Password History**: Prevent reusing recent passwords
4. **MFA**: Require multi-factor authentication for sensitive accounts

These can be configured in the same Authentication → Settings page.

## References

- [Supabase Password Security Docs](https://supabase.com/docs/guides/auth/password-security)
- [HaveIBeenPwned API](https://haveibeenpwned.com/API/v3)
- [k-Anonymity Model](https://en.wikipedia.org/wiki/K-anonymity)
- [Troy Hunt's Blog on Pwned Passwords](https://www.troyhunt.com/ive-just-launched-pwned-passwords-version-2/)

## Impact

- **No breaking changes**: Existing users keep their passwords
- **Only affects new passwords**: Sign ups and password changes
- **Improves security posture**: Reduces risk of credential stuffing
- **Resolves linter warning**: Clears the `auth_leaked_password_protection` warning
