# Database Schema Documentation

## Overview

The database uses PostgreSQL with Prisma ORM. All timestamps are stored in UTC.

## Entity Relationship Diagram (Text Format)

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│    Users    │────────<│   Bookings   │>────────│  Businesses │
│             │         │              │         │             │
│ - id        │         │ - id         │         │ - id        │
│ - email     │         │ - user_id    │         │ - owner_id  │
│ - role      │         │ - business_id│         │ - name      │
│ - password  │         │ - date       │         │ - category  │
└──────┬──────┘         │ - time       │         └──────┬──────┘
       │                │ - guests     │                │
       │                │ - status     │                │
       │                └──────┬───────┘                │
       │                       │                        │
       │                       │                        │
┌──────▼──────┐         ┌──────▼───────┐         ┌─────▼────────┐
│   Reviews   │         │   Payments   │         │  TimeSlots   │
│             │         │              │         │              │
│ - id        │         │ - id         │         │ - id         │
│ - user_id   │         │ - booking_id │         │ - business_id│
│ - business_id         │ - amount     │         │ - date       │
│ - rating    │         │ - status     │         │ - time       │
│ - comment   │         │ - stripe_id  │         │ - capacity   │
└─────────────┘         └──────────────┘         └──────────────┘
```

## Tables

### users

Stores all user accounts (customers, business owners, admins).

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('CUSTOMER', 'BUSINESS_OWNER', 'ADMIN')),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  avatar_url TEXT,
  email_verified BOOLEAN DEFAULT FALSE,
  phone_verified BOOLEAN DEFAULT FALSE,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret VARCHAR(255),
  preferences JSONB DEFAULT '{}',
  last_login_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  INDEX idx_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_created_at (created_at)
);
```

**Fields:**
- `id`: UUID primary key
- `email`: Unique email address
- `password_hash`: Bcrypt hashed password
- `role`: User role (CUSTOMER, BUSINESS_OWNER, ADMIN)
- `preferences`: JSON object with dietary restrictions, allergies, etc.
- `two_factor_enabled`: Whether 2FA is enabled
- `deleted_at`: Soft delete timestamp

**Sample Data:**
```sql
INSERT INTO users (email, password_hash, role, first_name, last_name, phone) VALUES
('john.doe@example.com', '$2b$12$...', 'CUSTOMER', 'John', 'Doe', '+1234567890'),
('owner@pizzeria.com', '$2b$12$...', 'BUSINESS_OWNER', 'Maria', 'Rossi', '+1987654321'),
('admin@platform.com', '$2b$12$...', 'ADMIN', 'Admin', 'User', '+1555555555');
```

### businesses

Stores restaurant and venue information.

```sql
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  cuisine_types TEXT[],
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100),
  country VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  website VARCHAR(255),
  logo_url TEXT,
  cover_image_url TEXT,
  photos TEXT[],
  business_hours JSONB NOT NULL,
  seating_capacity INTEGER NOT NULL,
  price_range VARCHAR(10) CHECK (price_range IN ('$', '$$', '$$$', '$$$$')),
  average_rating DECIMAL(3, 2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')),
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP,
  
  INDEX idx_businesses_owner (owner_id),
  INDEX idx_businesses_location (latitude, longitude),
  INDEX idx_businesses_category (category),
  INDEX idx_businesses_slug (slug),
  INDEX idx_businesses_status (status),
  INDEX idx_businesses_rating (average_rating),
  FULLTEXT INDEX idx_businesses_search (name, description)
);
```

**business_hours Format:**
```json
{
  "monday": { "open": "09:00", "close": "22:00", "closed": false },
  "tuesday": { "open": "09:00", "close": "22:00", "closed": false },
  "wednesday": { "open": "09:00", "close": "22:00", "closed": false },
  "thursday": { "open": "09:00", "close": "22:00", "closed": false },
  "friday": { "open": "09:00", "close": "23:00", "closed": false },
  "saturday": { "open": "10:00", "close": "23:00", "closed": false },
  "sunday": { "open": "10:00", "close": "21:00", "closed": false }
}
```

**settings Format:**
```json
{
  "bookingAdvanceDays": 60,
  "cancellationHours": 24,
  "defaultBookingDuration": 90,
  "requireDeposit": false,
  "depositAmount": 0,
  "autoAcceptBookings": true,
  "enableWaitlist": true
}
```

### bookings

Stores all reservation records.

```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number VARCHAR(20) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE RESTRICT,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  number_of_guests INTEGER NOT NULL CHECK (number_of_guests > 0),
  duration_minutes INTEGER NOT NULL DEFAULT 90,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'
  )),
  special_requests TEXT,
  table_number VARCHAR(20),
  cancellation_reason TEXT,
  cancelled_by UUID REFERENCES users(id),
  cancelled_at TIMESTAMP,
  confirmed_at TIMESTAMP,
  completed_at TIMESTAMP,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_business (business_id),
  INDEX idx_bookings_date (booking_date),
  INDEX idx_bookings_status (status),
  INDEX idx_bookings_reference (reference_number),
  INDEX idx_bookings_datetime (booking_date, booking_time),
  CONSTRAINT unique_business_datetime UNIQUE (business_id, booking_date, booking_time, table_number)
);
```

**Reference Number Format:** `BK-YYYYMMDD-XXXX` (e.g., BK-20260703-A1B2)

**Status Flow:**
```
PENDING → CONFIRMED → COMPLETED
        → REJECTED
        → CANCELLED
        → NO_SHOW
```

### time_slots

Manages available booking time slots for businesses.

```sql
CREATE TABLE time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  capacity INTEGER NOT NULL,
  available_seats INTEGER NOT NULL,
  price_modifier DECIMAL(5, 2) DEFAULT 1.00,
  is_blocked BOOLEAN DEFAULT FALSE,
  blocked_reason TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_timeslots_business (business_id),
  INDEX idx_timeslots_date (date),
  INDEX idx_timeslots_business_date (business_id, date),
  INDEX idx_timeslots_available (business_id, date, available_seats),
  CONSTRAINT unique_business_slot UNIQUE (business_id, date, start_time)
);
```

**Automatic Time Slot Generation:**
Time slots are automatically generated based on business hours with 30-minute intervals.

### reviews

Stores customer reviews and ratings.

```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255),
  comment TEXT,
  photos TEXT[],
  helpful_count INTEGER DEFAULT 0,
  response_text TEXT,
  response_by UUID REFERENCES users(id),
  response_at TIMESTAMP,
  verified_booking BOOLEAN DEFAULT FALSE,
  flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_reviews_user (user_id),
  INDEX idx_reviews_business (business_id),
  INDEX idx_reviews_rating (rating),
  INDEX idx_reviews_created (created_at),
  CONSTRAINT unique_user_booking_review UNIQUE (user_id, booking_id)
);
```

### payments

Tracks payment transactions.

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  payment_method VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN (
    'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'
  )),
  stripe_payment_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  refund_amount DECIMAL(10, 2) DEFAULT 0.00,
  refund_reason TEXT,
  payment_metadata JSONB DEFAULT '{}',
  paid_at TIMESTAMP,
  refunded_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_payments_booking (booking_id),
  INDEX idx_payments_status (status),
  INDEX idx_payments_stripe (stripe_payment_id)
);
```

### favorites

User's saved favorite restaurants.

```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_user_business_favorite UNIQUE (user_id, business_id),
  INDEX idx_favorites_user (user_id)
);
```

### notifications

Notification queue and history.

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  channel VARCHAR(50) NOT NULL CHECK (channel IN ('EMAIL', 'SMS', 'PUSH', 'IN_APP')),
  subject VARCHAR(255),
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  read BOOLEAN DEFAULT FALSE,
  sent BOOLEAN DEFAULT FALSE,
  sent_at TIMESTAMP,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_read (read),
  INDEX idx_notifications_type (type)
);
```

### refresh_tokens

JWT refresh token storage.

```sql
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  revoked BOOLEAN DEFAULT FALSE,
  revoked_at TIMESTAMP,
  
  INDEX idx_refresh_tokens_user (user_id),
  INDEX idx_refresh_tokens_token (token),
  INDEX idx_refresh_tokens_expires (expires_at)
);
```

## Database Indexes Strategy

### Primary Indexes
- All primary keys are indexed automatically
- Foreign keys are indexed for join performance

### Composite Indexes
```sql
-- Bookings by business and date range
CREATE INDEX idx_bookings_business_date ON bookings(business_id, booking_date, booking_time);

-- Time slots availability lookup
CREATE INDEX idx_timeslots_availability ON time_slots(business_id, date, available_seats) 
  WHERE available_seats > 0;

-- Reviews by business and rating
CREATE INDEX idx_reviews_business_rating ON reviews(business_id, rating DESC, created_at DESC);
```

### Full-Text Search Indexes
```sql
-- Business search
CREATE INDEX idx_businesses_fulltext ON businesses 
  USING GIN (to_tsvector('english', name || ' ' || description || ' ' || array_to_string(cuisine_types, ' ')));
```

### Spatial Indexes
```sql
-- Geographic search (requires PostGIS extension)
CREATE EXTENSION IF NOT EXISTS postgis;
ALTER TABLE businesses ADD COLUMN location GEOGRAPHY(POINT, 4326);
CREATE INDEX idx_businesses_location_geo ON businesses USING GIST(location);
```

## Common Queries

### Find Available Time Slots

```sql
SELECT ts.*, b.name as business_name
FROM time_slots ts
JOIN businesses b ON ts.business_id = b.id
WHERE ts.business_id = $1
  AND ts.date = $2
  AND ts.available_seats >= $3
  AND ts.is_blocked = FALSE
ORDER BY ts.start_time;
```

### Find Restaurants on Map

```sql
SELECT 
  b.*,
  (6371 * acos(cos(radians($1)) * cos(radians(latitude)) * 
   cos(radians(longitude) - radians($2)) + sin(radians($1)) * 
   sin(radians(latitude)))) AS distance
FROM businesses b
WHERE b.status = 'APPROVED'
  AND b.deleted_at IS NULL
HAVING distance < $3
ORDER BY distance
LIMIT 50;
```

### Get Business with Availability

```sql
SELECT 
  b.*,
  COUNT(DISTINCT ts.id) FILTER (WHERE ts.available_seats > 0) as available_slots_count
FROM businesses b
LEFT JOIN time_slots ts ON b.id = ts.business_id 
  AND ts.date = $1
  AND ts.is_blocked = FALSE
WHERE b.status = 'APPROVED'
GROUP BY b.id
HAVING COUNT(DISTINCT ts.id) FILTER (WHERE ts.available_seats > 0) > 0;
```

### User Booking History

```sql
SELECT 
  bk.*,
  b.name as business_name,
  b.address,
  b.phone,
  p.amount as payment_amount,
  p.status as payment_status
FROM bookings bk
JOIN businesses b ON bk.business_id = b.id
LEFT JOIN payments p ON bk.id = p.booking_id
WHERE bk.user_id = $1
ORDER BY bk.booking_date DESC, bk.booking_time DESC
LIMIT 20;
```

## Database Migrations

### Migration Files Structure
```
backend/prisma/migrations/
├── 20260101000001_init/
│   └── migration.sql
├── 20260102000002_add_reviews/
│   └── migration.sql
└── migration_lock.toml
```

### Sample Migration (Initial Schema)

```sql
-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'BUSINESS_OWNER', 'ADMIN');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED');
CREATE TYPE "BusinessStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- Continue with table creation...
```

## Performance Optimization

### Query Optimization Tips

1. **Use Indexes**: Always index foreign keys and frequently queried columns
2. **Limit Results**: Use LIMIT and OFFSET for pagination
3. **Avoid N+1 Queries**: Use JOINs or eager loading
4. **Use Connection Pooling**: Configure Prisma connection pool
5. **Cache Results**: Cache frequently accessed data in Redis

### Database Configuration

```sql
-- PostgreSQL Configuration (postgresql.conf)
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 4GB
```

## Backup and Restore

### Automated Backup Script

```bash
#!/bin/bash
# backup.sh
pg_dump -U postgres -d restaurant_booking -F c -f backup_$(date +%Y%m%d_%H%M%S).dump
```

### Restore from Backup

```bash
pg_restore -U postgres -d restaurant_booking -c backup_20260703_120000.dump
```

## Data Retention Policy

- **Active Bookings**: Retained indefinitely
- **Completed Bookings**: Retained for 2 years
- **Cancelled Bookings**: Retained for 1 year
- **User Data**: Retained until account deletion + 30 days
- **Logs**: Retained for 90 days
- **Audit Trail**: Retained for 7 years (compliance)
