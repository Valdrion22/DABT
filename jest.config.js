const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

/**
 * Single Jest config; the unit/integration split is enforced via npm scripts:
 *   - `test:unit`        ignores connection-tests (network-required)
 *   - `test:integration` runs only the connection-tests file
 *   - `test:e2e`         is run via Playwright, not Jest
 *
 * Tests under `e2e/` are Playwright tests and must be excluded from Jest.
 */
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: [
    '**/__tests__/**/*.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/.next/',
    '<rootDir>/e2e/',
  ],
  collectCoverageFrom: [
    'src/lib/attendance/**/*.{js,jsx,ts,tsx}',
    'src/lib/exits/**/*.{js,jsx,ts,tsx}',
    'src/lib/behavior/**/*.{js,jsx,ts,tsx}',
    'src/lib/auth/**/*.{js,jsx,ts,tsx}',
    'src/lib/api/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
  ],
};

module.exports = createJestConfig(customJestConfig);
