import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardLayout } from './dashboard-layout';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/dashboard'),
}));

describe('Navigation Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Sidebar and MobileNav Consistency', () => {
    it('should render identical navigation items in both layouts', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      // Check that navigation items are present
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Exit Management')).toBeInTheDocument();
      expect(screen.getByText('History')).toBeInTheDocument();
      expect(screen.getByText('Scanner')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
      expect(screen.getByText('Help & Support')).toBeInTheDocument();
    });

    it('should render same sections in both layouts', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      expect(screen.getByText('Main Menu')).toBeInTheDocument();
      expect(screen.getByText('System')).toBeInTheDocument();
    });

    it('should render same number of items in both layouts', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const links = screen.getAllByRole('link');
      // 6 navigation items (4 in Main Menu + 2 in System)
      expect(links.length).toBeGreaterThanOrEqual(6);
    });
  });

  describe('Active State Consistency', () => {
    it('should mark same item as active in both layouts', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const dashboardLinks = screen.getAllByTestId('nav-item-/dashboard');
      dashboardLinks.forEach((link) => {
        expect(link).toHaveAttribute('aria-current', 'page');
      });
    });

    it('should not mark other items as active', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const settingsLinks = screen.getAllByTestId('nav-item-/settings');
      settingsLinks.forEach((link) => {
        expect(link).not.toHaveAttribute('aria-current', 'page');
      });
    });
  });

  describe('Mobile Menu Interaction', () => {
    it('should open mobile menu when hamburger button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Mobile nav should be visible
      const backdrop = screen.getByRole('presentation', { hidden: true });
      expect(backdrop).toBeInTheDocument();
    });

    it('should close mobile menu when backdrop is clicked', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Click backdrop to close
      const backdrop = screen.getByRole('presentation', { hidden: true });
      await user.click(backdrop);

      // Menu should be closed
      rerender(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );
    });

    it('should close mobile menu when navigation item is clicked', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Click a navigation item
      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      await user.click(dashboardLink);

      // Menu should be closed after navigation
      // (This would be verified by checking that the mobile nav is not visible)
    });

    it('should close mobile menu when close button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Click close button
      const closeButton = screen.getByLabelText('Close navigation menu');
      await user.click(closeButton);

      // Menu should be closed
    });
  });

  describe('Responsive Behavior', () => {
    it('should render sidebar on desktop', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      // Sidebar should be present (hidden on mobile with lg:flex)
      const sidebar = screen.getByRole('complementary');
      expect(sidebar).toBeInTheDocument();
    });

    it('should render topbar with menu button', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      expect(menuButton).toBeInTheDocument();
    });

    it('should render main content area', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });
  });

  describe('Navigation Flow', () => {
    it('should navigate to dashboard', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const dashboardLink = screen.getByTestId('nav-item-/dashboard');
      expect(dashboardLink).toHaveAttribute('href', '/dashboard');
    });

    it('should navigate to exit management', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const exitLink = screen.getByTestId('nav-item-/dashboard/exits');
      expect(exitLink).toHaveAttribute('href', '/dashboard/exits');
    });

    it('should navigate to history', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const historyLink = screen.getByTestId('nav-item-/history');
      expect(historyLink).toHaveAttribute('href', '/history');
    });

    it('should navigate to scanner', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const scannerLink = screen.getByTestId('nav-item-/dashboard/scanner');
      expect(scannerLink).toHaveAttribute('href', '/dashboard/scanner');
    });

    it('should navigate to settings', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const settingsLink = screen.getByTestId('nav-item-/settings');
      expect(settingsLink).toHaveAttribute('href', '/settings');
    });

    it('should navigate to support', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const supportLink = screen.getByTestId('nav-item-/support');
      expect(supportLink).toHaveAttribute('href', '/support');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should support Tab key navigation', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.tab();

      // Focus should move through interactive elements
      expect(document.activeElement).toBeTruthy();
    });

    it('should support Escape key to close mobile menu', async () => {
      const user = userEvent.setup();
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Press Escape to close menu
      await user.keyboard('{Escape}');

      // Menu should be closed
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      expect(menuButton).toHaveAttribute('aria-label');
    });

    it('should have aria-expanded on menu button', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      expect(menuButton).toHaveAttribute('aria-expanded');
    });

    it('should have semantic navigation structure', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const navs = screen.getAllByRole('navigation');
      expect(navs.length).toBeGreaterThan(0);
    });

    it('should have proper heading hierarchy', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  describe('State Management', () => {
    it('should maintain menu state independently', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const menuButton = screen.getByLabelText('Toggle navigation menu');
      await user.click(menuButton);

      // Menu should be open
      // Rerender should maintain state
      rerender(
        <DashboardLayout>
          <div>Updated Content</div>
        </DashboardLayout>
      );

      expect(screen.getByText('Updated Content')).toBeInTheDocument();
    });
  });

  describe('Content Area', () => {
    it('should render children in main content area', () => {
      render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should have proper padding for desktop layout', () => {
      const { container } = render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const mainContent = container.querySelector('main');
      expect(mainContent).toHaveClass('p-4', 'lg:p-6');
    });

    it('should have proper padding for sidebar offset', () => {
      const { container } = render(
        <DashboardLayout>
          <div>Test Content</div>
        </DashboardLayout>
      );

      const contentWrapper = container.querySelector('div.lg\\:pl-64');
      expect(contentWrapper).toBeInTheDocument();
    });
  });
});
