/**
 * Dashboard Hero Tests
 * Unit tests for the dashboard hero component
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { DashboardHero } from '../dashboard-hero';
import { GREETINGS, TEST_IDS } from '@/lib/constants/dashboard';
import type { TeacherInfo, CurrentClass, DashboardStats } from '@/lib/types/dashboard';

describe('DashboardHero', () => {
  const mockTeacher: TeacherInfo = {
    name: 'Ahmed Al-Rashid',
    role: 'Teacher',
    greeting: 'morning' as const,
  };

  const mockStats: DashboardStats = {
    classesToday: 5,
    studentsMarked: 120,
    totalStudents: 150,
    attendanceRate: 80,
  };

  const mockCurrentClass: CurrentClass = {
    nameArabic: 'الصف الثامن أ',
    startTime: '08:00',
    endTime: '09:00',
    room: 'Room 201',
    totalStudents: 30,
    markedStudents: 25,
  };

  const mockOnTakeAttendance = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders hero section', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const hero = screen.getByTestId(TEST_IDS.hero);
      expect(hero).toBeInTheDocument();
    });

    it('displays correct greeting', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const greeting = GREETINGS[mockTeacher.greeting];
      expect(screen.getByText(new RegExp(greeting))).toBeInTheDocument();
    });

    it('displays teacher name', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(new RegExp(mockTeacher.name))).toBeInTheDocument();
    });

    it('displays dashboard label', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText('TEACHER DASHBOARD')).toBeInTheDocument();
    });
  });

  describe('Stats Display', () => {
    it('displays classes today count', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/5 classes today/i)).toBeInTheDocument();
    });

    it('displays students marked count', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/120 students marked/i)).toBeInTheDocument();
    });
  });

  describe('Current Class Display', () => {
    it('displays current class when provided', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(mockCurrentClass.nameArabic)).toBeInTheDocument();
    });

    it('displays class time and room', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/08:00-09:00/)).toBeInTheDocument();
      expect(screen.getByText(/Room 201/)).toBeInTheDocument();
    });

    it('displays unmarked students count', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const unmarked = mockCurrentClass.totalStudents - mockCurrentClass.markedStudents;
      expect(screen.getByText(new RegExp(`${unmarked}/${mockCurrentClass.totalStudents}`))).toBeInTheDocument();
    });

    it('displays NOW badge for current class', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText('NOW')).toBeInTheDocument();
    });

    it('does not display current class section when null', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.queryByText('NOW')).not.toBeInTheDocument();
    });
  });

  describe('Take Attendance Button', () => {
    it('renders take attendance button when current class exists', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const button = screen.getByTestId(TEST_IDS.takeAttendanceButton);
      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent('Take Attendance');
    });

    it('calls onTakeAttendance when button clicked', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const button = screen.getByTestId(TEST_IDS.takeAttendanceButton);
      fireEvent.click(button);

      expect(mockOnTakeAttendance).toHaveBeenCalledTimes(1);
    });

    it('does not render button when no current class', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.queryByTestId(TEST_IDS.takeAttendanceButton)).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper RTL support for Arabic text', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const arabicText = screen.getByText(mockCurrentClass.nameArabic);
      expect(arabicText).toHaveAttribute('dir', 'rtl');
      expect(arabicText).toHaveAttribute('lang', 'ar');
    });

    it('decorative elements have aria-hidden', () => {
      const { container } = render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const decorativeElements = container.querySelectorAll('[aria-hidden="true"]');
      expect(decorativeElements.length).toBeGreaterThan(0);
    });

    it('icons have aria-hidden', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      // Calendar and Users icons should be hidden from screen readers
      const icons = screen.getAllByRole('img', { hidden: true });
      expect(icons.length).toBeGreaterThan(0);
    });
  });

  describe('Styling', () => {
    it('uses CSS variables for button colors', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={mockCurrentClass}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const button = screen.getByTestId(TEST_IDS.takeAttendanceButton);
      const style = button.getAttribute('style');
      
      expect(style).toContain('var(--color-button-primary)');
      expect(style).toContain('var(--gradient-button-light)');
    });

    it('has animated gradient class', () => {
      const { container } = render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const animatedGradient = container.querySelector('.animated-gradient');
      expect(animatedGradient).toBeInTheDocument();
    });

    it('has group class for hover effects', () => {
      render(
        <DashboardHero
          teacher={mockTeacher}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      const hero = screen.getByTestId(TEST_IDS.hero);
      expect(hero).toHaveClass('group');
    });
  });

  describe('Greeting Types', () => {
    it('displays morning greeting', () => {
      render(
        <DashboardHero
          teacher={{ ...mockTeacher, greeting: 'morning' }}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/Good morning/i)).toBeInTheDocument();
    });

    it('displays afternoon greeting', () => {
      render(
        <DashboardHero
          teacher={{ ...mockTeacher, greeting: 'afternoon' }}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/Good afternoon/i)).toBeInTheDocument();
    });

    it('displays evening greeting', () => {
      render(
        <DashboardHero
          teacher={{ ...mockTeacher, greeting: 'evening' }}
          currentClass={null}
          stats={mockStats}
          onTakeAttendance={mockOnTakeAttendance}
        />
      );

      expect(screen.getByText(/Good evening/i)).toBeInTheDocument();
    });
  });
});
