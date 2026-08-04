# API Documentation

## Base URL

- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://api.restaurantbooking.com/api/v1`

## Authentication

All authenticated endpoints require a JWT access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {...}
  }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [...],
  "metadata": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid request data |
| UNAUTHORIZED | 401 | Authentication required |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict |
| BOOKING_CONFLICT | 409 | Time slot already booked |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |

---

## Authentication Endpoints

### Register Customer

```http
POST /auth/register/customer
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "preferences": {
    "dietaryRestrictions": ["vegetarian"],
    "allergies": ["nuts"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "role": "CUSTOMER",
      "firstName": "John",
      "lastName": "Doe"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Register Business Owner

```http
POST /auth/register/business
```

**Request Body:**
```json
{
  "email": "owner@restaurant.com",
  "password": "SecurePass123!",
  "firstName": "Maria",
  "lastName": "Rossi",
  "phone": "+1234567890",
  "businessInfo": {
    "name": "Bella Italia Pizzeria",
    "category": "restaurant",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10001",
    "phone": "+1234567891",
    "cuisineTypes": ["Italian", "Pizza"],
    "seatingCapacity": 50,
    "priceRange": "$$"
  }
}
```

### Login

```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "john@example.com",
      "role": "CUSTOMER",
      "firstName": "John",
      "lastName": "Doe"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Refresh Token

```http
POST /auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Logout

```http
POST /auth/logout
```

**Headers:** `Authorization: Bearer <token>`

### Request Password Reset

```http
POST /auth/password-reset/request
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

### Reset Password

```http
POST /auth/password-reset/confirm
```

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!"
}
```

---

## Restaurant/Business Endpoints

### Get Restaurants on Map

```http
GET /restaurants/map
```

**Query Parameters:**
- `lat` (required): Latitude
- `lng` (required): Longitude
- `radius`: Radius in km (default: 10)
- `category`: Filter by category
- `cuisineTypes`: Comma-separated cuisine types
- `priceRange`: Price range ($, $$, $$$, $$$$)
- `minRating`: Minimum rating (1-5)
- `date`: Date for availability check (YYYY-MM-DD)
- `time`: Time for availability check (HH:MM)
- `guests`: Number of guests

**Example:**
```
GET /restaurants/map?lat=40.7128&lng=-74.0060&radius=5&cuisineTypes=Italian,Pizza&priceRange=$$&date=2026-07-15&guests=4
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Bella Italia Pizzeria",
      "slug": "bella-italia-pizzeria",
      "category": "restaurant",
      "cuisineTypes": ["Italian", "Pizza"],
      "address": "123 Main St, New York, NY 10001",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "phone": "+1234567891",
      "priceRange": "$$",
      "averageRating": 4.5,
      "totalReviews": 128,
      "logoUrl": "https://cdn.example.com/logo.jpg",
      "coverImageUrl": "https://cdn.example.com/cover.jpg",
      "distance": 2.3,
      "availableSlots": 8,
      "isOpen": true
    }
  ]
}
```

### Search Restaurants

```http
GET /restaurants/search
```

**Query Parameters:**
- `q`: Search query (name, description)
- `category`: Filter by category
- `cuisineTypes`: Comma-separated cuisine types
- `city`: City name
- `priceRange`: Price range
- `minRating`: Minimum rating
- `sortBy`: Sort field (distance, rating, name)
- `sortOrder`: asc or desc
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

**Response:** Paginated list of businesses

### Get Restaurant Details

```http
GET /restaurants/:id
```

or

```http
GET /restaurants/slug/:slug
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Bella Italia Pizzeria",
    "slug": "bella-italia-pizzeria",
    "description": "Authentic Italian cuisine...",
    "category": "restaurant",
    "cuisineTypes": ["Italian", "Pizza"],
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10001",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "phone": "+1234567891",
    "email": "info@bellaitalia.com",
    "website": "https://bellaitalia.com",
    "logoUrl": "https://cdn.example.com/logo.jpg",
    "coverImageUrl": "https://cdn.example.com/cover.jpg",
    "photos": [
      "https://cdn.example.com/photo1.jpg",
      "https://cdn.example.com/photo2.jpg"
    ],
    "businessHours": {
      "monday": { "open": "09:00", "close": "22:00", "closed": false },
      "tuesday": { "open": "09:00", "close": "22:00", "closed": false }
    },
    "seatingCapacity": 50,
    "priceRange": "$$",
    "averageRating": 4.5,
    "totalReviews": 128,
    "verified": true,
    "featured": false,
    "settings": {
      "bookingAdvanceDays": 60,
      "cancellationHours": 24,
      "defaultBookingDuration": 90
    }
  }
}
```

### Get Available Time Slots

```http
GET /restaurants/:id/time-slots
```

**Query Parameters:**
- `date` (required): Date (YYYY-MM-DD)
- `guests` (required): Number of guests

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "startTime": "12:00",
      "endTime": "13:30",
      "availableSeats": 25,
      "capacity": 50,
      "priceModifier": 1.0
    },
    {
      "id": "uuid",
      "startTime": "13:30",
      "endTime": "15:00",
      "availableSeats": 30,
      "capacity": 50,
      "priceModifier": 1.0
    }
  ]
}
```

---

## Booking Endpoints

### Create Booking

```http
POST /bookings
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "businessId": "uuid",
  "date": "2026-07-15",
  "time": "19:00",
  "numberOfGuests": 4,
  "specialRequests": "Window seat if possible, celebrating anniversary",
  "contactPhone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "referenceNumber": "BK-20260715-A1B2",
    "businessId": "uuid",
    "businessName": "Bella Italia Pizzeria",
    "userId": "uuid",
    "date": "2026-07-15",
    "time": "19:00",
    "numberOfGuests": 4,
    "duration": 90,
    "status": "PENDING",
    "specialRequests": "Window seat if possible",
    "createdAt": "2026-07-03T10:30:00Z"
  },
  "message": "Booking created successfully. Awaiting confirmation."
}
```

### Get My Bookings

```http
GET /bookings
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status`: Filter by status (PENDING, CONFIRMED, CANCELLED, etc.)
- `type`: upcoming or past
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "referenceNumber": "BK-20260715-A1B2",
      "business": {
        "id": "uuid",
        "name": "Bella Italia Pizzeria",
        "address": "123 Main St",
        "phone": "+1234567891",
        "logoUrl": "https://cdn.example.com/logo.jpg"
      },
      "date": "2026-07-15",
      "time": "19:00",
      "numberOfGuests": 4,
      "status": "CONFIRMED",
      "specialRequests": "Window seat",
      "createdAt": "2026-07-03T10:30:00Z"
    }
  ],
  "metadata": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "totalPages": 1
  }
}
```

### Get Booking Details

```http
GET /bookings/:id
```

**Headers:** `Authorization: Bearer <token>`

### Update Booking

```http
PATCH /bookings/:id
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "date": "2026-07-16",
  "time": "20:00",
  "numberOfGuests": 6,
  "specialRequests": "Updated request"
}
```

### Cancel Booking

```http
DELETE /bookings/:id
```

**Headers:** `Authorization: Bearer <token>`

**Request Body (optional):**
```json
{
  "cancellationReason": "Change of plans"
}
```

---

## Review Endpoints

### Get Business Reviews

```http
GET /restaurants/:id/reviews
```

**Query Parameters:**
- `rating`: Filter by rating (1-5)
- `verified`: Filter verified bookings (true/false)
- `sortBy`: rating, date
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user": {
        "firstName": "John",
        "lastName": "D.",
        "avatar": "https://cdn.example.com/avatar.jpg"
      },
      "rating": 5,
      "title": "Amazing experience!",
      "comment": "The food was excellent and service was outstanding...",
      "photos": ["https://cdn.example.com/review1.jpg"],
      "verifiedBooking": true,
      "helpfulCount": 12,
      "response": {
        "text": "Thank you for your kind words!",
        "respondedAt": "2026-07-02T15:00:00Z"
      },
      "createdAt": "2026-07-01T20:30:00Z"
    }
  ],
  "metadata": {
    "page": 1,
    "limit": 10,
    "total": 128,
    "totalPages": 13,
    "averageRating": 4.5,
    "ratingDistribution": {
      "5": 80,
      "4": 30,
      "3": 10,
      "2": 5,
      "1": 3
    }
  }
}
```

### Create Review

```http
POST /reviews
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "businessId": "uuid",
  "bookingId": "uuid",
  "rating": 5,
  "title": "Amazing experience!",
  "comment": "The food was excellent...",
  "photos": ["base64_encoded_image"]
}
```

### Update Review

```http
PATCH /reviews/:id
```

**Headers:** `Authorization: Bearer <token>`

### Delete Review

```http
DELETE /reviews/:id
```

**Headers:** `Authorization: Bearer <token>`

### Mark Review as Helpful

```http
POST /reviews/:id/helpful
```

**Headers:** `Authorization: Bearer <token>`

---

## Favorite Endpoints

### Get My Favorites

```http
GET /users/favorites
```

**Headers:** `Authorization: Bearer <token>`

### Add to Favorites

```http
POST /users/favorites/:businessId
```

**Headers:** `Authorization: Bearer <token>`

### Remove from Favorites

```http
DELETE /users/favorites/:businessId
```

**Headers:** `Authorization: Bearer <token>`

---

## Business Owner Endpoints

### Get Business Profile

```http
GET /businesses/profile
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

### Update Business Profile

```http
PATCH /businesses/profile
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Request Body:**
```json
{
  "description": "Updated description",
  "phone": "+1234567891",
  "businessHours": {
    "monday": { "open": "09:00", "close": "22:00", "closed": false }
  },
  "cuisineTypes": ["Italian", "Pizza", "Pasta"],
  "settings": {
    "autoAcceptBookings": true,
    "cancellationHours": 48
  }
}
```

### Upload Business Photos

```http
POST /businesses/photos
```

**Headers:** 
- `Authorization: Bearer <token>` (Business Owner)
- `Content-Type: multipart/form-data`

**Form Data:**
- `photos`: Multiple image files
- `type`: logo, cover, or gallery

### Get Business Bookings

```http
GET /businesses/bookings
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Query Parameters:**
- `status`: Filter by status
- `date`: Specific date (YYYY-MM-DD)
- `startDate`: Date range start
- `endDate`: Date range end
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "referenceNumber": "BK-20260715-A1B2",
      "customer": {
        "firstName": "John",
        "lastName": "Doe",
        "phone": "+1234567890",
        "email": "john@example.com"
      },
      "date": "2026-07-15",
      "time": "19:00",
      "numberOfGuests": 4,
      "status": "PENDING",
      "specialRequests": "Window seat",
      "createdAt": "2026-07-03T10:30:00Z"
    }
  ],
  "metadata": {
    "page": 1,
    "limit": 20,
    "total": 45
  }
}
```

### Update Booking Status

```http
PATCH /businesses/bookings/:id
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Request Body:**
```json
{
  "status": "CONFIRMED",
  "tableNumber": "A12",
  "notes": "VIP customer"
}
```

### Manage Time Slots

```http
POST /businesses/time-slots
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Request Body:**
```json
{
  "date": "2026-07-15",
  "startTime": "12:00",
  "endTime": "13:30",
  "capacity": 50,
  "priceModifier": 1.0
}
```

### Block Time Slot

```http
PATCH /businesses/time-slots/:id/block
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Request Body:**
```json
{
  "reason": "Private event"
}
```

### Get Business Analytics

```http
GET /businesses/analytics
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Query Parameters:**
- `startDate`: Date range start (YYYY-MM-DD)
- `endDate`: Date range end (YYYY-MM-DD)
- `period`: day, week, month, year

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalBookings": 150,
      "confirmedBookings": 120,
      "cancelledBookings": 15,
      "noShows": 5,
      "totalRevenue": 12500.00,
      "averageBookingValue": 104.17,
      "occupancyRate": 75.5,
      "newReviews": 8,
      "averageRating": 4.5
    },
    "bookingsByDay": [
      { "date": "2026-07-01", "count": 12, "revenue": 1200.00 },
      { "date": "2026-07-02", "count": 15, "revenue": 1500.00 }
    ],
    "popularTimeSlots": [
      { "time": "19:00", "bookings": 45 },
      { "time": "20:00", "bookings": 38 }
    ],
    "recentReviews": [...]
  }
}
```

### Respond to Review

```http
POST /businesses/reviews/:id/response
```

**Headers:** `Authorization: Bearer <token>` (Business Owner)

**Request Body:**
```json
{
  "responseText": "Thank you for your feedback!"
}
```

---

## Admin Endpoints

### Get All Businesses

```http
GET /admin/businesses
```

**Headers:** `Authorization: Bearer <token>` (Admin)

**Query Parameters:**
- `status`: PENDING, APPROVED, REJECTED, SUSPENDED
- `verified`: true/false
- `page`: Page number
- `limit`: Items per page

### Verify Business

```http
PATCH /admin/businesses/:id/verify
```

**Headers:** `Authorization: Bearer <token>` (Admin)

**Request Body:**
```json
{
  "status": "APPROVED",
  "notes": "All documents verified"
}
```

### Get Platform Analytics

```http
GET /admin/analytics
```

**Headers:** `Authorization: Bearer <token>` (Admin)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 10500,
    "totalBusinesses": 450,
    "totalBookings": 25000,
    "totalRevenue": 500000.00,
    "activeUsers": 3200,
    "newUsers": 150,
    "newBusinesses": 12,
    "bookingsToday": 320,
    "platformCommission": 75000.00
  }
}
```

### Get All Payments

```http
GET /admin/payments
```

**Headers:** `Authorization: Bearer <token>` (Admin)

---

## User Profile Endpoints

### Get My Profile

```http
GET /users/profile
```

**Headers:** `Authorization: Bearer <token>`

### Update Profile

```http
PATCH /users/profile
```

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "preferences": {
    "dietaryRestrictions": ["vegetarian", "gluten-free"],
    "allergies": ["nuts"]
  }
}
```

### Upload Avatar

```http
POST /users/avatar
```

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

---

## Rate Limiting

- **Anonymous requests**: 100 requests per 15 minutes
- **Authenticated requests**: 1000 requests per 15 minutes
- **Admin requests**: 5000 requests per 15 minutes

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1625155200
```

## Webhooks

### Stripe Payment Webhook

```http
POST /webhooks/stripe
```

**Events:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

### Example Usage (JavaScript)

```javascript
// Login
const response = await fetch('http://localhost:5000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'password123'
  })
});
const { data } = await response.json();
const { accessToken } = data;

// Create booking
const booking = await fetch('http://localhost:5000/api/v1/bookings', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${accessToken}`
  },
  body: JSON.stringify({
    businessId: 'uuid',
    date: '2026-07-15',
    time: '19:00',
    numberOfGuests: 4
  })
});
```
