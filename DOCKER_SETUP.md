# Docker Setup Guide - Acquisitions API

This guide explains how to run the Acquisitions API using Docker with different configurations for **development** (using Neon Local) and **production** (using Neon Cloud).

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [Development Setup (Neon Local)](#development-setup-neon-local)
- [Production Setup (Neon Cloud)](#production-setup-neon-cloud)
- [Environment Variables](#environment-variables)
- [Database Migrations](#database-migrations)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- **Neon Account** - [Sign up at neon.tech](https://neon.tech)
- **Neon API Key** - [Generate from console](https://console.neon.tech/app/settings/api-keys)
- **Node.js** (v20+) - Only if running without Docker

---

## Architecture Overview

### Development Environment
```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Your App      │────────▶│   Neon Local     │────────▶│   Neon Cloud    │
│  (localhost)    │         │  Proxy Container │         │  (ephemeral     │
│                 │         │  (port 5432)     │         │   branches)     │
└─────────────────┘         └──────────────────┘         └─────────────────┘
```

- **Neon Local** acts as a proxy to Neon Cloud
- Automatically creates **ephemeral branches** on startup
- Automatically deletes branches on shutdown
- Perfect for testing without polluting your main database

### Production Environment
```
┌─────────────────┐                             ┌─────────────────┐
│   Your App      │────────────────────────────▶│   Neon Cloud    │
│  (Container)    │         Direct Connection   │  (Production    │
│                 │                             │   Branch)       │
└─────────────────┘                             └─────────────────┘
```

- Direct connection to Neon Cloud
- No proxy or local containers
- Uses production database URL

---

## Development Setup (Neon Local)

### Step 1: Configure Environment Variables

1. Copy the development environment template:
   ```bash
   cp .env.development .env.development.local
   ```

2. Edit `.env.development.local` with your Neon credentials:
   ```bash
   # Get these from https://console.neon.tech
   NEON_API_KEY=your_actual_api_key
   NEON_PROJECT_ID=your_actual_project_id
   PARENT_BRANCH_ID=br-main-123456  # Your main/default branch ID
   ```

3. **Find your Neon credentials:**
   - **API Key**: https://console.neon.tech/app/settings/api-keys
   - **Project ID**: https://console.neon.tech/app/projects (click your project → Settings)
   - **Parent Branch ID**: In your project dashboard, click on your main branch and copy the ID

### Step 2: Start Development Environment

```bash
# Navigate to project directory
cd /home/fredrick-mureti/devops/acquisitions

# Start both app and Neon Local proxy
docker-compose -f docker-compose.dev.yaml --env-file .env.development.local up --build
```

**What happens:**
1. 🔧 Neon Local proxy starts and connects to Neon Cloud
2. 🌿 A new ephemeral database branch is created from your parent branch
3. 🚀 Your application starts and connects to the ephemeral branch
4. 🔄 Code changes auto-reload (hot-reload enabled)

### Step 3: Verify Connection

```bash
# Check app health
curl http://localhost:3000/health

# Check Neon Local logs
docker logs acquisitions-neon-local

# Check app logs
docker logs acquisitions-app-dev
```

### Step 4: Run Database Migrations (Development)

```bash
# Option 1: Run migrations inside the container
docker exec -it acquisitions-app-dev npm run db:migrate

# Option 2: Access Drizzle Studio
docker exec -it acquisitions-app-dev npm run db:studio
```

### Step 5: Stop Development Environment

```bash
# Stop containers (ephemeral branch is automatically deleted)
docker-compose -f docker-compose.dev.yaml down

# Stop and remove volumes
docker-compose -f docker-compose.dev.yaml down -v
```

**Important:** When you stop the containers, the ephemeral branch is automatically deleted from Neon Cloud.

---

## Production Setup (Neon Cloud)

### Step 1: Get Production Database URL

1. Go to your [Neon Console](https://console.neon.tech)
2. Select your project
3. Choose your **production branch** (e.g., `main`)
4. Copy the connection string:
   ```
   postgres://user:password@ep-xyz-123.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2: Configure Production Environment

**Option A: Using environment file (for testing)**
```bash
cp .env.production .env.production.local
```

Edit `.env.production.local`:
```bash
DATABASE_URL=postgres://user:password@ep-xyz-123.us-east-2.aws.neon.tech/neondb?sslmode=require
NODE_ENV=production
PORT=3000
```

**Option B: Using environment variables (recommended)**
```bash
export DATABASE_URL="postgres://user:password@ep-xyz-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

### Step 3: Build and Run Production Container

```bash
# Build production image
docker-compose -f docker-compose.prod.yaml build

# Start production container
docker-compose -f docker-compose.prod.yaml up -d
```

### Step 4: Run Database Migrations (Production)

```bash
# Run migrations in production container
docker exec -it acquisitions-app-prod node --experimental-modules node_modules/.bin/drizzle-kit migrate
```

### Step 5: Verify Production Deployment

```bash
# Check health
curl http://localhost:3000/health

# Check logs
docker logs acquisitions-app-prod

# Monitor container
docker stats acquisitions-app-prod
```

### Step 6: Stop Production Container

```bash
docker-compose -f docker-compose.prod.yaml down
```

---

## Environment Variables

### Development (.env.development)

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment name | Yes | `development` |
| `PORT` | Application port | Yes | `3000` |
| `DATABASE_URL` | Neon Local connection string | Yes | `postgres://neon:npg@db:5432/neondb?sslmode=require` |
| `NEON_API_KEY` | Your Neon API key | Yes | `neon_api_abc123...` |
| `NEON_PROJECT_ID` | Your Neon project ID | Yes | `proj_abc123...` |
| `PARENT_BRANCH_ID` | Parent branch for ephemeral branches | Yes | `br-main-123456` |

### Production (.env.production)

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment name | Yes | `production` |
| `PORT` | Application port | Yes | `3000` |
| `DATABASE_URL` | Neon Cloud connection string | Yes | `postgres://user:pass@ep-xyz.neon.tech/db` |

---

## Database Migrations

### Development Workflow

```bash
# Generate migration files
docker exec -it acquisitions-app-dev npm run db:generate

# Apply migrations
docker exec -it acquisitions-app-dev npm run db:migrate

# Open Drizzle Studio (database GUI)
docker exec -it acquisitions-app-dev npm run db:studio
```

### Production Workflow

```bash
# Generate migrations locally first
npm run db:generate

# Commit migration files to git
git add drizzle/
git commit -m "Add database migrations"

# Deploy and run migrations
docker exec -it acquisitions-app-prod npm run db:migrate
```

---

## Troubleshooting

### Issue: "Cannot connect to Neon Local"

**Solution:**
```bash
# Check if Neon Local is running
docker ps | grep neon_local

# Check Neon Local logs
docker logs acquisitions-neon-local

# Verify API credentials
echo $NEON_API_KEY
echo $NEON_PROJECT_ID
```

### Issue: "Ephemeral branch not created"

**Solution:**
```bash
# Verify parent branch ID is correct
# Check Neon Console: https://console.neon.tech

# Restart with clean state
docker-compose -f docker-compose.dev.yaml down -v
docker-compose -f docker-compose.dev.yaml up --build
```

### Issue: "Connection refused in production"

**Solution:**
```bash
# Test connection string directly
docker run --rm postgres:15-alpine psql "$DATABASE_URL" -c "SELECT version();"

# Check if DATABASE_URL is set
docker exec acquisitions-app-prod env | grep DATABASE_URL

# Verify Neon Cloud is accessible
curl -I https://console.neon.tech
```

### Issue: "Port 5432 already in use"

**Solution:**
```bash
# Check what's using port 5432
sudo lsof -i :5432

# Option 1: Stop local PostgreSQL
sudo systemctl stop postgresql

# Option 2: Change port in docker-compose.dev.yaml
# Change: - '5433:5432'  # Map to different host port
```

### Issue: "Hot reload not working"

**Solution:**
```bash
# Ensure volumes are mounted correctly
docker inspect acquisitions-app-dev | grep -A 10 Mounts

# Restart with rebuild
docker-compose -f docker-compose.dev.yaml up --build --force-recreate
```

---

## Quick Reference

### Common Commands

```bash
# Development
docker-compose -f docker-compose.dev.yaml up          # Start dev environment
docker-compose -f docker-compose.dev.yaml down        # Stop dev environment
docker-compose -f docker-compose.dev.yaml logs -f app # Follow app logs

# Production
docker-compose -f docker-compose.prod.yaml up -d      # Start prod (detached)
docker-compose -f docker-compose.prod.yaml down       # Stop prod
docker-compose -f docker-compose.prod.yaml logs -f    # Follow logs

# Shell access
docker exec -it acquisitions-app-dev sh               # Development shell
docker exec -it acquisitions-app-prod sh              # Production shell

# Database access
docker exec -it acquisitions-neon-local psql -U neon  # Access Neon Local DB
```

---

## Security Best Practices

1. **Never commit `.env.development.local` or `.env.production.local`** to version control
2. Use **Docker secrets** or **vault services** for production credentials
3. Rotate **Neon API keys** regularly
4. Use **separate Neon projects** for dev/staging/prod
5. Enable **IP allowlist** in Neon Console for production branches
6. Review Neon **audit logs** periodically

---

## Additional Resources

- [Neon Documentation](https://neon.tech/docs)
- [Neon Local Guide](https://neon.com/docs/local/neon-local)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

---

## Support

For issues related to:
- **Neon Local/Cloud**: https://neon.tech/docs/introduction/support
- **Application bugs**: Create an issue in this repository
- **Docker**: https://docs.docker.com/get-help/
