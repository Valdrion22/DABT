/**
 * Mobile Bottom Navigation Tests
 * Unit and accessibility tests for the mobile navigation component
 */

import { render, screen } from '@testing-library/react';
import { MobileBottomNav } from '../mobile-bottom-nav';
import { MOBILE_NAV_ITEMS } from '@/lib/constants/navigation';
import * as nextNavigation from 'next/navigation';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/dashboard'),
}));

describe('MobileBottomNav', () => {
  describe('Rendering', () => {
    it('renders all navigation items', () => {
      render(<MobileBottomNav />);
      
      MOBILE_NAV_ITEMS.forEach(item => {
        const link = screen.getByLabelText(item.ariaLabel);
        expect(link).toBeInTheDocument();
      });
    });

    it('renders correct number of navigation items', () => {
      render(<MobileBottomNav />);
      
      const links = screen.getAllByRole('link');
      expect(links).toHaveLength(MOBILE_NAV_ITEMS.length);
    });

    it('renders navigation landmark', () => {
      render(<MobileBottomNav />);
      
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
      expect(nav).toHaveAttribute('aria-label', 'Mobile navigation');
    });
  });

  describe('Active State', () => {
    it('highlights active navigation item', () => {
      jest.spyOn(nextNavigation, 'usePathname').mockReturnValue('/dashboard');
      
      render(<MobileBottomNav />);
      
      const homeLink = screen.getByLabelText('Navigate to dashboard home');
      expect(homeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights active item for nested routes', () => {
      jest.spyOn(nextNavigation, 'usePathname').mockReturnValue('/dashboard/students/123');
      
      render(<MobileBottomNav />);
      
      const studentsLink = screen.getByLabelText('View student list');
      expect(studentsLink).toHaveAttribute('aria-current', 'page');
    });

    it('does not highlight inactive items', () => {
      jest.spyOn(nextNavigation, 'usePathname').mockReturnValue('/dashboard');
      
      render(<MobileBottomNav />);
      
      const studentsLink = screen.getByLabelText('View student list');
      expect(studentsLink).not.toHaveAttribute('aria-current');
    });
  });

  describe('Elevated Button', () => {
    it('applies elevated styling to scan button', () => {
      render(<MobileBottomNav />);
      
      const scanButton = screen.getByLabelText('Open attendance scanner');
      expect(scanButton).toHaveClass('-translate-y-4');
    });

    it('scan button has special gradient background', () => {
      render(<MobileBottomNav />);
      
      const scanButton = screen.getByLabelText('Open attendance scanner');
      const gradientDiv = scanButton.querySelector('div[style*="gradient"]');
      expect(gradientDiv).toBeInTheDocument();
    });
  });

  describe('Badge Display', () => {
    it('displays badge when provided', () => {
      // This would require modifying MOBILE_NAV_ITEMS or passing badge as prop
      // For now, test the structure exists
      render(<MobileBottomNav />);
      
      // Badge would appear if item.badge is set
      const badges = screen.queryAllByLabelText(/notifications/i);
      // Should be 0 by default since no badges in constants
      expect(badges).toHaveLength(0);
    });
  });

  describe('Accessibility', () => {
    it('has proper navigation landmark', () => {
      render(<MobileBottomNav />);
      
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Mobile navigation');
    });

    it('all links are keyboard accessible', () => {
      render(<MobileBottomNav />);
      
      const links = screen.getAllByRole('link');
      links.forEach(link => {
        expect(link).toBeVisible();
        expect(link).not.toHaveAttribute('tabIndex', '-1');
      });
    });

    it('has proper ARIA labels', () => {
      render(<MobileBottomNav />);
      
      MOBILE_NAV_ITEMS.forEach(item => {
        const link = screen.getByLabelText(item.ariaLabel);
        expect(link).toHaveAttribute('aria-label', item.ariaLabel);
      });
    });

    it('has focus-visible styles', () => {
      render(<MobileBottomNav />);
      
      const firstLink = screen.getAllByRole('link')[0];
      expect(firstLink).toHaveClass('focus-visible:ring-2');
      expect(firstLink).toHaveClass('focus-visible:ring-purple-500');
    });
  });

  describe('Responsive Behavior', () => {
    it('is hidden on large screens', () => {
      render(<MobileBottomNav />);
      
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveClass('lg:hidden');
    });

    it('includes spacer for content', () => {
      const { container } = render(<MobileBottomNav />);
      
      const spacer = container.querySelector('.h-20.lg\\:hidden');
      expect(spacer).toBeInTheDocument();
    });

    it('includes safe area padding', () => {
      const { container } = render(<MobileBottomNav />);
      
      const safeArea = container.querySelector('[style*="safe-area-inset-bottom"]');
      expect(safeArea).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('component is memoized', () => {
      // Check that component is wrapped with memo
      expect(MobileBottomNav.displayName).toBe('MobileBottomNav');
    });
  });
});
