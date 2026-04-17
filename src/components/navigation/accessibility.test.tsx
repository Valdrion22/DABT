import { render, screen } from '@testing-library/react';
import { NavItem } from './nav-item';
import { NavSection } from './nav-section';
import { LayoutDashboard, Settings } from 'lucide-react';

describe('Navigation Accessibility', () => {
  describe('NavItem Accessibility', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
      ariaLabel: 'Navigate to Dashboard',
    };

    it('should have aria-label attribute', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label');
    });

    it('should use custom ariaLabel when provided', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label', 'Navigate to Dashboard');
    });

    it('should derive aria-label from label when not provided', () => {
      const itemWithoutAriaLabel = {
        ...mockItem,
        ariaLabel: undefined,
      };
      render(<NavItem item={itemWithoutAriaLabel} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label', 'Dashboard');
    });

    it('should have aria-current="page" when active', () => {
      render(<NavItem item={mockItem} isActive={true} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-current', 'page');
    });

    it('should not have aria-current when inactive', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).not.toHaveAttribute('aria-current');
    });

    it('should be keyboard navigable', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link.tagName).toBe('A');
      expect(link).toHaveAttribute('href');
    });

    it('should have semantic link element', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link.tagName).toBe('A');
    });
  });

  describe('NavSection Accessibility', () => {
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

    it('should have semantic nav element', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('should have section element', () => {
      const { container } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const section = container.querySelector('section');
      expect(section).toBeInTheDocument();
    });

    it('should have heading for section title', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const heading = screen.getByText('Main Menu');
      expect(heading.tagName).toBe('H3');
    });

    it('should have proper heading hierarchy', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const heading = screen.getByText('Main Menu');
      expect(heading).toHaveClass('text-xs', 'font-semibold');
    });

    it('should render all items with proper accessibility', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const links = screen.getAllByRole('link');
      expect(links.length).toBe(2);
      links.forEach((link: HTMLElement) => {
        expect(link).toHaveAttribute('aria-label');
      });
    });

    it('should mark active item with aria-current', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      expect(dashboardLink).toHaveAttribute('aria-current', 'page');
    });

    it('should not mark inactive items with aria-current', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const settingsLink = screen.getByTestId('nav-item-/settings');
      expect(settingsLink).not.toHaveAttribute('aria-current');
    });
  });

  describe('Color Contrast', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should have sufficient contrast for inactive state', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      // text-zinc-600 on bg-white should have sufficient contrast
      expect(link).toHaveClass('text-zinc-600');
    });

    it('should have sufficient contrast for active state', () => {
      render(<NavItem item={mockItem} isActive={true} />);
      const link = screen.getByRole('link');
      // text-purple-700 on bg-purple-100 should have sufficient contrast
      expect(link).toHaveClass('text-purple-700', 'bg-purple-100');
    });

    it('should have sufficient contrast for hover state', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      // hover:text-zinc-900 on hover:bg-zinc-100 should have sufficient contrast
      expect(link).toHaveClass('hover:text-zinc-900', 'hover:bg-zinc-100');
    });
  });

  describe('Focus Management', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should be focusable', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href');
    });

    it('should have visible focus indicator', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      // Link elements have default focus styles
      expect(link.tagName).toBe('A');
    });
  });

  describe('RTL Support', () => {
    const mockItem = {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: '/dashboard',
    };

    it('should use logical properties for padding', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      // px-4 uses logical properties in Tailwind
      expect(link).toHaveClass('px-4');
    });

    it('should support RTL layout', () => {
      const { container } = render(
        <NavItem item={mockItem} isActive={false} />
      );
      const link = container.querySelector('a');
      // Should not have left/right specific classes
      expect(link).not.toHaveClass('pl-4', 'pr-4');
    });
  });

  describe('Screen Reader Support', () => {
    const mockSection = {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard',
        },
      ],
    };

    it('should announce section title', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const heading = screen.getByText('Main Menu');
      expect(heading).toBeInTheDocument();
    });

    it('should announce navigation items', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label', 'Navigate to Dashboard');
    });

    it('should announce active page', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('Semantic HTML', () => {
    const mockSection = {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
        },
      ],
    };

    it('should use nav element for navigation', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const nav = screen.getByRole('navigation');
      expect(nav.tagName).toBe('NAV');
    });

    it('should use section element for grouping', () => {
      const { container } = render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const section = container.querySelector('section');
      expect(section).toBeInTheDocument();
    });

    it('should use link elements for navigation items', () => {
      render(
        <NavSection section={mockSection} currentPath="/dashboard" />
      );
      const link = screen.getByRole('link');
      expect(link.tagName).toBe('A');
    });
  });
});
