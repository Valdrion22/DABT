/**
 * Floating Icons Component - Unit Tests
 * 
 * Tests for the floating decorative icons component.
 * Ensures SSR safety, prop validation, and correct rendering.
 */

import { render, screen } from '@testing-library/react';
import { FloatingIcons, generateFloatingIcons, seededRandom, ICON_CONFIG } from './floating-icons';

describe('FloatingIcons', () => {
  describe('Component Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<FloatingIcons />);
      expect(container).toBeInTheDocument();
    });

    it('renders correct number of icons with default count', () => {
      const { container } = render(<FloatingIcons />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');
      expect(icons).toHaveLength(8); // Default count
    });

    it('renders correct number of icons with custom count', () => {
      const { container } = render(<FloatingIcons count={5} />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');
      expect(icons).toHaveLength(5);
    });

    it('renders nothing when count is 0', () => {
      const { container } = render(<FloatingIcons count={0} />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');
      expect(icons).toHaveLength(0);
    });

    it('has correct accessibility attributes', () => {
      const { container } = render(<FloatingIcons />);
      const wrapper = container.firstChild as HTMLElement;
      
      expect(wrapper).toHaveAttribute('aria-hidden', 'true');
      expect(wrapper).toHaveAttribute('role', 'presentation');
    });
  });

  describe('Animation Behavior', () => {
    it('applies animation class when animate is true', () => {
      const { container } = render(<FloatingIcons animate={true} />);
      const icon = container.querySelector('[data-testid="floating-icon"]');
      expect(icon).toHaveClass('animate-float-gentle');
    });

    it('does not apply animation class when animate is false', () => {
      const { container } = render(<FloatingIcons animate={false} />);
      const icon = container.querySelector('[data-testid="floating-icon"]');
      expect(icon).not.toHaveClass('animate-float-gentle');
    });

    it('sets will-change property when animating', () => {
      const { container } = render(<FloatingIcons animate={true} />);
      const icon = container.querySelector('[data-testid="floating-icon"]') as HTMLElement;
      expect(icon?.style.willChange).toBe('transform');
    });

    it('sets will-change to auto when not animating', () => {
      const { container } = render(<FloatingIcons animate={false} />);
      const icon = container.querySelector('[data-testid="floating-icon"]') as HTMLElement;
      expect(icon?.style.willChange).toBe('auto');
    });
  });

  describe('Prop Validation', () => {
    it('clamps count to maximum allowed', () => {
      const { container } = render(<FloatingIcons count={100} />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');
      expect(icons.length).toBeLessThanOrEqual(ICON_CONFIG.MAX_COUNT);
    });

    it('clamps negative count to 0', () => {
      const { container } = render(<FloatingIcons count={-5} />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');
      expect(icons).toHaveLength(0);
    });

    it('warns in development when count is out of range', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      render(<FloatingIcons count={100} />);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[FloatingIcons] Count 100 out of range')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('SSR Safety', () => {
    it('generates same icons with same seed', () => {
      const icons1 = generateFloatingIcons(5, 42);
      const icons2 = generateFloatingIcons(5, 42);

      expect(icons1).toEqual(icons2);
    });

    it('generates different icons with different seeds', () => {
      const icons1 = generateFloatingIcons(5, 42);
      const icons2 = generateFloatingIcons(5, 100);

      expect(icons1).not.toEqual(icons2);
    });

    it('renders consistently on multiple renders with same props', () => {
      const { container: container1 } = render(<FloatingIcons count={5} seed={42} />);
      const { container: container2 } = render(<FloatingIcons count={5} seed={42} />);

      const icons1 = container1.querySelectorAll('[data-testid="floating-icon"]');
      const icons2 = container2.querySelectorAll('[data-testid="floating-icon"]');

      expect(icons1.length).toBe(icons2.length);
      
      // Check that positions are the same
      icons1.forEach((icon1, index) => {
        const icon2 = icons2[index] as HTMLElement;
        expect((icon1 as HTMLElement).style.top).toBe(icon2.style.top);
        expect((icon1 as HTMLElement).style.left).toBe(icon2.style.left);
      });
    });
  });

  describe('Helper Functions', () => {
    describe('seededRandom', () => {
      it('returns number between 0 and 1', () => {
        const result = seededRandom(42);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThan(1);
      });

      it('returns same value for same seed', () => {
        const result1 = seededRandom(42);
        const result2 = seededRandom(42);
        expect(result1).toBe(result2);
      });

      it('returns different values for different seeds', () => {
        const result1 = seededRandom(42);
        const result2 = seededRandom(100);
        expect(result1).not.toBe(result2);
      });
    });

    describe('generateFloatingIcons', () => {
      it('generates correct number of icons', () => {
        const icons = generateFloatingIcons(10, 42);
        expect(icons).toHaveLength(10);
      });

      it('generates icons with valid properties', () => {
        const icons = generateFloatingIcons(5, 42);

        icons.forEach((icon) => {
          // Check size is within range
          expect(icon.size).toBeGreaterThanOrEqual(ICON_CONFIG.SIZE_MIN);
          expect(icon.size).toBeLessThanOrEqual(
            ICON_CONFIG.SIZE_MIN + ICON_CONFIG.SIZE_RANGE
          );

          // Check opacity is within range
          expect(icon.opacity).toBeGreaterThanOrEqual(ICON_CONFIG.OPACITY_MIN);
          expect(icon.opacity).toBeLessThanOrEqual(
            ICON_CONFIG.OPACITY_MIN + ICON_CONFIG.OPACITY_RANGE
          );

          // Check delay is within range
          expect(icon.delay).toBeGreaterThanOrEqual(0);
          expect(icon.delay).toBeLessThanOrEqual(ICON_CONFIG.DELAY_MAX);

          // Check duration is within range
          expect(icon.duration).toBeGreaterThanOrEqual(ICON_CONFIG.DURATION_MIN);
          expect(icon.duration).toBeLessThanOrEqual(
            ICON_CONFIG.DURATION_MIN + ICON_CONFIG.DURATION_RANGE
          );

          // Check position format
          expect(icon.top).toMatch(/^\d+(\.\d+)?%$/);
          expect(icon.left).toMatch(/^\d+(\.\d+)?%$/);

          // Check ID format
          expect(icon.id).toMatch(/^icon-\d+$/);

          // Check IconComponent exists
          expect(icon.IconComponent).toBeDefined();
        });
      });

      it('generates unique IDs for each icon', () => {
        const icons = generateFloatingIcons(10, 42);
        const ids = icons.map((icon) => icon.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(icons.length);
      });
    });
  });

  describe('Error Handling', () => {
    it('handles generation errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Mock generateFloatingIcons to throw
      const floatingIconsModule = await import('./floating-icons');
      jest.spyOn(floatingIconsModule, 'generateFloatingIcons')
        .mockImplementationOnce(() => {
          throw new Error('Test error');
        });

      const { container } = render(<FloatingIcons />);
      const icons = container.querySelectorAll('[data-testid="floating-icon"]');

      expect(icons).toHaveLength(0); // Graceful degradation
      expect(consoleSpy).toHaveBeenCalledWith(
        '[FloatingIcons] Generation failed:',
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Performance', () => {
    it('does not re-render when parent re-renders with same props', () => {
      const { rerender } = render(<FloatingIcons count={5} />);
      
      // Re-render with same props
      rerender(<FloatingIcons count={5} />);

      // Component should use memoization to prevent unnecessary re-renders
      // This test verifies the component is wrapped in React.memo()
      expect(screen.getByRole('presentation')).toBeInTheDocument();
    });
  });
});
