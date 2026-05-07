# Product And UX Polish

Polish comes after stability. The goal is a calm, fast school operations tool, not a flashy landing page.

## Product Experience Principles

- Operational screens should be dense but readable.
- Critical actions should be obvious.
- Teachers and staff should recover quickly from errors.
- Scanner and attendance flows must be fast under real school pressure.
- Visual style should support scanning and confidence.

## Core UX Areas

### Auth

Required states:

- Empty form.
- Invalid credentials.
- Network error.
- Loading.
- Role-switch success/failure.
- QR login success/failure.

Acceptance:

- User always knows what happened and what to do next.

### Attendance

Required states:

- No class/session available.
- Loading students.
- Submit in progress.
- Submit success.
- Submit partial failure.
- Review required.
- Offline/network degraded.

Acceptance:

- Teacher can complete attendance quickly without ambiguous status.

### Exits

Required states:

- No eligible student.
- Student already outside.
- Destination missing.
- Approval pending.
- Return confirmation.
- Overdue warning.
- Health card restriction.

Acceptance:

- Staff can tell who is outside, why, and expected return time.

### Behavior

Required states:

- Positive behavior.
- Negative behavior.
- Urgent severity.
- Review pending.
- Student history loading/error.
- Submission success/failure.

Acceptance:

- Positive and negative flows are visually distinct without becoming confusing.

### Scanner

Required states:

- Camera permission prompt.
- Camera denied.
- Camera unavailable.
- QR detected.
- Invalid QR.
- Duplicate QR.
- Network failure.
- Offline fallback.

Acceptance:

- Scanner never leaves the user stuck on a blank or ambiguous screen.

### Dashboards

Required states:

- Loading metrics.
- Empty day.
- Data stale.
- Partial data failure.
- Role access denied.

Acceptance:

- Dashboards are scannable and useful under repeated daily use.

## Accessibility Checklist

Required:

- Keyboard navigation for forms, dialogs, and wizard flows.
- Visible focus rings.
- Semantic buttons/links.
- Form labels.
- Error messages associated with fields.
- Color is not the only status signal.
- Dialogs trap focus.
- Scanner errors are text-visible.
- Loading states announce status where appropriate.

Test with:

- Keyboard only.
- Browser zoom.
- Mobile viewport.
- Screen reader basics where possible.

## Responsive QA

Viewports:

- Mobile: 360 x 740
- Mobile large: 430 x 932
- Tablet: 768 x 1024
- Desktop: 1366 x 768
- Wide desktop: 1920 x 1080

Check:

- No overlapping text.
- Buttons fit labels.
- Tables/cards remain usable.
- Sticky headers/footers do not hide controls.
- Scanner camera view is framed correctly.
- Sidebar/topbar do not block content.

## Visual System

Use existing tokens/patterns, but reduce inconsistency.

Standardize:

- Border radius
- Button variants
- Shadow usage
- Status colors
- Loading skeletons
- Form spacing
- Empty/error states

Avoid:

- One-off gradients on every surface.
- Oversized cards inside cards.
- Decorative UI that slows scanning.
- Text explaining features inside operational screens.

## Demo Polish

After gates are green:

- Create stable demo data.
- Create a demo script:
  - Login
  - Teacher dashboard
  - Attendance
  - Exit request
  - Behavior entry
  - Scanner handling
  - Leadership dashboard
- Capture screenshots only from passing flows.

## Acceptance

UX polish is complete when:

- Core workflows work on mobile/tablet/desktop.
- Loading/error/empty states are present.
- Keyboard basics work.
- Demo can be repeated without manual repair.
