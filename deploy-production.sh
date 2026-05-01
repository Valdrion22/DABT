#!/bin/bash

# ============================================================================
# DABT v2 - Production Deployment Script
# ============================================================================
# This script automates the production deployment process
# Run this after reviewing all documentation
# ============================================================================

set -e  # Exit on error

echo "🚀 DABT v2 - Production Deployment"
echo "=================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================================================
# Pre-flight Checks
# ============================================================================

echo "📋 Running pre-flight checks..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Are you in the project root?${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Error: Node.js is not installed${NC}"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ Error: npm is not installed${NC}"
    exit 1
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}⚠️  Warning: Vercel CLI not found. Installing...${NC}"
    npm install -g vercel
fi

echo -e "${GREEN}✅ Pre-flight checks passed${NC}"
echo ""

# ============================================================================
# Environment Variables Check
# ============================================================================

echo "🔐 Checking environment variables..."
echo ""

if [ -z "$CRON_SECRET" ]; then
    echo -e "${YELLOW}⚠️  CRON_SECRET not set. Generating...${NC}"
    export CRON_SECRET=$(openssl rand -hex 32)
    echo "CRON_SECRET=$CRON_SECRET"
    echo ""
    echo -e "${YELLOW}⚠️  Please save this secret and add it to Vercel:${NC}"
    echo "vercel env add CRON_SECRET production"
    echo ""
    read -p "Press Enter after adding the secret to Vercel..."
fi

echo -e "${GREEN}✅ Environment variables ready${NC}"
echo ""

# ============================================================================
# Code Quality Checks
# ============================================================================

echo "🔍 Running code quality checks..."
echo ""

# Type check
echo "  → TypeScript type check..."
if npm run typecheck; then
    echo -e "${GREEN}  ✅ TypeScript check passed${NC}"
else
    echo -e "${RED}  ❌ TypeScript check failed${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Lint check
echo "  → ESLint check..."
if npm run lint; then
    echo -e "${GREEN}  ✅ Lint check passed${NC}"
else
    echo -e "${RED}  ❌ Lint check failed${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Security audit
echo "  → Security audit..."
if npm audit --production; then
    echo -e "${GREEN}  ✅ Security audit passed${NC}"
else
    echo -e "${YELLOW}  ⚠️  Security vulnerabilities found${NC}"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""

# ============================================================================
# Build
# ============================================================================

echo "🔨 Building for production..."
echo ""

if npm run build; then
    echo -e "${GREEN}✅ Build successful${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

echo ""

# ============================================================================
# Database Migration
# ============================================================================

echo "🗄️  Database migration..."
echo ""

echo -e "${YELLOW}⚠️  IMPORTANT: Run the security migration on your database:${NC}"
echo ""
echo "psql -h db.your-project.supabase.co \\"
echo "     -U postgres \\"
echo "     -d postgres \\"
echo "     -f migrations/999_production_security_hardening.sql"
echo ""
read -p "Have you run the migration? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}❌ Please run the migration first${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Database migration confirmed${NC}"
echo ""

# ============================================================================
# Deployment
# ============================================================================

echo "🚀 Deploying to production..."
echo ""

read -p "Deploy to production? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 0
fi

if vercel --prod; then
    echo -e "${GREEN}✅ Deployment successful!${NC}"
else
    echo -e "${RED}❌ Deployment failed${NC}"
    exit 1
fi

echo ""

# ============================================================================
# Post-Deployment Verification
# ============================================================================

echo "🔍 Post-deployment verification..."
echo ""

read -p "Enter your production URL (e.g., https://dabt.vercel.app): " PROD_URL

if [ -z "$PROD_URL" ]; then
    echo -e "${YELLOW}⚠️  Skipping verification${NC}"
else
    echo "  → Testing health endpoint..."
    if curl -f "$PROD_URL/api/health" > /dev/null 2>&1; then
        echo -e "${GREEN}  ✅ Health check passed${NC}"
    else
        echo -e "${RED}  ❌ Health check failed${NC}"
    fi
    
    echo "  → Testing CSRF endpoint..."
    if curl -f "$PROD_URL/api/csrf" > /dev/null 2>&1; then
        echo -e "${GREEN}  ✅ CSRF endpoint accessible${NC}"
    else
        echo -e "${RED}  ❌ CSRF endpoint failed${NC}"
    fi
    
    echo "  → Testing cron protection..."
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$PROD_URL/api/cron/check-overdue-exits")
    if [ "$HTTP_CODE" = "401" ]; then
        echo -e "${GREEN}  ✅ Cron endpoint protected${NC}"
    else
        echo -e "${RED}  ❌ Cron endpoint not protected (got $HTTP_CODE)${NC}"
    fi
fi

echo ""

# ============================================================================
# Success
# ============================================================================

echo "🎉 Deployment Complete!"
echo "======================"
echo ""
echo "Next steps:"
echo "1. Monitor error logs: vercel logs --prod"
echo "2. Check Vercel dashboard for metrics"
echo "3. Test all user workflows"
echo "4. Notify users of deployment"
echo "5. Monitor for 24 hours"
echo ""
echo "Documentation:"
echo "- IMPLEMENTATION_COMPLETE.md - Full summary"
echo "- DEPLOYMENT_CHECKLIST.md - Detailed checklist"
echo "- QUICK_REFERENCE.md - Quick commands"
echo ""
echo -e "${GREEN}✅ Production deployment successful!${NC}"
echo ""
