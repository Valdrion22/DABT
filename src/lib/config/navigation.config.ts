import { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  LogOut,
  History,
  ScanLine,
  Settings,
  HelpCircle,
  Users,
} from 'lucide-react';

/**
 * Represents a single navigation item with icon, label, and route
 * @property icon - LucideIcon component for the navigation item
 * @property label - Display text for the navigation item (non-empty, trimmed)
 * @property href - Route path (must start with '/')
 * @property ariaLabel - Optional custom ARIA label for accessibility (non-empty if provided)
 */
export interface NavigationItem {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly href: string;
  readonly ariaLabel?: string;
}

/**
 * Represents a group of navigation items under a section title
 * @property id - Unique identifier for the section (must be unique across all sections)
 * @property title - Section heading displayed in the UI (non-empty, trimmed)
 * @property items - Array of navigation items in this section (must be non-empty)
 */
export interface NavigationSection {
  readonly id: string;
  readonly title: string;
  readonly items: readonly NavigationItem[];
}

/**
 * Root configuration object containing all navigation sections
 * @property sections - Array of navigation sections (must be non-empty)
 */
export interface NavigationConfig {
  readonly sections: readonly NavigationSection[];
}

/**
 * Centralized navigation configuration - single source of truth for all navigation items
 * This configuration is consumed by both Sidebar and MobileNav components
 * 
 * HOW TO MODIFY:
 * - To add a new navigation item: Add it to the appropriate section's items array
 * - To modify an existing item: Update it in place
 * - To add a new section: Add a new object to the sections array
 * - All changes automatically propagate to both desktop and mobile layouts
 * 
 * VALIDATION:
 * - Call validateNavigationConfig(navigationConfig) manually in development to check for errors
 * - Validation is not run automatically to avoid Next.js serialization issues
 * - See validateNavigationConfig() for validation rules
 * 
 * @example
 * // Adding a new item to Main Menu:
 * {
 *   icon: NewIcon,
 *   label: 'New Feature',
 *   href: '/new-feature',
 *   ariaLabel: 'Navigate to New Feature',
 * }
 */
export const navigationConfig = {
  sections: [
    {
      id: 'main-menu',
      title: 'Main Menu',
      items: [
        {
          icon: LayoutDashboard,
          label: 'Dashboard',
          href: '/dashboard',
          ariaLabel: 'Navigate to Dashboard',
        },
        {
          icon: Users,
          label: 'My Students',
          href: '/dashboard/students',
          ariaLabel: 'Navigate to My Students',
        },
        {
          icon: LogOut,
          label: 'Exit Management',
          href: '/dashboard/exits',
          ariaLabel: 'Navigate to Exit Management',
        },
        {
          icon: History,
          label: 'History',
          href: '/history',
          ariaLabel: 'Navigate to History',
        },
        {
          icon: ScanLine,
          label: 'Scanner',
          href: '/dashboard/scanner',
          ariaLabel: 'Navigate to Scanner',
        },
      ],
    },
    {
      id: 'system',
      title: 'System',
      items: [
        {
          icon: Settings,
          label: 'Settings',
          href: '/settings',
          ariaLabel: 'Navigate to Settings',
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          href: '/support',
          ariaLabel: 'Navigate to Help and Support',
        },
      ],
    },
  ],
} as const satisfies NavigationConfig;

/**
 * Validation error class for navigation configuration issues
 * Provides structured error information for better debugging
 */
export class NavigationConfigError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'NavigationConfigError';
    // Maintains proper stack trace for where error was thrown (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, NavigationConfigError);
    }
  }
}

/**
 * Runtime validation function to detect configuration errors
 * Performs comprehensive validation of the navigation configuration structure
 * 
 * VALIDATION RULES:
 * - At least one section must exist
 * - Section IDs must be unique (warns on duplicates)
 * - Section titles must be non-empty after trimming
 * - Each section must have at least one item
 * - Item labels must be non-empty after trimming
 * - Item hrefs must start with '/' (absolute paths)
 * - Item hrefs should be unique (warns on duplicates)
 * - Item icons must be functions (LucideIcon components)
 * - Item ariaLabels must be non-empty if provided
 * 
 * @param config - Navigation configuration to validate
 * @throws {NavigationConfigError} If validation fails with critical errors
 * @example
 * try {
 *   validateNavigationConfig(myConfig);
 * } catch (error) {
 *   if (error instanceof NavigationConfigError) {
 *     console.error(`Config error [${error.code}]:`, error.message);
 *   }
 * }
 */
export function validateNavigationConfig(config: NavigationConfig): void {
  // Validate config exists and has sections
  if (!config || typeof config !== 'object') {
    throw new NavigationConfigError(
      'Navigation config must be a valid object',
      'INVALID_CONFIG_TYPE'
    );
  }

  if (!config.sections || !Array.isArray(config.sections)) {
    throw new NavigationConfigError(
      'Navigation config must have a sections array',
      'MISSING_SECTIONS'
    );
  }

  if (config.sections.length === 0) {
    throw new NavigationConfigError(
      'Navigation config must have at least one section',
      'EMPTY_SECTIONS'
    );
  }

  const sectionIds = new Set<string>();
  const seenHrefs = new Set<string>();

  for (let sectionIndex = 0; sectionIndex < config.sections.length; sectionIndex++) {
    const section = config.sections[sectionIndex];

    // Validate section structure
    if (!section || typeof section !== 'object') {
      throw new NavigationConfigError(
        `Section at index ${sectionIndex} is not a valid object`,
        'INVALID_SECTION_TYPE',
        { sectionIndex }
      );
    }

    // Validate section ID
    if (!section.id || typeof section.id !== 'string') {
      throw new NavigationConfigError(
        `Section at index ${sectionIndex} has invalid or missing id`,
        'INVALID_SECTION_ID',
        { sectionIndex, section }
      );
    }

    // Check for duplicate section IDs BEFORE adding to set
    if (sectionIds.has(section.id)) {
      console.warn(
        `[Navigation Config] Duplicate section ID detected: "${section.id}". This may cause React key warnings.`
      );
    }
    sectionIds.add(section.id);

    // Validate section title
    if (!section.title || typeof section.title !== 'string') {
      throw new NavigationConfigError(
        `Navigation section "${section.id}" has invalid or missing title`,
        'INVALID_SECTION_TITLE',
        { sectionId: section.id }
      );
    }

    if (section.title.trim().length === 0) {
      throw new NavigationConfigError(
        `Navigation section "${section.id}" has empty title. Section titles must be non-empty.`,
        'EMPTY_SECTION_TITLE',
        { sectionId: section.id }
      );
    }

    // Validate items array
    if (!section.items || !Array.isArray(section.items)) {
      throw new NavigationConfigError(
        `Navigation section "${section.id}" must have an items array`,
        'MISSING_ITEMS',
        { sectionId: section.id }
      );
    }

    if (section.items.length === 0) {
      throw new NavigationConfigError(
        `Navigation section "${section.id}" must have at least one item`,
        'EMPTY_ITEMS',
        { sectionId: section.id }
      );
    }

    // Validate each item
    for (let itemIndex = 0; itemIndex < section.items.length; itemIndex++) {
      const item = section.items[itemIndex];

      // Validate item structure
      if (!item || typeof item !== 'object') {
        throw new NavigationConfigError(
          `Item at index ${itemIndex} in section "${section.id}" is not a valid object`,
          'INVALID_ITEM_TYPE',
          { sectionId: section.id, itemIndex }
        );
      }

      // Validate label
      if (!item.label || typeof item.label !== 'string') {
        throw new NavigationConfigError(
          `Navigation item at index ${itemIndex} in section "${section.id}" has invalid or missing label`,
          'INVALID_ITEM_LABEL',
          { sectionId: section.id, itemIndex, item }
        );
      }

      if (item.label.trim().length === 0) {
        throw new NavigationConfigError(
          `Navigation item at index ${itemIndex} in section "${section.id}" has empty label`,
          'EMPTY_ITEM_LABEL',
          { sectionId: section.id, itemIndex }
        );
      }

      // Validate href
      if (!item.href || typeof item.href !== 'string') {
        throw new NavigationConfigError(
          `Navigation item "${item.label}" has invalid or missing href`,
          'INVALID_ITEM_HREF',
          { sectionId: section.id, itemLabel: item.label }
        );
      }

      if (!item.href.startsWith('/')) {
        throw new NavigationConfigError(
          `Navigation item "${item.label}" has invalid href: "${item.href}". All hrefs must start with '/'.`,
          'INVALID_HREF_FORMAT',
          { sectionId: section.id, itemLabel: item.label, href: item.href }
        );
      }

      // Check for duplicate hrefs
      if (seenHrefs.has(item.href)) {
        console.warn(
          `[Navigation Config] Duplicate href detected: "${item.href}" for item "${item.label}" in section "${section.id}". This may cause unexpected navigation behavior.`
        );
      }
      seenHrefs.add(item.href);

      // Validate icon
      if (!item.icon || typeof item.icon !== 'function') {
        throw new NavigationConfigError(
          `Navigation item "${item.label}" has invalid icon. Icon must be a LucideIcon component (function).`,
          'INVALID_ITEM_ICON',
          { sectionId: section.id, itemLabel: item.label, iconType: typeof item.icon }
        );
      }

      // Validate ariaLabel if provided
      if (item.ariaLabel !== undefined) {
        if (typeof item.ariaLabel !== 'string') {
          throw new NavigationConfigError(
            `Navigation item "${item.label}" has invalid ariaLabel type. Must be string or undefined.`,
            'INVALID_ARIA_LABEL_TYPE',
            { sectionId: section.id, itemLabel: item.label, ariaLabelType: typeof item.ariaLabel }
          );
        }

        if (item.ariaLabel.trim().length === 0) {
          throw new NavigationConfigError(
            `Navigation item "${item.label}" has empty ariaLabel. Either provide a non-empty label or omit the property.`,
            'EMPTY_ARIA_LABEL',
            { sectionId: section.id, itemLabel: item.label }
          );
        }
      }
    }
  }
}

/**
 * Safely check if we're in development mode
 * Handles cases where process.env might not be available (browser environments)
 * 
 * @returns True if NODE_ENV is 'development', false otherwise or if unavailable
 */
function isDevelopment(): boolean {
  try {
    return typeof process !== 'undefined' && 
           process.env?.NODE_ENV === 'development';
  } catch (error) {
    // Only catch ReferenceError (process not defined in browser)
    // Re-throw other errors as they indicate real problems
    if (error instanceof ReferenceError) {
      return false;
    }
    throw error;
  }
}

// Validation is available via validateNavigationConfig() but not run automatically
// to avoid issues with Next.js module serialization in client components.
// Call validateNavigationConfig(navigationConfig) manually if needed during development.

/**
 * Cache for flattened navigation items (memoization)
 * Prevents repeated array allocations when calling getAllNavigationItems()
 * Returns a frozen array to prevent accidental mutations
 * @internal
 */
let cachedNavigationItems: readonly NavigationItem[] | null = null;

/**
 * Clear all internal caches
 * Call this if navigation config is updated at runtime (rare)
 * Useful for testing or dynamic configuration scenarios
 * 
 * @example
 * // After updating navigation config dynamically
 * clearNavigationCache();
 * const freshItems = getAllNavigationItems();
 */
export function clearNavigationCache(): void {
  cachedNavigationItems = null;
}

/**
 * Type guard to check if a value is a valid NavigationItem
 * 
 * USE CASES:
 * - Runtime validation of external data (API responses, user input)
 * - Type narrowing in conditional logic
 * 
 * NOTE: For validating the entire navigation config, use validateNavigationConfig() instead.
 * This function performs lightweight checks suitable for type guards.
 * 
 * VALIDATION CHECKS:
 * - Value is a non-null object
 * - Has icon property that is a function
 * - Has label property that is a non-empty string (after trim)
 * - Has href property that starts with '/'
 * - If ariaLabel exists, it must be a non-empty string (after trim)
 * 
 * @param value - Value to check
 * @returns True if value is a valid NavigationItem
 * @example
 * if (isNavigationItem(unknownValue)) {
 *   // TypeScript now knows unknownValue is NavigationItem
 *   console.log(unknownValue.label);
 * }
 */
export function isNavigationItem(value: unknown): value is NavigationItem {
  // Check if value is a non-null object
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  // Validate icon (must be a function)
  if (typeof item.icon !== 'function') {
    return false;
  }

  // Validate label (must be non-empty string after trim)
  if (typeof item.label !== 'string' || item.label.trim().length === 0) {
    return false;
  }

  // Validate href (must be string starting with '/')
  if (typeof item.href !== 'string' || !item.href.startsWith('/')) {
    return false;
  }

  // Validate ariaLabel if present (must be non-empty string after trim)
  if (item.ariaLabel !== undefined) {
    if (typeof item.ariaLabel !== 'string' || item.ariaLabel.trim().length === 0) {
      return false;
    }
  }

  return true;
}

/**
 * Get all navigation items flattened into a single array (memoized)
 * Caches the result to avoid repeated array allocations
 * Returns a frozen readonly array to prevent accidental mutations
 * 
 * PERFORMANCE:
 * - First call: O(n) where n is total number of items
 * - Subsequent calls: O(1) (returns cached reference)
 * 
 * @returns Readonly array of all navigation items across all sections
 * @example
 * const allItems = getAllNavigationItems();
 * const dashboardItem = allItems.find(item => item.href === '/dashboard');
 */
export function getAllNavigationItems(): readonly NavigationItem[] {
  if (cachedNavigationItems === null) {
    // Spread to create mutable array from readonly items
    const items = navigationConfig.sections.flatMap(
      section => [...section.items]
    );
    // Freeze array to prevent mutations
    cachedNavigationItems = Object.freeze(items) as readonly NavigationItem[];
  }
  return cachedNavigationItems;
}

/**
 * Find a navigation item by its href
 * Useful for determining if a route has a corresponding navigation item
 * 
 * PERFORMANCE: O(n) where n is total number of items
 * Consider caching results if called frequently with same href
 *
 * @param href - The href to search for (case-sensitive)
 * @returns The navigation item if found, undefined otherwise
 * @example
 * const dashboardItem = findNavigationItem('/dashboard');
 * if (dashboardItem) {
 *   console.log(`Found: ${dashboardItem.label}`);
 * }
 */
export function findNavigationItem(href: string): NavigationItem | undefined {
  // Input validation
  if (!href || typeof href !== 'string') {
    return undefined;
  }
  
  return getAllNavigationItems().find(item => item.href === href);
}

/**
 * Get the section that contains a specific navigation item
 * Useful for highlighting the active section in the UI
 * 
 * PERFORMANCE: O(n*m) where n is sections and m is items per section
 * Worst case: searches all items in all sections
 *
 * @param href - The href to search for (case-sensitive)
 * @returns The section containing the item, or undefined if not found
 * @example
 * const section = findNavigationSection('/dashboard');
 * if (section) {
 *   console.log(`Found in section: ${section.title}`);
 * }
 */
export function findNavigationSection(href: string): NavigationSection | undefined {
  // Input validation
  if (!href || typeof href !== 'string') {
    return undefined;
  }
  
  return navigationConfig.sections.find(section =>
    section.items.some(item => item.href === href)
  );
}

/**
 * Check if a route is a valid navigation route
 * Useful for route guards, 404 detection, and navigation validation
 * 
 * PERFORMANCE: O(n) where n is total number of items
 * Uses findNavigationItem internally
 *
 * @param href - The route to check (case-sensitive)
 * @returns True if the route exists in navigation config, false otherwise
 * @example
 * if (isValidNavigationRoute('/dashboard')) {
 *   // Route is valid, proceed
 * } else {
 *   // Show 404 or redirect
 * }
 */
export function isValidNavigationRoute(href: string): boolean {
  // Input validation handled by findNavigationItem
  return findNavigationItem(href) !== undefined;
}

/**
 * Get navigation statistics for monitoring and debugging
 * Useful for understanding the navigation structure at runtime
 * 
 * @returns Object containing navigation statistics
 * @example
 * const stats = getNavigationStats();
 * console.log(`Total items: ${stats.totalItems}`);
 * console.log(`Sections: ${stats.sectionCount}`);
 */
export function getNavigationStats() {
  const allItems = getAllNavigationItems();
  const uniqueHrefs = new Set(allItems.map(item => item.href));
  
  return {
    sectionCount: navigationConfig.sections.length,
    totalItems: allItems.length,
    uniqueHrefs: uniqueHrefs.size,
    hasDuplicateHrefs: uniqueHrefs.size !== allItems.length,
    sections: navigationConfig.sections.map(section => ({
      id: section.id,
      title: section.title,
      itemCount: section.items.length,
    })),
  } as const;
}

/**
 * Debug helper to print navigation structure (development only)
 * Useful for understanding navigation hierarchy and troubleshooting
 * Only runs in development mode
 *
 * @example
 * debugNavigationConfig();
 * // Output:
 * // [Navigation Config] Structure
 * // Total sections: 2
 * // Total items: 6
 * // Unique hrefs: 6
 * // Cache status: Initialized
 * // ✅ Validation: Passed
 * //
 * // 📁 Main Menu (main-menu) - 4 items
 * //   📄 Dashboard → /dashboard [icon: ✓] [aria: "Navigate to Dashboard"]
 * //   📄 Exit Management → /dashboard/exits [icon: ✓]
 * //   ...
 */
export function debugNavigationConfig(): void {
  if (!isDevelopment()) return;

  const stats = getNavigationStats();
  
  console.group('[Navigation Config] Structure');
  console.log(`Total sections: ${stats.sectionCount}`);
  console.log(`Total items: ${stats.totalItems}`);
  console.log(`Unique hrefs: ${stats.uniqueHrefs}`);
  
  if (stats.hasDuplicateHrefs) {
    console.warn('⚠️  Duplicate hrefs detected!');
  }
  
  // Show cache status
  console.log(`Cache status: ${cachedNavigationItems ? 'Initialized' : 'Not initialized'}`);
  
  // Show validation status (lenient for Next.js serialization)
  try {
    validateNavigationConfig(navigationConfig);
    console.log('✅ Validation: Passed');
  } catch (error) {
    console.error('❌ Validation: Failed', error);
  }
  
  console.log('');
  
  navigationConfig.sections.forEach(section => {
    console.group(`📁 ${section.title} (${section.id}) - ${section.items.length} items`);
    section.items.forEach(item => {
      const ariaInfo = item.ariaLabel ? ` [aria: "${item.ariaLabel}"]` : '';
      const iconInfo = typeof item.icon === 'function' ? '✓' : '✗';
      console.log(`  📄 ${item.label} → ${item.href} [icon: ${iconInfo}]${ariaInfo}`);
    });
    console.groupEnd();
  });
  console.groupEnd();
}
