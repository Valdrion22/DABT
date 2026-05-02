#!/bin/bash

# DABT Comprehensive E2E Test Runner
# Tests all roles, all pages, all buttons with screenshots

echo "🚀 Starting DABT Comprehensive E2E Tests"
echo "=========================================="
echo ""

# Check if dev server is running
if ! curl -s http://localhost:2035 > /dev/null; then
  echo "⚠️  Dev server not running on port 2035"
  echo "Starting dev server..."
  npm run dev &
  DEV_PID=$!
  echo "Waiting for server to be ready..."
  sleep 10
else
  echo "✅ Dev server already running"
fi

# Clean old test results
echo ""
echo "🧹 Cleaning old test results..."
rm -rf test-results/screenshots
rm -rf playwright-report
mkdir -p test-results/screenshots

# Run comprehensive tests
echo ""
echo "🧪 Running comprehensive tests..."
echo "   - 6 user roles"
echo "   - 29 dashboard routes"
echo "   - All buttons clicked"
echo "   - Screenshots captured"
echo ""

npx playwright test e2e/comprehensive-test.spec.ts --reporter=list,html

TEST_EXIT_CODE=$?

# Generate summary
echo ""
echo "=========================================="
if [ $TEST_EXIT_CODE -eq 0 ]; then
  echo "✅ All tests passed!"
else
  echo "❌ Some tests failed (exit code: $TEST_EXIT_CODE)"
fi

echo ""
echo "📊 Test Results:"
echo "   - HTML Report: playwright-report/index.html"
echo "   - Screenshots: test-results/screenshots/"
echo ""
echo "To view report: npx playwright show-report"
echo ""

# Kill dev server if we started it
if [ ! -z "$DEV_PID" ]; then
  echo "Stopping dev server..."
  kill $DEV_PID
fi

exit $TEST_EXIT_CODE
