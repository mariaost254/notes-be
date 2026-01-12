# QuickNotes - Mini SaaS Application

A scalable note-taking application built with Node.js, Express, TypeScript, PostgreSQL, and Redis.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         NGINX                                │
│                    (Load Balancer)                          │
│                      Port 80                                │
└─────────────────────┬───────────────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│    API-1        │     │    API-2        │
│  (Express.js)   │     │  (Express.js)   │
│   Port 3000     │     │   Port 3000     │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └───────────┬───────────┘
                     │
        ┌────────────┴────────────┐
        ▼                         ▼
┌─────────────────┐     ┌─────────────────┐
│   PostgreSQL    │     │     Redis       │
│   (Database)    │     │    (Cache)      │
│   Port 5432     │     │   Port 6379     │
└─────────────────┘     └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)

### Setup

```bash
# Clone and navigate to project
cd notes-be

# Copy environment file
cp .env.example .env

# Start all services
./setup.sh
```

## 📚 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Notes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/notes` | Get all notes | Yes |
| GET | `/api/notes?tags=tag1,tag2` | Filter by tags | Yes |
| GET | `/api/notes/:id` | Get single note | Yes |
| POST | `/api/notes` | Create note | Yes |
| PUT | `/api/notes/:id` | Update note | Yes |
| DELETE | `/api/notes/:id` | Delete note | Yes |
| GET | `/api/notes/tags` | Get all user tags | Yes |
| GET | `/api/notes/search?q=term` | Search notes | Yes |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/metrics` | Prometheus metrics |

## 📝 API Usage Examples

### Register User
```bash
curl -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### Login
```bash
curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### Create Note
```bash
curl -X POST http://localhost/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title": "My Note", "content": "Note content", "tags": ["work", "important"]}'
```

### Get Notes with Tag Filter
```bash
curl http://localhost/api/notes?tags=work \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3000 |
| `DB_HOST` | PostgreSQL host | postgres |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | postgres |
| `DB_NAME` | Database name | quicknotes |
| `REDIS_HOST` | Redis host | redis |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_EXPIRES_IN` | Token expiration | 24h |
| `CACHE_TTL` | Redis cache TTL (seconds) | 300 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |


## 🔄 Scalability Features

### Load Balancing
- NGINX 

### Health Check
```bash
curl http://localhost/health
```

### Prometheus Metrics
```bash
curl http://localhost/metrics
```

## 🔀 Tradeoffs & Decisions

### Backend
- **Choice**: Express with TypeScript

### Load Balancer
- **Choice**: NGINX
