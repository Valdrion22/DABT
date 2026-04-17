# Bugfix Requirements Document

## Introduction

This document defines the requirements for fixing a critical authentication bug where the dashboard displays hardcoded user data instead of personalized data for the logged-in user. Currently, when any user logs in (e.g., ahmed.abujoud@school.om), the dashboard shows "Good evening, Majed!" and Majed's schedule/data instead of the actual logged-in user's information.

The root cause is a disconnect in the authentication flow: the login page stores session data in localStorage as 'mock_session', but the auth context (src/lib/contexts/auth-context.tsx) ignores this stored session and uses hardcoded mock data based on an activeRole state variable instead.

This bug affects all users in mock mode and prevents proper testing of user-specific features.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user logs in with ahmed.abujoud@school.om credentials THEN the system displays "Good evening, Majed!" instead of "Good evening, Ahmed!"

1.2 WHEN a user logs in with any valid credentials THEN the system displays hardcoded schedule data for Majed instead of the logged-in user's schedule

1.3 WHEN the login page stores user session in localStorage as 'mock_session' THEN the auth context ignores this stored session data

1.4 WHEN the auth context initializes in mock mode THEN the system uses hardcoded ROLE_DISPLAY_NAMES and activeRole state instead of reading from localStorage 'mock_session'

1.5 WHEN a user's session data is stored in localStorage THEN the dashboard components receive hardcoded user data (id: 'dev-user-1', name: 'أحمد المعلم') instead of the actual logged-in user's data

### Expected Behavior (Correct)

2.1 WHEN a user logs in with ahmed.abujoud@school.om credentials THEN the system SHALL display "Good evening, Ahmed!" (or the user's Arabic name from the session)

2.2 WHEN a user logs in with any valid credentials THEN the system SHALL display personalized schedule data specific to that user

2.3 WHEN the login page stores user session in localStorage as 'mock_session' THEN the auth context SHALL read and use this stored session data

2.4 WHEN the auth context initializes in mock mode THEN the system SHALL read the 'mock_session' from localStorage and populate user/session state with the actual logged-in user's data

2.5 WHEN a user's session data is stored in localStorage THEN the dashboard components SHALL receive the actual logged-in user's data (id, name, email, person_id, role) from the session

### Unchanged Behavior (Regression Prevention)

3.1 WHEN the system is in real Supabase auth mode (not mock mode) THEN the system SHALL CONTINUE TO use Supabase authentication and ignore localStorage 'mock_session'

3.2 WHEN a user is not authenticated THEN the system SHALL CONTINUE TO redirect to the login page

3.3 WHEN the auth context provides user and session objects THEN the system SHALL CONTINUE TO expose the same interface (user.id, user.name, user.email, session.userId, session.role, session.personId, session.schoolId)

3.4 WHEN the dev role switcher (window.__dabt.setRole) is used THEN the system SHALL CONTINUE TO allow role switching in mock mode for development purposes

3.5 WHEN a user signs out THEN the system SHALL CONTINUE TO clear the session and redirect to the login page

3.6 WHEN dashboard components access useAuth() hook THEN the system SHALL CONTINUE TO receive user and session data through the same context API
