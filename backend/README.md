# TaskFlow — Enterprise Todo Management Application

A production-grade, full-stack task management application built with NestJS, React, TypeScript, and MySQL.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)              │
│  TanStack Query  │  Zustand  │  React Hook Form + Zod  │
│  TailwindCSS     │  Lucide Icons  │                     │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────▼──────────────────────────────────┐
│                    Backend (NestJS)                     │
│  Passport JWT  │  Prisma ORM  │  Swagger  │  Throttler │
│  Clean Architecture  │  Repository Pattern             │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                    MySQL Database                       │
│  Users  │  Todos  │  Categories  │  Refresh Tokens      │
└─────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS, TypeScript, Passport.js, JWT, bcrypt |
| Database | MySQL 8.0, Prisma ORM |
| Frontend | React 19, TypeScript, Vite |
| Styling | TailwindCSS v4, CSS Custom Properties |
| State | TanStack Query, Zustand |
| Forms | React Hook Form, Zod |
| Validation | class-validator, class-transformer |
| API Docs | Swagger / OpenAPI |
| Auth | JWT Access + Refresh Tokens |
| Containerization | Docker, docker-compose |

## Features

### Authentication
- User registration with validation
- JWT access + refresh token pair
- Automatic token refresh via interceptor
- Route protection (frontend + backend)

### Task Management
- CRUD operations with soft delete
- Priority levels (Low, Medium, High)
- Category organization
- Due date tracking
- Bulk actions (complete, delete)
- Search, filter, sort, pagination
- Restore deleted tasks

### Dashboard
- Completion rate tracking
- Recent tasks overview
- Quick task creation

### UI/UX
- Premium SaaS design language
- Dark + light theme with toggle
- Responsive layout (mobile + desktop)
- Collapsible sidebar navigation
- Skeleton loading states
- Toast notifications
- Empty states with guidance
- Error states with retry
- Keyboard accessible (WCAG AA)

## Quick Start

### Prerequisites

- Node.js >= 20
- npm >= 10
- MySQL 8.0

### 1. Clone & Install

```bash
git clone <repository-url>
cd todo-app

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### 2. Environment Variables

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Database Setup

```bash
# Using local MySQL (ensure MySQL is running)
npx prisma migrate dev --name init
```

### 4. Start Development

```bash
# Terminal 1: Backend
npm run start:dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Swagger Docs**: http://localhost:3001/api/docs

## Project Structure

```
todo-app/
├── prisma/                  # Prisma schema, migrations
├── src/                     # Backend NestJS source
│   ├── common/              # Decorators, guards, filters, interceptors
│   ├── config/              # Database, env, swagger config
│   ├── modules/             # Feature modules
│   │   ├── auth/            # Authentication (login, register, JWT)
│   │   ├── users/           # User management
│   │   ├── todos/           # Todo CRUD + advanced features
│   │   └── categories/      # Category management
│   └── shared/              # DTOs, interfaces, types
├── frontend/                # React frontend
│   └── src/
│       ├── components/      # UI components, layouts
│       ├── pages/           # Page components
│       ├── services/        # API client (axios)
│       ├── hooks/           # TanStack Query hooks
│       ├── store/           # Zustand stores
│       ├── lib/             # Utilities
│       └── types/           # TypeScript types
```

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh tokens |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/profile | Get current user |

### Todos
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/todos | List todos (paginated, searchable, filterable) |
| POST | /api/todos | Create todo |
| GET | /api/todos/:id | Get todo |
| PATCH | /api/todos/:id | Update todo |
| DELETE | /api/todos/:id | Soft delete |
| POST | /api/todos/:id/restore | Restore deleted |
| POST | /api/todos/bulk/action | Bulk update |
| POST | /api/todos/bulk/delete | Bulk delete |
| GET | /api/todos/deleted | Get deleted todos |

### Categories
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/categories | List categories |
| POST | /api/categories | Create category |
| GET | /api/categories/:id | Get category |
| PATCH | /api/categories/:id | Update category |
| DELETE | /api/categories/:id | Delete category |

### Backend

```bash
# Unit tests
npm test

# Test coverage
npm run test:cov
```

## Deployment

### Production Build

```bash
# Backend
npm run build

# Frontend
cd frontend && npm run build
```

## Design System

The application implements a custom design system with:

- **Colors**: Pink coral primary (`#e84a74`), pure black + charcoal dark mode, light theme toggle
- **Typography**: Inter + system fonts
- **Spacing**: 4px base scale
- **Radius**: xs (4px) through 2xl (20px)
- **Components**: 15 reusable UI components
- **Themes**: Dark (default) and light via CSS custom properties + `data-theme` attribute

## Design Principles

Applied from the [Impeccable](https://github.com/pbakaus/impeccable) design language:
- Tinted neutrals (no pure gray/black)
- OKLCH color harmony
- Purposeful white space
- Strong visual hierarchy
- No generic card-in-card patterns

From [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill):
- Industry-specific design patterns
- Bento grid layouts
- Soft UI evolution style

From [Taste Skill](https://github.com/Leonxlnx/taste-skill):
- Anti-slop frontend principles
- Premium SaaS aesthetic
- High visual variance with restraint

## License

MIT
