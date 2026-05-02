# Project Overview

## DABT v2

Digital Attendance & Behavior Tracking system for Omani schools.

## Core Features

- Real-time attendance tracking with QR code scanning
- Exit management with approval workflows
- Behavior tracking and incident documentation
- Health card (medical) management
- Student profile management with risk assessment
- Multi-role dashboard (teacher, attendance officer, principal, leadership)
- Comprehensive reporting and analytics
- Parent notifications and family portal access

## Tech Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript 5 (strict mode)
- Tailwind CSS + shadcn/ui
- Zustand (state management)

**Backend:**
- Supabase (PostgreSQL + Auth + Realtime)
- Row-Level Security (RLS) for multi-tenancy
- JWT authentication

**Development:**
- Jest + Testing Library
- ESLint + TypeScript
- Turbopack dev server

## User Roles

- **principal** - Full school access
- **vice_principal** - Similar to principal
- **teacher** - Attendance, exits, behavior tracking
- **attendance_officer** - Dedicated attendance management
- **leadership** - Analytics and reporting
- **health_officer** - Health card administration
- **student** - Limited self-service
- **parent** - Family portal access

## Multi-Language

Full Arabic (RTL) + English support. Language preference stored in localStorage.
