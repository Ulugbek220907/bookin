# Complete Project Structure

```
restaurant-booking-platform/
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml                 # GitHub Actions CI/CD pipeline
│
├── backend/                           # Node.js/Express API
│   ├── prisma/
│   │   ├── migrations/               # Database migrations
│   │   ├── schema.prisma             # Database schema
│   │   └── seed.ts                   # Seed data
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── redis.ts              # Redis configuration
│   │   │   ├── queue.ts              # Bull queue configuration
│   │   │   └── swagger.ts            # Swagger/OpenAPI config
│   │   │
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── restaurant.controller.ts
│   │   │   ├── booking.controller.ts
│   │   │   ├── review.controller.ts
│   │   │   ├── business.controller.ts
│   │   │   └── admin.controller.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   ├── notFound.middleware.ts
│   │   │   └── rateLimiter.middleware.ts
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── restaurant.service.ts
│   │   │   ├── booking.service.ts
│   │   │   ├── review.service.ts
│   │   │   ├── payment.service.ts
│   │   │   ├── notification.service.ts
│   │   │   └── __tests__/
│   │   │       └── auth.service.test.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── restaurant.routes.ts
│   │   │   ├── booking.routes.ts
│   │   │   ├── review.routes.ts
│   │   │   ├── business.routes.ts
│   │   │   └── admin.routes.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── errors.ts             # Custom error classes
│   │   │   ├── logger.ts             # Winston logger
│   │   │   ├── validation.ts         # Validation helpers
│   │   │   └── helpers.ts            # Utility functions
│   │   │
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript types
│   │   │
│   │   └── server.ts                 # Express server entry point
│   │
│   ├── logs/                         # Application logs
│   ├── uploads/                      # File uploads directory
│   ├── .dockerignore
│   ├── .env.example
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── Dockerfile
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                         # Next.js Web Application
│   ├── public/
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── register/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── restaurants/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx      # Restaurant detail page
│   │   │   │   └── page.tsx          # Restaurants list
│   │   │   │
│   │   │   ├── bookings/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── customer/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── business/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── layout.tsx            # Root layout
│   │   │   ├── page.tsx              # Home page (map view)
│   │   │   └── globals.css
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                   # Shadcn UI components
│   │   │   │   ├── button.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   └── toaster.tsx
│   │   │   │
│   │   │   ├── map/
│   │   │   │   ├── map-view.tsx
│   │   │   │   ├── restaurant-marker.tsx
│   │   │   │   └── map-controls.tsx
│   │   │   │
│   │   │   ├── search/
│   │   │   │   ├── search-bar.tsx
│   │   │   │   └── search-results.tsx
│   │   │   │
│   │   │   ├── filters/
│   │   │   │   ├── filter-sidebar.tsx
│   │   │   │   └── filter-chips.tsx
│   │   │   │
│   │   │   ├── booking/
│   │   │   │   ├── booking-form.tsx
│   │   │   │   ├── time-slot-picker.tsx
│   │   │   │   └── booking-card.tsx
│   │   │   │
│   │   │   ├── restaurant/
│   │   │   │   ├── restaurant-card.tsx
│   │   │   │   ├── restaurant-detail.tsx
│   │   │   │   └── review-list.tsx
│   │   │   │
│   │   │   └── providers.tsx
│   │   │
│   │   ├── lib/
│   │   │   ├── api.ts                # API client
│   │   │   ├── utils.ts
│   │   │   └── constants.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useBookings.ts
│   │   │   └── useRestaurants.ts
│   │   │
│   │   ├── store/
│   │   │   ├── authStore.ts          # Zustand store
│   │   │   └── filterStore.ts
│   │   │
│   │   └── types/
│   │       └── index.ts
│   │
│   ├── .env.example
│   ├── .env.local
│   ├── .eslintrc.json
│   ├── Dockerfile
│   ├── next.config.js
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── mobile/                           # React Native Mobile App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── MapScreen.tsx
│   │   │   ├── RestaurantDetailScreen.tsx
│   │   │   ├── BookingsScreen.tsx
│   │   │   ├── ProfileScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── RestaurantCard.tsx
│   │   │   ├── BookingCard.tsx
│   │   │   └── MapMarker.tsx
│   │   │
│   │   ├── navigation/
│   │   │   └── AppNavigator.tsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── storage.ts
│   │   │
│   │   ├── hooks/
│   │   │   └── useLocation.ts
│   │   │
│   │   └── types/
│   │       └── index.ts
│   │
│   ├── .env.example
│   ├── App.tsx
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
│
├── infrastructure/
│   ├── kubernetes/
│   │   ├── namespace.yaml
│   │   ├── deployment-backend.yaml
│   │   ├── deployment-frontend.yaml
│   │   ├── service-backend.yaml
│   │   ├── service-frontend.yaml
│   │   ├── postgres-statefulset.yaml
│   │   ├── redis-deployment.yaml
│   │   ├── ingress.yaml
│   │   ├── configmap.yaml
│   │   ├── secrets.yaml
│   │   └── hpa.yaml                 # Horizontal Pod Autoscaler
│   │
│   ├── nginx/
│   │   ├── nginx.conf
│   │   ├── nginx.prod.conf
│   │   ├── conf.d/
│   │   └── ssl/                     # SSL certificates
│   │
│   ├── terraform/                   # Infrastructure as Code
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   ├── vpc.tf
│   │   ├── rds.tf
│   │   ├── elasticache.tf
│   │   └── ecs.tf
│   │
│   └── aws/
│       ├── task-definition.json
│       ├── ecs-service.json
│       └── cloudformation/
│
├── scripts/
│   ├── deploy.sh
│   ├── backup.sh
│   ├── restore.sh
│   ├── setup-dev.sh
│   └── seed-data.sh
│
├── docs/
│   ├── ARCHITECTURE.md              # System architecture
│   ├── API_DOCS.md                  # API documentation
│   ├── DATABASE.md                  # Database schema docs
│   ├── SETUP.md                     # Setup instructions
│   └── DEPLOYMENT.md                # Deployment guide
│
├── .env.example                     # Example environment variables
├── .gitignore
├── docker-compose.yml               # Development docker-compose
├── docker-compose.prod.yml          # Production docker-compose
├── LICENSE
├── README.md
└── PROJECT_STRUCTURE.md             # This file

```

## Key Directories Explained

### Backend (`/backend`)

**Purpose**: Node.js/Express REST API server

**Key Features**:
- JWT authentication with refresh tokens
- Prisma ORM for database operations
- Redis for caching and session management
- Bull queue for background jobs
- Comprehensive error handling
- Request validation with Zod
- Swagger API documentation

**Tech Stack**: Node.js, Express, TypeScript, Prisma, PostgreSQL, Redis

---

### Frontend (`/frontend`)

**Purpose**: Next.js 14 web application with server-side rendering

**Key Features**:
- Interactive Google Maps integration
- Real-time restaurant search and filtering
- Responsive design (mobile, tablet, desktop)
- Server components for better performance
- Client-side state management with Zustand
- API integration with React Query
- Shadcn UI component library

**Tech Stack**: Next.js 14, React 18, TypeScript, Tailwind CSS, Google Maps API

---

### Mobile (`/mobile`)

**Purpose**: React Native mobile application for iOS and Android

**Key Features**:
- Native map integration
- Push notifications
- Offline support
- Biometric authentication
- Deep linking

**Tech Stack**: React Native, Expo, TypeScript, React Navigation

---

### Infrastructure (`/infrastructure`)

**Purpose**: Deployment configurations and infrastructure as code

**Contains**:
- **Kubernetes manifests**: For container orchestration
- **Nginx configs**: Reverse proxy and load balancing
- **Terraform**: Infrastructure as Code for AWS
- **Docker**: Container definitions

---

### Documentation (`/docs`)

**Purpose**: Comprehensive project documentation

**Includes**:
- System architecture diagrams
- API endpoint documentation
- Database schema and relationships
- Setup and deployment guides
- Best practices and coding standards

---

## File Count Summary

- **Backend Files**: ~50 TypeScript files
- **Frontend Files**: ~80 TypeScript/TSX files
- **Mobile Files**: ~30 TypeScript/TSX files
- **Infrastructure**: ~25 YAML/Config files
- **Documentation**: 5 comprehensive MD files
- **Total Files**: ~200+ files

## Technologies Used

### Backend
- Node.js 18+
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- Bull (Job Queue)
- JWT
- Bcrypt
- Zod (Validation)
- Winston (Logging)
- Jest (Testing)

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Shadcn UI
- Google Maps API
- React Query (TanStack Query)
- Zustand
- Axios
- React Hook Form

### Mobile
- React Native
- Expo
- TypeScript
- React Navigation
- React Native Maps
- Async Storage

### Infrastructure
- Docker
- Kubernetes
- Nginx
- AWS (ECS, RDS, ElastiCache, S3, CloudFront)
- GitHub Actions
- Terraform

### External Services
- Google Maps API
- Stripe (Payments)
- SendGrid (Email)
- Twilio (SMS)
- Firebase (Push Notifications)

## Development Workflow

1. **Local Development**: Docker Compose
2. **Version Control**: Git with feature branches
3. **CI/CD**: GitHub Actions
4. **Testing**: Jest (Backend), React Testing Library (Frontend)
5. **Code Quality**: ESLint, Prettier, TypeScript
6. **API Documentation**: Swagger/OpenAPI
7. **Database Migrations**: Prisma Migrate
8. **Monitoring**: Prometheus, Grafana
9. **Logging**: Winston, ELK Stack

## Getting Started

See [SETUP.md](./docs/SETUP.md) for detailed setup instructions.

## Deployment

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for deployment guide.
