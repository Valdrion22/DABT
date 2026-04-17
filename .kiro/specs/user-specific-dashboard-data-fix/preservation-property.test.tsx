/**
 * Preservation Property Tests
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**
 * 
 * Property 2: Preservation - Role Switching and Real Auth Unchanged
 * 
 * For any input that is NOT a mock mode login (including role switching via 
 * window.__dabt.setRole() and real Supabase authentication), the fixed code 
 * SHALL produce exactly the same behavior as the original code, preserving 
 * the development role-switching feature and real authentication flow.
 * 
 * IMPORTANT: These tests capture baseline behavior on UNFIXED code.
 * They should PASS on unfixed code and continue to PASS after the fix.
 * 
 * NOTE: These tests focus on Real Supabase Auth mode since that's what should
 * remain unchanged. Mock mode role switching will be tested after the fix is
 * implemented, as the current unfixed code has the bug we're fixing.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/lib/contexts/auth-context';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Supabase auth hook - will be configured per test
const mockSupabaseAuth = {
  user: null as any,
  loading: false,
  signOut: jest.fn(),
};

jest.mock('@/lib/hooks/use-supabase-auth', () => ({
  useSupabaseAuth: () => mockSupabaseAuth,
}));

// Test component to access auth context
function TestComponent() {
  const { user, session, isLoading, isAuthenticated } = useAuth();
  
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      <div data-testid="authenticated">{isAuthenticated ? 'true' : 'false'}</div>
      <div data-testid="user-name">{user?.name || 'No user'}</div>
      <div data-testid="user-email">{user?.email || 'No email'}</div>
      <div data-testid="user-role">{user?.role || 'No role'}</div>
      <div data-testid="session-person-id">{session?.personId || 'No person ID'}</div>
      <div data-testid="session-school-id">{session?.schoolId || 'No school ID'}</div>
      <div data-testid="session-role">{session?.role || 'No role'}</div>
      <div data-testid="session-user-id">{session?.userId || 'No user ID'}</div>
    </div>
  );
}

describe('Preservation Property Tests: Real Supabase Auth', () => {
  // Store original env value
  const originalEnv = process.env.NEXT_PUBLIC_USE_MOCK;
  
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Reset mock Supabase auth
    mockSupabaseAuth.user = null;
    mockSupabaseAuth.loading = false;
    mockSupabaseAuth.signOut.mockClear();
  });
  
  afterAll(() => {
    // Restore original env
    process.env.NEXT_PUBLIC_USE_MOCK = originalEnv;
  });

  /**
   * Test 1: Real Supabase Auth Mode Preservation
   * 
   * Observes that real Supabase authentication works identically to unfixed code
   * The fix should NOT modify real auth behavior
   */
  describe('Real Supabase Auth Mode', () => {
    beforeEach(() => {
      // Set to real auth mode
      process.env.NEXT_PUBLIC_USE_MOCK = 'false';
    });

    test('PROPERTY 2: Real auth mode uses Supabase user data', async () => {
      // Arrange: Mock Supabase user
      mockSupabaseAuth.user = {
        id: 'supabase-user-123',
        email: 'real.user@school.om',
        personId: 5001,
        schoolId: 2,
        role: 'teacher',
        fullNameAr: 'مستخدم حقيقي',
        fullNameEn: 'Real User',
        avatarUrl: 'https://example.com/avatar.jpg',
      };
      mockSupabaseAuth.loading = false;
      
      // Act: Render AuthProvider in real mode
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: Should use Supabase user data
      expect(screen.getByTestId('authenticated').textContent).toBe('true');
      expect(screen.getByTestId('user-name').textContent).toBe('مستخدم حقيقي');
      expect(screen.getByTestId('user-email').textContent).toBe('real.user@school.om');
      expect(screen.getByTestId('session-user-id').textContent).toBe('supabase-user-123');
      expect(screen.getByTestId('session-person-id').textContent).toBe('5001');
      expect(screen.getByTestId('session-school-id').textContent).toBe('2');
      expect(screen.getByTestId('session-role').textContent).toBe('teacher');
    });

    test('PROPERTY 2: Real auth mode ignores localStorage mock_session', async () => {
      // Arrange: Put mock session in localStorage (should be ignored)
      localStorage.setItem('mock_session', JSON.stringify({
        user: {
          id: 'mock-user',
          email: 'mock@school.om',
          person_id: 9999,
          school_id: 1,
          role: 'principal',
          full_name_ar: 'مستخدم وهمي',
          full_name_en: 'Mock User',
        },
        token: 'mock-token',
      }));
      
      // Mock Supabase user
      mockSupabaseAuth.user = {
        id: 'supabase-user-456',
        email: 'supabase.user@school.om',
        personId: 6001,
        schoolId: 3,
        role: 'principal',
        fullNameAr: 'مستخدم سوباباس',
        fullNameEn: 'Supabase User',
        avatarUrl: null,
      };
      mockSupabaseAuth.loading = false;
      
      // Act: Render in real mode
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: Should use Supabase data, NOT localStorage
      expect(screen.getByTestId('user-name').textContent).toBe('مستخدم سوباباس');
      expect(screen.getByTestId('user-email').textContent).toBe('supabase.user@school.om');
      expect(screen.getByTestId('session-person-id').textContent).toBe('6001');
      
      // Should NOT be the mock data
      expect(screen.getByTestId('user-name').textContent).not.toBe('مستخدم وهمي');
      expect(screen.getByTestId('session-person-id').textContent).not.toBe('9999');
    });

    test('PROPERTY 2: Real auth mode shows loading state while Supabase loads', async () => {
      // Arrange: Supabase is loading
      mockSupabaseAuth.user = null;
      mockSupabaseAuth.loading = true;
      
      // Act: Render in real mode
      const { rerender } = render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      // Assert: Should show loading
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      
      // Simulate Supabase finishing load
      mockSupabaseAuth.user = {
        id: 'supabase-user-789',
        email: 'loaded.user@school.om',
        personId: 7001,
        schoolId: 1,
        role: 'teacher',
        fullNameAr: 'مستخدم محمل',
        fullNameEn: 'Loaded User',
        avatarUrl: null,
      };
      mockSupabaseAuth.loading = false;
      
      rerender(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: Should show user data
      expect(screen.getByTestId('user-name').textContent).toBe('مستخدم محمل');
    });

    test('PROPERTY 2: Real auth mode with different roles', async () => {
      const roles = [
        { role: 'teacher', name: 'Teacher User', label: 'Teacher' },
        { role: 'principal', name: 'Principal User', label: 'Principal' },
        { role: 'student_affairs', name: 'Affairs User', label: 'Student Affairs' },
      ];
      
      for (const { role, name, label } of roles) {
        // Arrange: Mock Supabase user with specific role
        mockSupabaseAuth.user = {
          id: `user-${role}`,
          email: `${role}@school.om`,
          personId: 1000,
          schoolId: 1,
          role: role,
          fullNameAr: name,
          fullNameEn: name,
          avatarUrl: null,
        };
        mockSupabaseAuth.loading = false;
        
        // Act: Render
        const { unmount } = render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );
        
        await waitFor(() => {
          expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
        });
        
        // Assert: Should use Supabase role
        expect(screen.getByTestId('user-name').textContent).toBe(name);
        expect(screen.getByTestId('user-role').textContent).toBe(label);
        expect(screen.getByTestId('session-role').textContent).toBe(role);
        
        unmount();
      }
    });
  });

  /**
   * Test 2: Logout Functionality Preservation
   * 
   * Observes that logout works correctly in real auth mode
   */
  describe('Logout Functionality in Real Auth Mode', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_USE_MOCK = 'false';
    });

    test('PROPERTY 2: signOut in real mode calls Supabase signOut', async () => {
      // Arrange: Real auth mode
      mockSupabaseAuth.user = {
        id: 'real-user',
        email: 'real@school.om',
        personId: 1001,
        schoolId: 1,
        role: 'teacher',
        fullNameAr: 'مستخدم',
        fullNameEn: 'User',
        avatarUrl: null,
      };
      mockSupabaseAuth.loading = false;
      
      function TestComponentWithSignOut() {
        const { signOut, isAuthenticated } = useAuth();
        return (
          <div>
            <div data-testid="authenticated">{isAuthenticated ? 'true' : 'false'}</div>
            <button onClick={() => signOut()}>Sign Out</button>
          </div>
        );
      }
      
      render(
        <AuthProvider>
          <TestComponentWithSignOut />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.getByTestId('authenticated').textContent).toBe('true');
      });
      
      // Act: Sign out
      const signOutButton = screen.getByText('Sign Out');
      signOutButton.click();
      
      // Assert: Should call Supabase signOut
      await waitFor(() => {
        expect(mockSupabaseAuth.signOut).toHaveBeenCalled();
      });
    });
  });

  /**
   * Test 3: Auth Context API Interface Preservation
   * 
   * Observes that the auth context exposes the expected interface
   */
  describe('Auth Context API Interface', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_USE_MOCK = 'false';
      mockSupabaseAuth.user = {
        id: 'test-user',
        email: 'test@school.om',
        personId: 2001,
        schoolId: 1,
        role: 'teacher',
        fullNameAr: 'مستخدم اختبار',
        fullNameEn: 'Test User',
        avatarUrl: null,
      };
      mockSupabaseAuth.loading = false;
    });

    test('PROPERTY 2: useAuth() exposes all required properties', async () => {
      // Arrange
      function TestComponentWithFullContext() {
        const auth = useAuth();
        return (
          <div>
            <div data-testid="has-user">{auth.user !== undefined ? 'true' : 'false'}</div>
            <div data-testid="has-session">{auth.session !== undefined ? 'true' : 'false'}</div>
            <div data-testid="has-isLoading">{auth.isLoading !== undefined ? 'true' : 'false'}</div>
            <div data-testid="has-isAuthenticated">{auth.isAuthenticated !== undefined ? 'true' : 'false'}</div>
            <div data-testid="has-signOut">{typeof auth.signOut === 'function' ? 'true' : 'false'}</div>
            <div data-testid="has-setRole">{typeof auth.setRole === 'function' ? 'true' : 'false'}</div>
          </div>
        );
      }
      
      // Act
      render(
        <AuthProvider>
          <TestComponentWithFullContext />
        </AuthProvider>
      );
      
      await waitFor(() => {
        // Assert: All properties should be exposed
        expect(screen.getByTestId('has-user').textContent).toBe('true');
        expect(screen.getByTestId('has-session').textContent).toBe('true');
        expect(screen.getByTestId('has-isLoading').textContent).toBe('true');
        expect(screen.getByTestId('has-isAuthenticated').textContent).toBe('true');
        expect(screen.getByTestId('has-signOut').textContent).toBe('true');
        expect(screen.getByTestId('has-setRole').textContent).toBe('true');
      });
    });

    test('PROPERTY 2: user object has expected properties', async () => {
      // Arrange
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: user object properties
      expect(screen.getByTestId('user-name')).toBeInTheDocument();
      expect(screen.getByTestId('user-email')).toBeInTheDocument();
      expect(screen.getByTestId('user-role')).toBeInTheDocument();
      
      // Verify they have values
      expect(screen.getByTestId('user-name').textContent).not.toBe('No user');
      expect(screen.getByTestId('user-email').textContent).not.toBe('No email');
      expect(screen.getByTestId('user-role').textContent).not.toBe('No role');
    });

    test('PROPERTY 2: session object has expected properties', async () => {
      // Arrange
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: session object properties
      expect(screen.getByTestId('session-user-id')).toBeInTheDocument();
      expect(screen.getByTestId('session-role')).toBeInTheDocument();
      expect(screen.getByTestId('session-person-id')).toBeInTheDocument();
      expect(screen.getByTestId('session-school-id')).toBeInTheDocument();
      
      // Verify they have values
      expect(screen.getByTestId('session-user-id').textContent).not.toBe('No user ID');
      expect(screen.getByTestId('session-role').textContent).not.toBe('No role');
      expect(screen.getByTestId('session-person-id').textContent).not.toBe('No person ID');
      expect(screen.getByTestId('session-school-id').textContent).not.toBe('No school ID');
    });

    test('PROPERTY 2: isAuthenticated is true when Supabase user exists', async () => {
      // Act
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert
      expect(screen.getByTestId('authenticated').textContent).toBe('true');
    });

    test('PROPERTY 2: user.id matches session.userId', async () => {
      // Act
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: user.id should match session.userId
      const userId = screen.getByTestId('session-user-id').textContent;
      expect(userId).toBe('test-user');
    });
  });

  /**
   * Test 4: Dev Console NOT Exposed in Real Auth Mode
   * 
   * Observes that window.__dabt is NOT exposed in real auth mode
   */
  describe('Dev Console in Real Auth Mode', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_USE_MOCK = 'false';
      mockSupabaseAuth.user = {
        id: 'real-user',
        email: 'real@school.om',
        personId: 1001,
        schoolId: 1,
        role: 'teacher',
        fullNameAr: 'مستخدم',
        fullNameEn: 'User',
        avatarUrl: null,
      };
      mockSupabaseAuth.loading = false;
    });

    test('PROPERTY 2: window.__dabt is NOT exposed in real auth mode', async () => {
      // Act
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
      
      // Assert: window.__dabt should NOT be defined in real mode
      expect((window as any).__dabt).toBeUndefined();
    });
  });
});
