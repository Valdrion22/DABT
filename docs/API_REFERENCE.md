# API Reference

## Overview

DABT exposes a RESTful API built on Next.js 15 API Routes. All endpoints require authentication via JWT tokens and enforce role-based access control.

**Base URL**: `https://dabtedu.vercel.app/api`  
**Authentication**: Bearer token in `Authorization` header  
**Content-Type**: `application/json`  
**Rate Limiting**: 100 requests/minute per user

## Authentication

### JWT Token Structure

```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "role": "teacher",
  "school_id": "school-uuid",
  "iat": 1714924800,
  "exp": 1714928400
}
```

### Request Headers

```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-CSRF-Token: <csrf_token>
```

### Error Responses

All endpoints follow consistent error format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {},
  "timestamp": "2026-05-05T10:30:00Z"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

---

## Attendance API

### Scan Attendance

Record student attendance via QR code scan.

**Endpoint**: `POST /api/attendance/scan`

**Request Body:**
```json
{
  "student_id": 12345,
  "period": 1,
  "status": "present",
  "location": "Main Gate",
  "notes": "Optional notes"
}
```

**Response:**
```json
{
  "success": true,
  "attendance": {
    "id": "uuid",
    "student_id": 12345,
    "student_name_ar": "أحمد محمد",
    "student_name_en": "Ahmed Mohammed",
    "scanned_at": "2026-05-05T07:30:00Z",
    "status": "present",
    "period": 1,
    "scanned_by": "teacher-uuid"
  }
}
```

**Validation:**
- `student_id`: Required, must exist in school
- `period`: Optional, 1-8
- `status`: Required, one of: `present`, `late`, `absent`, `excused`
- `location`: Optional, max 100 chars

**Business Rules:**
- Cannot scan same student twice in same period
- Late status auto-assigned if after grace period
- Triggers real-time notification to dashboard

---

### Get Attendance Report

Retrieve attendance data for date range.

**Endpoint**: `GET /api/attendance/report`

**Query Parameters:**
```
?start_date=2026-05-01
&end_date=2026-05-05
&grade=5
&section=A
&status=absent
&page=1
&limit=50
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "student_id": 12345,
      "student_name_ar": "أحمد محمد",
      "student_name_en": "Ahmed Mohammed",
      "grade": 5,
      "section": "A",
      "scanned_at": "2026-05-05T07:30:00Z",
      "status": "present",
      "period": 1
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 250,
    "pages": 5
  },
  "summary": {
    "total_records": 250,
    "present": 200,
    "late": 30,
    "absent": 15,
    "excused": 5
  }
}
```

**Filters:**
- `start_date`, `end_date`: ISO 8601 date format
- `grade`: 1-12
- `section`: A-Z
- `status`: present, late, absent, excused
- `student_id`: Filter by specific student

**Permissions:**
- Teachers: See own classes only
- Attendance Officers: See all school data
- Leadership: See all school data + analytics

---

### Update Attendance

Modify existing attendance record (audit logged).

**Endpoint**: `PATCH /api/attendance/update`

**Request Body:**
```json
{
  "attendance_id": "uuid",
  "new_status": "excused",
  "new_period": 2,
  "reason": "Medical appointment verified"
}
```

**Response:**
```json
{
  "success": true,
  "attendance": {
    "id": "uuid",
    "status": "excused",
    "period": 2,
    "updated_at": "2026-05-05T10:00:00Z"
  },
  "audit_log_id": "audit-uuid"
}
```

**Permissions**: Leadership roles only  
**Audit**: All changes logged to `attendance_audit_log`

---

## Exit Requests API

### Create Exit Request

Request student exit pass.

**Endpoint**: `POST /api/exits/create`

**Request Body:**
```json
{
  "student_id": 12345,
  "exit_type": "bathroom",
  "reason": "Student requested bathroom break",
  "health_card_id": "uuid" // Optional
}
```

**Response:**
```json
{
  "success": true,
  "exit_request": {
    "id": "uuid",
    "student_id": 12345,
    "student_name_ar": "أحمد محمد",
    "exit_type": "bathroom",
    "status": "approved",
    "exit_time": "2026-05-05T09:15:00Z",
    "expected_return": "2026-05-05T09:30:00Z",
    "duration_minutes": 15,
    "qr_code": "data:image/png;base64,..."
  }
}
```

**Exit Types:**
- `bathroom`: Restroom break (15 min default)
- `nurse`: Health office visit (30 min default)
- `office`: Administrative office (20 min default)
- `early_dismissal`: Leave school early (requires approval)
- `other`: Custom reason

**Business Rules:**
- Bathroom: Max 1 per period per student
- Health card holders: Extended duration
- Early dismissal: Requires principal approval
- Auto-approve for routine exits

---

### Return from Exit

Mark student return from exit.

**Endpoint**: `POST /api/exits/return`

**Request Body:**
```json
{
  "exit_request_id": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "exit_request": {
    "id": "uuid",
    "status": "completed",
    "exit_time": "2026-05-05T09:15:00Z",
    "return_time": "2026-05-05T09:28:00Z",
    "duration_minutes": 13,
    "was_late": false
  }
}
```

**Validation:**
- Exit request must be in `approved` status
- Cannot return before exit
- Late flag if exceeds expected duration

---

### Get Active Exits

List currently active exit requests.

**Endpoint**: `GET /api/exits/active`

**Query Parameters:**
```
?grade=5
&section=A
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "student_id": 12345,
      "student_name_ar": "أحمد محمد",
      "student_name_en": "Ahmed Mohammed",
      "grade": 5,
      "section": "A",
      "exit_type": "bathroom",
      "exit_time": "2026-05-05T09:15:00Z",
      "expected_return": "2026-05-05T09:30:00Z",
      "minutes_elapsed": 8,
      "is_overdue": false
    }
  ],
  "summary": {
    "total_active": 12,
    "overdue": 2
  }
}
```

**Real-time**: Subscribe to `exits:active` channel for live updates

---

## Behavior API

### Log Behavior Incident

Record positive or negative behavior.

**Endpoint**: `POST /api/behavior/log`

**Request Body:**
```json
{
  "student_id": 12345,
  "incident_type": "negative",
  "category": "disruption",
  "severity": "moderate",
  "description": "Talking during class after multiple warnings",
  "action_taken": "Verbal warning issued",
  "requires_followup": true,
  "parent_notified": false,
  "incident_date": "2026-05-05"
}
```

**Response:**
```json
{
  "success": true,
  "incident": {
    "id": "uuid",
    "student_id": 12345,
    "incident_type": "negative",
    "category": "disruption",
    "severity": "moderate",
    "reported_by": "teacher-uuid",
    "created_at": "2026-05-05T10:00:00Z",
    "notification_sent": true
  }
}
```

**Categories:**

*Positive:*
- `academic_excellence`
- `good_behavior`
- `leadership`
- `participation`
- `helpfulness`

*Negative:*
- `tardiness`
- `disruption`
- `disrespect`
- `academic_dishonesty`
- `violence`
- `property_damage`

**Severity Levels:**
- `minor`: Verbal warning
- `moderate`: Written warning, parent contact
- `severe`: Administrative referral, suspension

**Auto-Notifications:**
- Severe incidents → Student Affairs
- 3+ incidents in week → Principal
- Parent notification if flagged

---

### Get Student Behavior History

Retrieve behavior records for student.

**Endpoint**: `GET /api/behavior/student/:student_id`

**Query Parameters:**
```
?start_date=2026-01-01
&end_date=2026-05-05
&incident_type=negative
```

**Response:**
```json
{
  "student": {
    "id": 12345,
    "name_ar": "أحمد محمد",
    "name_en": "Ahmed Mohammed",
    "grade": 5,
    "section": "A"
  },
  "incidents": [
    {
      "id": "uuid",
      "incident_type": "negative",
      "category": "disruption",
      "severity": "moderate",
      "description": "...",
      "reported_by_name": "Teacher Name",
      "incident_date": "2026-05-05",
      "created_at": "2026-05-05T10:00:00Z"
    }
  ],
  "summary": {
    "total_incidents": 15,
    "positive": 8,
    "negative": 7,
    "by_severity": {
      "minor": 4,
      "moderate": 2,
      "severe": 1
    }
  }
}
```

**Permissions:**
- Teachers: See students in their classes
- Student Affairs: See all students
- Parents: See own children only

---

## Health Cards API

### Create Health Card

Register medical condition for student.

**Endpoint**: `POST /api/health-cards/create`

**Request Body:**
```json
{
  "student_id": 12345,
  "condition_ar": "الربو",
  "condition_en": "Asthma",
  "severity": "moderate",
  "requires_medication": true,
  "medication_details": "Inhaler as needed",
  "emergency_contact": "Parent Name",
  "emergency_phone": "+968 9123 4567",
  "special_permissions": {
    "extended_bathroom_time": true,
    "frequent_nurse_visits": true,
    "physical_activity_restrictions": ["running"]
  },
  "valid_from": "2026-05-01",
  "valid_until": "2027-04-30"
}
```

**Response:**
```json
{
  "success": true,
  "health_card": {
    "id": "uuid",
    "student_id": 12345,
    "condition_en": "Asthma",
    "severity": "moderate",
    "special_permissions": {...},
    "valid_from": "2026-05-01",
    "valid_until": "2027-04-30",
    "is_active": true,
    "qr_code": "data:image/png;base64,..."
  }
}
```

**Special Permissions:**
- `extended_bathroom_time`: 2x normal duration
- `frequent_nurse_visits`: No limit on nurse exits
- `early_dismissal_allowed`: Can leave early without approval
- `physical_activity_restrictions`: Array of restricted activities
- `dietary_restrictions`: Array of food allergies/restrictions

**Permissions**: Health officers and leadership only

---

### Get Active Health Cards

List active health cards for school.

**Endpoint**: `GET /api/health-cards/active`

**Query Parameters:**
```
?grade=5
&section=A
&severity=severe
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "student_id": 12345,
      "student_name_ar": "أحمد محمد",
      "student_name_en": "Ahmed Mohammed",
      "condition_en": "Asthma",
      "severity": "moderate",
      "special_permissions": {...},
      "valid_until": "2027-04-30"
    }
  ],
  "summary": {
    "total_active": 45,
    "by_severity": {
      "mild": 20,
      "moderate": 20,
      "severe": 5
    }
  }
}
```

**Permissions**: Teachers see students in their classes

---

## Students API

### Search Students

Search students by name or number.

**Endpoint**: `GET /api/students/search`

**Query Parameters:**
```
?q=ahmed
&grade=5
&section=A
&limit=20
```

**Response:**
```json
{
  "data": [
    {
      "id": 12345,
      "student_number": "2026-05-12345",
      "full_name_ar": "أحمد محمد علي",
      "full_name_en": "Ahmed Mohammed Ali",
      "grade": 5,
      "section": "A",
      "risk_level": "low",
      "has_health_card": true,
      "active_exits": 0
    }
  ],
  "total": 1
}
```

**Search Fields:**
- Student name (Arabic/English)
- Student number
- Fuzzy matching supported

---

### Get Student Profile

Retrieve comprehensive student information.

**Endpoint**: `GET /api/students/:student_id`

**Response:**
```json
{
  "student": {
    "id": 12345,
    "student_number": "2026-05-12345",
    "full_name_ar": "أحمد محمد علي",
    "full_name_en": "Ahmed Mohammed Ali",
    "grade": 5,
    "section": "A",
    "date_of_birth": "2015-03-15",
    "gender": "male",
    "guardian_phone": "+968 9123 4567",
    "guardian_email": "parent@example.com",
    "risk_level": "low",
    "is_active": true
  },
  "health_cards": [
    {
      "id": "uuid",
      "condition_en": "Asthma",
      "severity": "moderate",
      "is_active": true
    }
  ],
  "recent_attendance": {
    "last_7_days": {
      "present": 6,
      "late": 1,
      "absent": 0
    },
    "attendance_rate": 0.95
  },
  "recent_behavior": {
    "last_30_days": {
      "positive": 5,
      "negative": 2
    }
  },
  "active_exits": []
}
```

**Permissions:**
- Teachers: Students in their classes
- Attendance Officers: All students
- Parents: Own children only

---

## Guardian Consent API

### Request Consent

Create consent request for guardian.

**Endpoint**: `POST /api/consent/request`

**Request Body:**
```json
{
  "student_id": 12345,
  "consent_type": "photo_video",
  "notes": "For school yearbook"
}
```

**Response:**
```json
{
  "success": true,
  "consent": {
    "id": "uuid",
    "student_id": 12345,
    "consent_type": "photo_video",
    "status": "pending",
    "consent_url": "https://app.com/consent/uuid",
    "qr_code": "data:image/png;base64,..."
  }
}
```

**Consent Types:**
- `photo_video`: Photography/videography
- `field_trips`: Off-campus activities
- `medical_treatment`: Emergency medical care
- `data_sharing`: Third-party data sharing
- `online_learning`: Digital platform usage

---

### Grant Consent

Guardian grants consent (public endpoint).

**Endpoint**: `POST /api/consent/grant`

**Request Body:**
```json
{
  "consent_id": "uuid",
  "granted_by": "Parent Name",
  "signature_data": "base64-signature-image",
  "ip_address": "192.168.1.1",
  "user_agent": "Mozilla/5.0..."
}
```

**Response:**
```json
{
  "success": true,
  "consent": {
    "id": "uuid",
    "status": "granted",
    "granted_at": "2026-05-05T10:00:00Z",
    "granted_by": "Parent Name"
  }
}
```

**Audit Trail**: IP, user agent, timestamp logged for GDPR compliance

---

## Analytics API

### Dashboard Stats

Get real-time dashboard statistics.

**Endpoint**: `GET /api/analytics/dashboard`

**Query Parameters:**
```
?date=2026-05-05
```

**Response:**
```json
{
  "date": "2026-05-05",
  "attendance": {
    "total_students": 500,
    "present": 475,
    "late": 15,
    "absent": 10,
    "attendance_rate": 0.95
  },
  "exits": {
    "total_today": 120,
    "active_now": 8,
    "overdue": 2,
    "by_type": {
      "bathroom": 80,
      "nurse": 25,
      "office": 15
    }
  },
  "behavior": {
    "incidents_today": 12,
    "positive": 8,
    "negative": 4,
    "severe_incidents": 1
  },
  "alerts": [
    {
      "type": "overdue_exit",
      "student_id": 12345,
      "message": "Student overdue from bathroom by 10 minutes"
    }
  ]
}
```

**Real-time**: Subscribe to `dashboard:stats` channel for live updates

**Permissions**: Leadership roles only

---

## Real-Time Subscriptions

### WebSocket Channels

Connect to Supabase Realtime for live updates:

```javascript
const channel = supabase.channel('attendance')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'attendance_logs',
    filter: `school_id=eq.${schoolId}`
  }, (payload) => {
    console.log('New attendance:', payload.new);
  })
  .subscribe();
```

**Available Channels:**
- `attendance`: New attendance scans
- `exits:active`: Exit request changes
- `behavior`: New behavior incidents
- `dashboard:stats`: Dashboard statistics updates

---

## Rate Limiting

### Limits

- **Default**: 100 requests/minute per user
- **Burst**: 200 requests/minute (short duration)
- **Heavy endpoints**: 10 requests/minute (reports, exports)

### Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1714924860
```

### Exceeded Response

```json
{
  "error": "Rate limit exceeded",
  "code": "RATE_LIMIT_EXCEEDED",
  "retry_after": 60,
  "timestamp": "2026-05-05T10:30:00Z"
}
```

---

## Webhooks

### Event Types

DABT can send webhooks for key events:

- `attendance.scanned`: New attendance record
- `exit.created`: New exit request
- `exit.overdue`: Exit exceeded duration
- `behavior.severe`: Severe behavior incident
- `consent.granted`: Consent granted by guardian

### Webhook Payload

```json
{
  "event": "attendance.scanned",
  "timestamp": "2026-05-05T10:30:00Z",
  "school_id": "uuid",
  "data": {
    "student_id": 12345,
    "status": "present",
    "period": 1
  }
}
```

### Configuration

Contact system administrator to configure webhook endpoints.

---

## SDK Examples

### JavaScript/TypeScript

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Scan attendance
const { data, error } = await supabase
  .from('attendance_logs')
  .insert({
    student_id: 12345,
    status: 'present',
    period: 1
  })
  .select()
  .single();

// Subscribe to real-time updates
supabase
  .channel('attendance')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'attendance_logs'
  }, handleNewAttendance)
  .subscribe();
```

### Python

```python
from supabase import create_client

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)

# Scan attendance
response = supabase.table('attendance_logs').insert({
    'student_id': 12345,
    'status': 'present',
    'period': 1
}).execute()
```

---

## Testing

### Test Environment

**Base URL**: `https://staging.your-domain.com/api`  
**Test Credentials**: Contact administrator

### Test Data

Staging environment includes:
- 3 test schools
- 100 test students per school
- 10 test teachers per school
- Sample attendance/behavior data

### Postman Collection

Download: [DABT API Postman Collection](./postman_collection.json)

---

## Changelog

### v2.0 (2026-05-05)
- Added attendance audit logging
- Enhanced health card permissions
- Improved real-time subscriptions
- Added rate limiting

### v1.0 (2026-01-01)
- Initial API release
- Core attendance, exits, behavior endpoints
- JWT authentication
- Multi-tenant support

---

**Document Version**: 1.0  
**API Version**: 2.0  
**Last Updated**: 2026-05-05  
**Maintained By**: Scientific Innovation and Research Department, Muscat Directorate
