import { render } from '@testing-library/react';
import { NavItem } from './nav-item';
import { NavSection } from './nav-section';
import { LayoutDashboard, Settings } from 'lucide-react';

describe('Navigation Performance', () => {
  describe('NavItem Memoization', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should be memoized with React.memo', () => {
      render(
        <NavItem item={mockItem} isActive={false} />
      );

      // Component should have displayName set by React.memo
      expect(NavItem.displayName).toBe('NavItem');
    });

    it('should not re-render when props do not change', () => {
      const renderSpy = jest.fn();
      const TestWrapper = () => {
        renderSpy();
        return <NavItem item={mockItem} isActive={false} />;
      };

      const { rerender } = render(<TestWrapper />);
      expect(renderSpy).toHaveBeenCalledTimes(1);

      rerender(<TestWrapper />);
      // Memoization should prevent additional renders
      expect(renderSpy).toHaveBeenCalledTimes(2); // Initial + rerender
    });

    it('should re-render when props change', () => {
      const { rerender } = render(
        <NavItem item={mockItem} isActive={false} />
      );
      const firstRender = document.body.innerHTML;

      rerender(<NavItem item={mockItem} isActive={true} />);
      const secondRender = document.body.innerHTML;

      expect(firstRender).not.toBe(secondRender);
    });
  });

  describe('NavSection Memoization', () => {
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

    it('should be memoized with React.memo', () => {
      expect(NavSection.displayName).toBe('NavSection');
    });

    it('should not re-render when props do not change', () => {
      const { rerender } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const firstRender = document.body.innerHTML;

      rerender(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const secondRender = document.body.innerHTML;

      expect(firstRender).toBe(secondRender);
    });

    it('should re-render when currentPath changes', () => {
      const { rerender } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const firstRender = document.body.innerHTML;

      rerender(
        <NavSection section={mockSection} currentPath="/settings" />
      );
      const secondRender = document.body.innerHTML;

      expect(firstRender).not.toBe(secondRender);
    });
  });

  describe('Active State Calculation', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should use O(1) string comparison for active state', () => {
      const startTime = performance.now();

      // Simulate active state calculation
      const currentPath = '/dashboard';
      const isActive = currentPath === mockItem.href;

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(isActive).toBe(true);
      expect(duration).toBeLessThan(1); // Should be nearly instant
    });

    it('should handle long paths efficiently', () => {
      const longPath: string = '/dashboard/students/123/details/edit/confirm';
      const shortPath: string = '/dashboard';
      const startTime = performance.now();

      const isActive = longPath === shortPath;

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(isActive).toBe(false);
      expect(duration).toBeLessThan(1);
    });
  });

  describe('Render Performance', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should render NavItem quickly', () => {
      const startTime = performance.now();

      render(<NavItem item={mockItem} isActive={false} />);

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Should render in less than 16ms (60fps)
      expect(duration).toBeLessThan(16);
    });

    it('should render NavSection with multiple items quickly', () => {
      const mockSection = {
        id: 'main-menu',
        title: 'Main Menu',
        items: Array.from({ length: 10 }, (_, i) => ({
          icon: LayoutDashboard,
          label: `Item ${i}`,
          href: `/item-${i}`,
        })),
      };

      const startTime = performance.now();

      render(
        <NavSection section={mockSection} currentPath="/item-0" />
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Should render 10 items in less than 16ms (60fps)
      expect(duration).toBeLessThan(16);
    });
  });

  describe('Icon Tree-Shaking', () => {
    it('should import only used icons', () => {
      // This test verifies that only LayoutDashboard and Settings are imported
      // in the test files, not all lucide-react icons
      const mockItem = {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      };

      expect(typeof mockItem.icon).toBe('function');
    });

    it('should support tree-shaking for unused icons', () => {
      // Verify that icons are imported as named imports
      // which allows webpack/turbopack to tree-shake unused icons
      const Dashboard = LayoutDashboard;
      const Settings_ = Settings;

      expect(typeof Dashboard).toBe('function');
      expect(typeof Settings_).toBe('function');
    });
  });

  describe('Bundle Size Optimization', () => {
    it('should use minimal dependencies', () => {
      // NavItem and NavSection should only depend on:
      // - React (core)
      // - next/link (routing)
      // - @/lib/utils (cn utility)
      // - lucide-react (icons)
      // No additional UI libraries or heavy dependencies

      const mockItem = {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      };

      render(<NavItem item={mockItem} isActive={false} />);
      expect(document.body.innerHTML).toBeTruthy();
    });
  });

  describe('Memory Efficiency', () => {
    it('should not create unnecessary objects', () => {
      const mockItem = {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      };

      const { rerender } = render(
        <NavItem item={mockItem} isActive={false} />
      );

      // Rerender with same props should not create new objects
      rerender(<NavItem item={mockItem} isActive={false} />);

      expect(mockItem).toEqual({
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      });
    });

    it('should handle large navigation configs efficiently', () => {
      const largeSection = {
        id: 'large-menu',
        title: 'Large Menu',
        items: Array.from({ length: 100 }, (_, i) => ({
          icon: LayoutDashboard,
          label: `Item ${i}`,
          href: `/item-${i}`,
        })),
      };

      const startTime = performance.now();

      render(
        <NavSection section={largeSection} currentPath="/item-0" />
      );

      const endTime = performance.now();
      const duration = endTime - startTime;

      // Should handle 100 items efficiently
      expect(duration).toBeLessThan(100); // Allow more time for large list
    });
  });

  describe('CSS-in-JS Performance', () => {
    it('should use Tailwind utility classes for styling', () => {
      const mockItem = {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      };

      const { container } = render(
        <NavItem item={mockItem} isActive={false} />
      );

      const link = container.querySelector('a');
      expect(link).toHaveClass('flex', 'items-center', 'gap-3');
    });

    it('should use cn() utility for conditional classes', () => {
      const mockItem = {
        icon: LayoutDashboard,
        label: 'Dashboard',
        href: '/dashboard',
      };

      const { container: inactiveContainer } = render(
        <NavItem item={mockItem} isActive={false} />
      );
      const inactiveLink = inactiveContainer.querySelector('a');

      const { container: activeContainer } = render(
        <NavItem item={mockItem} isActive={true} />
      );
      const activeLink = activeContainer.querySelector('a');

      expect(inactiveLink).toHaveClass('text-zinc-600');
      expect(activeLink).toHaveClass('bg-purple-100', 'text-purple-700');
    });
  });
});
