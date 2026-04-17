import {
  navigationConfig,
  validateNavigationConfig,
  getAllNavigationItems,
  findNavigationItem,
  findNavigationSection,
  isValidNavigationRoute,
  isNavigationItem,
  type NavigationConfig,
  type NavigationItem,
  type NavigationSection,
} from './navigation.config';

describe('Navigation Configuration', () => {
  describe('navigationConfig structure', () => {
    it('should have at least one section', () => {
      expect(navigationConfig.sections.length).toBeGreaterThan(0);
    });

    it('should have unique section IDs', () => {
      const ids = navigationConfig.sections.map((s) => s.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have non-empty section titles', () => {
      navigationConfig.sections.forEach((section) => {
        expect(section.title).toBeTruthy();
        expect(section.title.trim().length).toBeGreaterThan(0);
      });
    });

    it('should have at least one item per section', () => {
      navigationConfig.sections.forEach((section) => {
        expect(section.items.length).toBeGreaterThan(0);
      });
    });
  });

  describe('navigation items', () => {
    it('should have non-empty labels', () => {
      navigationConfig.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(item.label).toBeTruthy();
          expect(item.label.trim().length).toBeGreaterThan(0);
        });
      });
    });

    it('should have valid href paths starting with /', () => {
      navigationConfig.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(item.href).toBeTruthy();
          expect(item.href.startsWith('/')).toBe(true);
        });
      });
    });

    it('should have valid icon components', () => {
      navigationConfig.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(typeof item.icon).toBe('function');
        });
      });
    });

    it('should have valid ariaLabel if provided', () => {
      navigationConfig.sections.forEach((section) => {
        section.items.forEach((item) => {
          if (item.ariaLabel !== undefined) {
            expect(item.ariaLabel).toBeTruthy();
            expect(item.ariaLabel.trim().length).toBeGreaterThan(0);
          }
        });
      });
    });
  });

  describe('validateNavigationConfig function', () => {
    it('should pass validation for valid config', () => {
      expect(() => validateNavigationConfig(navigationConfig)).not.toThrow();
    });

    it('should throw error for empty sections array', () => {
      const invalidConfig: NavigationConfig = { sections: [] };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'must have at least one section'
      );
    });

    it('should throw error for section with empty items', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'must have at least one item'
      );
    });

    it('should throw error for section with empty title', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: '',
            items: [
              {
                icon: () => null,
                label: 'Test',
                href: '/test',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'empty title'
      );
    });

    it('should throw error for section with whitespace-only title', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: '   ',
            items: [
              {
                icon: () => null,
                label: 'Test',
                href: '/test',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'empty title'
      );
    });

    it('should throw error for item with empty label', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [
              {
                icon: () => null,
                label: '',
                href: '/test',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'empty label'
      );
    });

    it('should throw error for item with invalid href', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [
              {
                icon: () => null,
                label: 'Test',
                href: 'invalid',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'invalid href'
      );
    });

    it('should throw error for item with invalid icon', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [
              {
                icon: 'not-a-function' as any,
                label: 'Test',
                href: '/test',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'invalid icon'
      );
    });

    it('should throw error for item with empty ariaLabel', () => {
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [
              {
                icon: () => null,
                label: 'Test',
                href: '/test',
                ariaLabel: '',
              },
            ],
          },
        ],
      };
      expect(() => validateNavigationConfig(invalidConfig)).toThrow(
        'empty ariaLabel'
      );
    });

    it('should warn about duplicate section IDs', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const invalidConfig: NavigationConfig = {
        sections: [
          {
            id: 'duplicate',
            title: 'Test 1',
            items: [
              {
                icon: () => null,
                label: 'Item 1',
                href: '/test1',
              },
            ],
          },
          {
            id: 'duplicate',
            title: 'Test 2',
            items: [
              {
                icon: () => null,
                label: 'Item 2',
                href: '/test2',
              },
            ],
          },
        ],
      };
      validateNavigationConfig(invalidConfig);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Duplicate section ID')
      );
      warnSpy.mockRestore();
    });
  });

  describe('type safety', () => {
    it('should enforce NavigationItem interface', () => {
      const item: NavigationItem = {
        icon: () => null,
        label: 'Test',
        href: '/test',
        ariaLabel: 'Test Label',
      };
      expect(item).toBeDefined();
    });

    it('should enforce NavigationSection interface', () => {
      const section: NavigationSection = {
        id: 'test',
        title: 'Test',
        items: [
          {
            icon: () => null,
            label: 'Item',
            href: '/item',
          },
        ],
      };
      expect(section).toBeDefined();
    });

    it('should enforce NavigationConfig interface', () => {
      const config: NavigationConfig = {
        sections: [
          {
            id: 'test',
            title: 'Test',
            items: [
              {
                icon: () => null,
                label: 'Item',
                href: '/item',
              },
            ],
          },
        ],
      };
      expect(config).toBeDefined();
    });
  });

  describe('helper functions', () => {
    describe('getAllNavigationItems', () => {
      it('should return all items from all sections', () => {
        const items = getAllNavigationItems();
        expect(items.length).toBe(6); // 4 main + 2 system
      });

      it('should return items in section order', () => {
        const items = getAllNavigationItems();
        expect(items[0].label).toBe('Dashboard');
        expect(items[4].label).toBe('Settings');
      });

      it('should cache results for performance', () => {
        const items1 = getAllNavigationItems();
        const items2 = getAllNavigationItems();
        expect(items1).toBe(items2); // Same reference (memoized)
      });
    });

    describe('findNavigationItem', () => {
      it('should find item by href', () => {
        const item = findNavigationItem('/dashboard');
        expect(item).toBeDefined();
        expect(item?.label).toBe('Dashboard');
      });

      it('should return undefined for non-existent href', () => {
        const item = findNavigationItem('/non-existent');
        expect(item).toBeUndefined();
      });

      it('should find items from all sections', () => {
        const mainItem = findNavigationItem('/dashboard');
        const systemItem = findNavigationItem('/settings');
        expect(mainItem).toBeDefined();
        expect(systemItem).toBeDefined();
      });
    });

    describe('findNavigationSection', () => {
      it('should find section containing item', () => {
        const section = findNavigationSection('/dashboard');
        expect(section).toBeDefined();
        expect(section?.id).toBe('main-menu');
      });

      it('should return undefined for non-existent href', () => {
        const section = findNavigationSection('/non-existent');
        expect(section).toBeUndefined();
      });

      it('should find correct section for system items', () => {
        const section = findNavigationSection('/settings');
        expect(section?.id).toBe('system');
      });
    });

    describe('isValidNavigationRoute', () => {
      it('should return true for valid routes', () => {
        expect(isValidNavigationRoute('/dashboard')).toBe(true);
        expect(isValidNavigationRoute('/settings')).toBe(true);
        expect(isValidNavigationRoute('/dashboard/scanner')).toBe(true);
      });

      it('should return false for invalid routes', () => {
        expect(isValidNavigationRoute('/invalid')).toBe(false);
        expect(isValidNavigationRoute('dashboard')).toBe(false); // No leading /
        expect(isValidNavigationRoute('')).toBe(false);
      });
    });

    describe('isNavigationItem type guard', () => {
      it('should accept valid navigation items', () => {
        const validItem = {
          icon: () => null,
          label: 'Test',
          href: '/test',
          ariaLabel: 'Test Label',
        };
        expect(isNavigationItem(validItem)).toBe(true);
      });

      it('should reject items with empty label', () => {
        const invalidItem = {
          icon: () => null,
          label: '',
          href: '/test',
        };
        expect(isNavigationItem(invalidItem)).toBe(false);
      });

      it('should reject items with invalid href', () => {
        const invalidItem = {
          icon: () => null,
          label: 'Test',
          href: 'invalid',
        };
        expect(isNavigationItem(invalidItem)).toBe(false);
      });

      it('should reject items with non-function icon', () => {
        const invalidItem = {
          icon: 'not-a-function',
          label: 'Test',
          href: '/test',
        };
        expect(isNavigationItem(invalidItem)).toBe(false);
      });

      it('should reject items with empty ariaLabel', () => {
        const invalidItem = {
          icon: () => null,
          label: 'Test',
          href: '/test',
          ariaLabel: '',
        };
        expect(isNavigationItem(invalidItem)).toBe(false);
      });

      it('should reject items with whitespace-only ariaLabel', () => {
        const invalidItem = {
          icon: () => null,
          label: 'Test',
          href: '/test',
          ariaLabel: '   ',
        };
        expect(isNavigationItem(invalidItem)).toBe(false);
      });

      it('should accept items without ariaLabel', () => {
        const validItem = {
          icon: () => null,
          label: 'Test',
          href: '/test',
        };
        expect(isNavigationItem(validItem)).toBe(true);
      });

      it('should reject null values', () => {
        expect(isNavigationItem(null)).toBe(false);
      });

      it('should reject non-object values', () => {
        expect(isNavigationItem('string')).toBe(false);
        expect(isNavigationItem(123)).toBe(false);
        expect(isNavigationItem(undefined)).toBe(false);
      });
    });
  });
});