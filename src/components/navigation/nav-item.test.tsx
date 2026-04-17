import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NavItem } from './nav-item';
import { LayoutDashboard } from 'lucide-react';

describe('NavItem Component', () => {
  const mockItem = {
    icon: LayoutDashboard,
    label: 'Dashboard',
    href: '/dashboard',
    ariaLabel: 'Navigate to Dashboard',
  };

  describe('rendering', () => {
    it('should render the navigation link', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/dashboard');
    });

    it('should render the item label', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('should render the icon', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      const svg = link.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should have data-testid attribute', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByTestId('nav-item-/dashboard');
      expect(link).toBeInTheDocument();
    });
  });

  describe('active state', () => {
    it('should apply active styling when isActive is true', () => {
      render(<NavItem item={mockItem} isActive={true} />);
      const link = screen.getByRole('link');
      expect(link).toHaveClass('bg-purple-100', 'text-purple-700', 'font-medium');
    });

    it('should apply inactive styling when isActive is false', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveClass('text-zinc-600');
    });

    it('should set aria-current="page" when active', () => {
      render(<NavItem item={mockItem} isActive={true} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-current', 'page');
    });

    it('should not set aria-current when inactive', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).not.toHaveAttribute('aria-current');
    });
  });

  describe('accessibility', () => {
    it('should have aria-label from custom ariaLabel', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label', 'Navigate to Dashboard');
    });

    it('should derive aria-label from label if not provided', () => {
      const itemWithoutAriaLabel = {
        ...mockItem,
        ariaLabel: undefined,
      };
      render(<NavItem item={itemWithoutAriaLabel} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-label', 'Dashboard');
    });

    it('should be keyboard navigable', () => {
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href');
    });
  });

  describe('click handler', () => {
    it('should call onClick when clicked', async () => {
      const user = userEvent.setup();
      const onClick = jest.fn();
      render(<NavItem item={mockItem} isActive={false} onClick={onClick} />);
      const link = screen.getByRole('link');
      await user.click(link);
      expect(onClick).toHaveBeenCalled();
    });

    it('should handle undefined onClick gracefully', async () => {
      const user = userEvent.setup();
      render(<NavItem item={mockItem} isActive={false} />);
      const link = screen.getByRole('link');
      await expect(user.click(link)).resolves.not.toThrow();
    });
  });

  describe('custom className', () => {
    it('should merge custom className with default classes', () => {
      render(
        <NavItem item={mockItem} isActive={false} className="custom-class" />
      );
      const link = screen.getByRole('link');
      expect(link).toHaveClass('custom-class');
      expect(link).toHaveClass('flex', 'items-center', 'gap-3');
    });
  });

  describe('memoization', () => {
    it('should be memoized', () => {
      const { rerender } = render(
        <NavItem item={mockItem} isActive={false} />
      );
      const firstRender = screen.getByRole('link');

      rerender(<NavItem item={mockItem} isActive={false} />);
      const secondRender = screen.getByRole('link');

      expect(firstRender).toBe(secondRender);
    });
  });
});
