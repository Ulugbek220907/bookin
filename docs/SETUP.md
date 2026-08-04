# Setup Guide

Complete guide to set up the Restaurant Booking Platform locally.

## Prerequisites

### Required Software

- **Node.js**: Version 18 or higher
- **PostgreSQL**: Version 14 or higher
- **Redis**: Version 7 or higher
- **Docker**: (Optional but recommended)
- **Git**: Latest version

### Optional Software

- **VS Code**: Recommended IDE
- **Postman**: For API testing
- **DBeaver** or **pgAdmin**: For database management

## Step 1: Clone the Repository

```bash
git clone <repository-url>
cd restaurant-booking-platform
```

## Step 2: Environment Variables

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp ../.env.example .env
```

Edit `.env` and fill in the required values:

```env
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/restaurant_booking

# Redis
REDIS_URL=redis://localhost:6379

# JWT Secrets (generate strong secrets)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars

# Google Maps API Key
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Stripe Keys
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key

# SendGrid API Key
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend` directory:

```bash
cd ../frontend
cp ../.env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_your-stripe-public-key
```

## Step 3: Database Setup

### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Verify services are running
docker-compose ps
```

### Option B: Local Installation

#### PostgreSQL Setup

```bash
# Install PostgreSQL (Ubuntu/Debian)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres psql
CREATE DATABASE restaurant_booking;
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE restaurant_booking TO postgres;
\q
```

#### Redis Setup

```bash
# Install Redis (Ubuntu/Debian)
sudo apt install redis-server

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Verify Redis is running
redis-cli ping
# Should return: PONG
```

## Step 4: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma Client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed

# Start development server
npm run dev
```

The backend API should now be running at `http://localhost:5000`

### Verify Backend

```bash
# Check health endpoint
curl http://localhost:5000/health

# Should return:
# {"success":true,"message":"Server is healthy","timestamp":"..."}
```

## Step 5: Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend should now be running at `http://localhost:3000`

## Step 6: Mobile App Setup (Optional)

```bash
cd ../mobile

# Install dependencies
npm install

# Start Expo development server
npm start

# Follow instructions to run on:
# - iOS Simulator (Mac only)
# - Android Emulator
# - Physical device with Expo Go app
```

## Step 7: Verify Installation

### Test Backend API

```bash
# Register a new customer
curl -X POST http://localhost:5000/api/v1/auth/register/customer \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Access Frontend

1. Open browser: `http://localhost:3000`
2. You should see the map view with restaurants
3. Try searching and filtering

### Access API Documentation

- Swagger UI: `http://localhost:5000/api-docs`

### Access Database Management

```bash
# Prisma Studio (Visual Database Browser)
cd backend
npm run db:studio
```

Opens at `http://localhost:5555`

### Database Management (Adminer)

```bash
# Start Adminer (if using Docker Compose)
docker-compose up -d adminer
```

Access at `http://localhost:8080`

- System: PostgreSQL
- Server: postgres
- Username: postgres
- Password: password
- Database: restaurant_booking

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### Database Connection Error

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -h localhost -U postgres -d restaurant_booking
```

### Redis Connection Error

```bash
# Check if Redis is running
redis-cli ping

# Check Redis service
sudo systemctl status redis-server
```

### Prisma Migration Error

```bash
# Reset database (WARNING: Deletes all data)
cd backend
npx prisma migrate reset

# Then run migrations again
npm run db:migrate
```

### Node Modules Issues

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## Development Tools

### VS Code Extensions

Install these recommended extensions:

- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Prisma**: Prisma schema support
- **Thunder Client**: API testing
- **GitLens**: Git integration

### Database Tools

```bash
# View database schema
cd backend
npx prisma studio

# Generate ERD diagram
npx prisma generate --data-proxy
```

### Running Tests

```bash
# Backend tests
cd backend
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # With coverage

# Frontend tests
cd frontend
npm test
```

## Next Steps

After successful setup:

1. **Read the Architecture Documentation**: [ARCHITECTURE.md](./ARCHITECTURE.md)
2. **Review API Documentation**: [API_DOCS.md](./API_DOCS.md)
3. **Understand Database Schema**: [DATABASE.md](./DATABASE.md)
4. **Set up external APIs**:
   - Google Maps API key
   - Stripe account (for payments)
   - SendGrid account (for emails)

## Production Deployment

For production deployment, see [DEPLOYMENT.md](./DEPLOYMENT.md)

## Getting Help

- **Issues**: Check existing issues or create a new one
- **Documentation**: Review all docs in the `/docs` folder
- **API Testing**: Use Swagger UI at `/api-docs`
- **Database**: Use Prisma Studio for visual inspection

## Common Development Tasks

### Add a New API Endpoint

1. Create service in `backend/src/services/`
2. Create controller in `backend/src/controllers/`
3. Add route in `backend/src/routes/`
4. Update Swagger documentation

### Add a New Database Table

1. Update `backend/prisma/schema.prisma`
2. Run `npm run db:migrate`
3. Update seed file if needed

### Add a New Frontend Page

1. Create page in `frontend/src/app/`
2. Add necessary components
3. Update navigation if needed

### Environment-Specific Configuration

```bash
# Development
NODE_ENV=development npm run dev

# Production
NODE_ENV=production npm start
```

## Security Checklist

Before deploying:

- [ ] Change all default passwords
- [ ] Use strong JWT secrets
- [ ] Enable HTTPS/TLS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable logging and monitoring
- [ ] Review environment variables
- [ ] Set up backup strategy
