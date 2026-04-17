/**
 * Bug Condition Exploration Test
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5**
 * 
 * CRITICAL: This test MUST FAIL on unfixed code - failure confirms the bug exists
 * 
 * Property 1: Bug Condition - User-Specific Dashboard Data After Login
 * 
 * For any login where a user successfully authenticates in mock mode and mock_session 
 * is stored in localStorage, the AuthProvider SHALL read the user data from mock_session 
 * and provide the correct full_name_ar, full_name_en, person_id, school_id, and role 
 * to the dashboard, causing the dashboard to display personalized greetings and 
 * user-specific data.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/lib/contexts/auth-context';
import { mockApiService } from '@/lib/mock-data/services/mock-api.service';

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

// Mock Supabase auth hook to return no user (we're testing mock mode)
jest.mock('@/lib/hooks/use-supabase-auth', () => ({
  useSupabaseAuth: () => ({
    user: null,
    loading: false,
    signOut: jest.fn(),
  }),
}));

// Test component to access auth context
function TestComponent() {
  const { user, session, isLoading } = useAuth();
  
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      <div data-testid="user-name">{user?.name || 'No user'}</div>
      <div data-testid="user-email">{user?.email || 'No email'}</div>
      <div data-testid="session-person-id">{session?.personId || 'No person ID'}</div>
      <div data-testid="session-school-id">{session?.schoolId || 'No school ID'}</div>
      <div data-testid="session-role">{session?.role || 'No role'}</div>
    </div>
  );
}

describe('Bug Condition Exploration: User-Specific Dashboard Data', () => {
  // Store original env value
  const originalEnv = process.env.NEXT_PUBLIC_USE_MOCK;
  
  beforeAll(() => {
    // Ensure we're in mock mode for these tests
    process.env.NEXT_PUBLIC_USE_MOCK = 'true';
    
    // Mock window.location to prevent navigation errors in jsdom
    delete (window as any).location;
    (window as any).location = {
      href: 'http://localhost:3000/dashboard',
      pathname: '/dashboard',
      search: '',
      hash: '',
    };
  });
  
  afterAll(() => {
    // Restore original env
    process.env.NEXT_PUBLIC_USE_MOCK = originalEnv;
  });
  
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Clear any stored role
    localStorage.removeItem('dabt_dev_role');
    
    // Reset window.location.pathname to /dashboard
    (window as any).location.pathname = '/dashboard';
  });
  
  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  /**
   * Test Case 1: Ahmed Login
   * 
   * Expected to FAIL on unfixed code:
   * - Expected: user.name = "أحمد أبو الجود"
   * - Actual: user.name = "أحمد المعلم" (from ROLE_DISPLAY_NAMES)
   * 
   * Expected to FAIL on unfixed code:
   * - Expected: session.personId = 2003
   * - Actual: session.personId = 123 (hardcoded)
   */
  test('PROPERTY 1: AuthProvider reads Ahmed user data from mock_session after login', async () => {
    // Arrange: Simulate login with Ahmed's credentials
    const loginResult = await mockApiService.login('ahmed.abujoud@school.om', 'teacher123');
    
    // Store mock session (simulating what login page does)
    localStorage.setItem('mock_session', JSON.stringify(loginResult));
    
    // Verify mock_session was stored correctly
    const storedSession = JSON.parse(localStorage.getItem('mock_session') || '{}');
    expect(storedSession.user.full_name_ar).toBe('أحمد أبو الجود');
    expect(storedSession.user.person_id).toBe(2003);
    expect(storedSession.user.school_id).toBe(1);
    expect(storedSession.user.role).toBe('teacher');
    
    // Act: Render AuthProvider (should read from mock_session)
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    // Wait for auth to initialize
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    // Assert: AuthProvider should provide Ahmed's data from mock_session
    // BUG: On unfixed code, this will show "أحمد المعلم" instead of "أحمد أبو الجود"
    const userName = screen.getByTestId('user-name');
    expect(userName.textContent).toBe('أحمد أبو الجود');
    
    // BUG: On unfixed code, this will show 123 instead of 2003
    const personId = screen.getByTestId('session-person-id');
    expect(personId.textContent).toBe('2003');
    
    // Verify other session data
    const schoolId = screen.getByTestId('session-school-id');
    expect(schoolId.textContent).toBe('1');
    
    const role = screen.getByTestId('session-role');
    expect(role.textContent).toBe('teacher');
    
    const email = screen.getByTestId('user-email');
    expect(email.textContent).toBe('ahmed.abujoud@school.om');
  });

  /**
   * Test Case 2: Principal Login
   * 
   * Expected to FAIL on unfixed code:
   * - Expected: user.name = "سليمان الجابري"
   * - Actual: user.name = "محمد المدير" (from ROLE_DISPLAY_NAMES)
   * 
   * Expected to FAIL on unfixed code:
   * - Expected: session.personId = 2001
   * - Actual: session.personId = 123 (hardcoded)
   */
  test('PROPERTY 1: AuthProvider reads Principal user data from mock_session after login', async () => {
    // Arrange: Simulate login with Principal's credentials
    const loginResult = await mockApiService.login('sulaiman.jabri@school.om', 'principal123');
    
    // Store mock session
    localStorage.setItem('mock_session', JSON.stringify(loginResult));
    
    // Verify mock_session was stored correctly
    const storedSession = JSON.parse(localStorage.getItem('mock_session') || '{}');
    expect(storedSession.user.full_name_ar).toBe('سليمان الجابري');
    expect(storedSession.user.person_id).toBe(2001);
    expect(storedSession.user.role).toBe('principal');
    
    // Act: Render AuthProvider
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    // Wait for auth to initialize
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    // Assert: AuthProvider should provide Principal's data from mock_session
    // BUG: On unfixed code, this will show "محمد المدير" instead of "سليمان الجابري"
    const userName = screen.getByTestId('user-name');
    expect(userName.textContent).toBe('سليمان الجابري');
    
    // BUG: On unfixed code, this will show 123 instead of 2001
    const personId = screen.getByTestId('session-person-id');
    expect(personId.textContent).toBe('2001');
    
    // Verify other session data
    const role = screen.getByTestId('session-role');
    expect(role.textContent).toBe('principal');
    
    const email = screen.getByTestId('user-email');
    expect(email.textContent).toBe('sulaiman.jabri@school.om');
  });

  /**
   * Test Case 3: Multiple Users - Different Data
   * 
   * Tests that different users get different data (not hardcoded)
   * 
   * Expected to FAIL on unfixed code:
   * - All users will show the same hardcoded data
   */
  test('PROPERTY 1: Different users receive different personalized data', async () => {
    // Test with Ahmed
    const ahmedLogin = await mockApiService.login('ahmed.abujoud@school.om', 'teacher123');
    localStorage.setItem('mock_session', JSON.stringify(ahmedLogin));
    
    const { unmount: unmountAhmed } = render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    const ahmedName = screen.getByTestId('user-name').textContent;
    const ahmedPersonId = screen.getByTestId('session-person-id').textContent;
    
    unmountAhmed();
    localStorage.clear();
    
    // Test with Principal
    const principalLogin = await mockApiService.login('sulaiman.jabri@school.om', 'principal123');
    localStorage.setItem('mock_session', JSON.stringify(principalLogin));
    
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    const principalName = screen.getByTestId('user-name').textContent;
    const principalPersonId = screen.getByTestId('session-person-id').textContent;
    
    // Assert: Different users should have different data
    // BUG: On unfixed code, both will show the same hardcoded values
    expect(ahmedName).not.toBe(principalName);
    expect(ahmedPersonId).not.toBe(principalPersonId);
    
    // Verify specific values
    expect(ahmedName).toBe('أحمد أبو الجود');
    expect(ahmedPersonId).toBe('2003');
    expect(principalName).toBe('سليمان الجابري');
    expect(principalPersonId).toBe('2001');
  });

  /**
   * Test Case 4: Dashboard Greeting Uses Actual User Name
   * 
   * This test verifies that the dashboard would display the correct greeting
   * by checking that the auth context provides the right user name.
   * 
   * Expected to FAIL on unfixed code:
   * - Dashboard will show "Good evening, Majed!" for all users
   * - Because user.name is hardcoded to ROLE_DISPLAY_NAMES values
   */
  test('PROPERTY 1: Dashboard can display personalized greeting with actual user name', async () => {
    // Arrange: Login as Ahmed
    const loginResult = await mockApiService.login('ahmed.abujoud@school.om', 'teacher123');
    localStorage.setItem('mock_session', JSON.stringify(loginResult));
    
    // Act: Render AuthProvider
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    // Assert: The user name should be Ahmed's actual name
    // This is what the dashboard would use for the greeting
    const userName = screen.getByTestId('user-name').textContent;
    
    // BUG: On unfixed code, this will be "أحمد المعلم" (generic teacher name)
    // Expected: "أحمد أبو الجود" (actual user's name)
    expect(userName).toBe('أحمد أبو الجود');
    
    // The dashboard should be able to create a greeting like:
    // "Good evening, Ahmed!" or "مساء الخير، أحمد!"
    // But on unfixed code, it would show "Good evening, Majed!" (hardcoded)
    
    // Verify the name is NOT the hardcoded generic name
    expect(userName).not.toBe('أحمد المعلم');
    expect(userName).not.toBe('Majed');
  });

  /**
   * Test Case 5: Session Data Persistence
   * 
   * Verifies that session data persists correctly from localStorage
   * 
   * Expected to FAIL on unfixed code:
   * - AuthProvider ignores localStorage and uses hardcoded values
   */
  test('PROPERTY 1: AuthProvider reads from localStorage mock_session on mount', async () => {
    // Arrange: Pre-populate localStorage with session data (as if user already logged in)
    const loginResult = await mockApiService.login('ahmed.abujoud@school.om', 'teacher123');
    localStorage.setItem('mock_session', JSON.stringify(loginResult));
    
    // Act: Mount AuthProvider (should read existing session)
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
    
    // Assert: Should show Ahmed's data from localStorage
    // BUG: On unfixed code, AuthProvider doesn't read from localStorage
    const userName = screen.getByTestId('user-name');
    expect(userName.textContent).toBe('أحمد أبو الجود');
    
    const personId = screen.getByTestId('session-person-id');
    expect(personId.textContent).toBe('2003');
  });
});
