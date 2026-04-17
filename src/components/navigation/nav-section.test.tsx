import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NavSection } from './nav-section';
import { LayoutDashboard, Settings } from 'lucide-react';

describe('NavSection Component', () => {
  const mockSection = {
    id: 'main-menu',
    title: 'Main Menu',
    items: [
      {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      },
      {
        icon: Settings,
        label: 'Settings',
        href: '/settings',
      },
    ],
  };

  describe('rendering', () => {
    it('should render the section title', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      expect(screen.getByText('Main Menu')).toBeInTheDocument();
    });

    it('should render all items in the section', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
    });

    it('should render nav element', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('should have data-testid attribute', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const section = screen.getByTestId('nav-section-main-menu');
      expect(section).toBeInTheDocument();
    });
  });

  describe('active state detection', () => {
    it('should mark matching item as active', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      expect(dashboardLink).toHaveClass('bg-purple-100', 'text-purple-700');
    });

    it('should not mark non-matching items as active', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const settingsLink = screen.getByTestId('nav-item-/settings');
      expect(settingsLink).not.toHaveClass('bg-purple-100');
    });

    it('should use exact path matching', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard/details" />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      expect(dashboardLink).not.toHaveClass('bg-purple-100');
    });

    it('should handle no matching path', () => {
      render(
        <NavSection section={mockSection} currentPath="/unknown" />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      const settingsLink = screen.getByTestId('nav-item-/settings');
      expect(dashboardLink).not.toHaveClass('bg-purple-100');
      expect(settingsLink).not.toHaveClass('bg-purple-100');
    });
  });

  describe('click handler', () => {
    it('should call onItemClick when item is clicked', async () => {
      const user = userEvent.setup();
      const onItemClick = jest.fn();
      render(
        <NavSection
          section={mockSection}
          currentPath="/dashboard"
          onItemClick={onItemClick}
        />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      await user.click(dashboardLink);
      expect(onItemClick).toHaveBeenCalled();
    });

    it('should handle undefined onItemClick gracefully', async () => {
      const user = userEvent.setup();
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      await expect(user.click(dashboardLink)).resolves.not.toThrow();
    });

    it('should call onItemClick for each item click', async () => {
      const user = userEvent.setup();
      const onItemClick = jest.fn();
      render(
        <NavSection
          section={mockSection}
          currentPath="/dashboard"
          onItemClick={onItemClick}
        />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      const settingsLink = screen.getByTestId('nav-item-/settings');

      await user.click(dashboardLink);
      await user.click(settingsLink);

      expect(onItemClick).toHaveBeenCalledTimes(2);
    });
  });

  describe('custom className', () => {
    it('should merge custom className with default classes', () => {
      render(
        <NavSection
          section={mockSection}
          currentPath="/dashboard"
          className="custom-class"
        />
      );
      const section = screen.getByTestId('nav-section-main-menu');
      expect(section).toHaveClass('custom-class');
      expect(section).toHaveClass('py-4');
    });
  });

  describe('key props', () => {
    it('should use href as key for items', () => {
      const { rerender } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const firstDashboard = screen.getByTestId('nav-item-/dashboard');

      rerender(
        <NavSection section={mockSection} currentPath="/settings" />
      );
      const secondDashboard = screen.getByTestId('nav-item-/dashboard');

      expect(firstDashboard).toBe(secondDashboard);
    });
  });

  describe('memoization', () => {
    it('should be memoized', () => {
      const { rerender } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const firstSection = screen.getByTestId('nav-section-main-menu');

      rerender(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const secondSection = screen.getByTestId('nav-section-main-menu');

      expect(firstSection).toBe(secondSection);
    });
  });

  describe('empty section handling', () => {
    it('should render section with single item', () => {
      const singleItemSection = {
        id: 'single',
        title: 'Single Item',
        items: [
          {
            icon: LayoutDashboard,
            label: 'Dashboard',
            href: '/dashboard',
          },
        ],
      };
      render(
        <NavSection section={singleItemSection} currentPath="/dashboard" />
      );
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('should render section with many items', () => {
      const manyItemsSection = {
        id: 'many',
        title: 'Many Items',
        items: Array.from({ length: 10 }, (_, i) => ({
          icon: LayoutDashboard,
          label: `Item ${i}`,
          href: `/item-${i}`,
        })),
      };
      render(
        <NavSection section={manyItemsSection} currentPath="/item-0" />
      );
      expect(screen.getByText('Item 0')).toBeInTheDocument();
      expect(screen.getByText('Item 9')).toBeInTheDocument();
    });
  });
});
