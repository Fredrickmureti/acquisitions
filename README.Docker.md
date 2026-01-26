# 🐳 Docker Setup - Quick Reference

This project is fully dockerized with separate configurations for development and production environments.

## 🚀 Quick Start

### Development (with Neon Local)

```bash
# Easy way - use the startup script
./start-dev.sh

# Manual way
cp .env.development .env.development.local
# Edit .env.development.local with your Neon credentials
docker-compose -f docker-compose.dev.yaml --env-file .env.development.local up --build
```

### Production (with Neon Cloud)

```bash
cp .env.production .env.production.local
# Edit .env.production.local with your Neon Cloud DATABASE_URL
docker-compose -f docker-compose.prod.yaml --env-file .env.production.local up -d
```

## 📚 Full Documentation

For detailed setup instructions, troubleshooting, and best practices, see **[DOCKER_SETUP.md](./DOCKER_SETUP.md)**

## 🏗️ Architecture

### Development
- **App**: Node.js application (hot-reload enabled)
- **Neon Local**: Proxy that creates ephemeral database branches
- **Connection**: `postgres://neon:npg@db:5432/neondb?sslmode=require`

### Production
- **App**: Optimized Node.js application
- **Database**: Direct connection to Neon Cloud
- **Connection**: Your production Neon Cloud URL

## 📁 File Structure

```
.
├── Dockerfile                    # Multi-stage build for dev & prod
├── docker-compose.dev.yaml       # Development with Neon Local
├── docker-compose.prod.yaml      # Production with Neon Cloud
├── .env.development              # Development template
├── .env.production               # Production template
├── .dockerignore                 # Files to exclude from builds
├── start-dev.sh                  # Quick start script
├── DOCKER_SETUP.md              # Full documentation
└── README.Docker.md             # This file
```

## 🔑 Required Environment Variables

### Development (.env.development.local)
```bash
NEON_API_KEY=your_api_key
NEON_PROJECT_ID=your_project_id
PARENT_BRANCH_ID=your_branch_id
```

### Production (.env.production.local)
```bash
DATABASE_URL=postgres://user:pass@ep-xyz.neon.tech/db
```

## 🎯 Key Benefits

✅ **Development**: 
- Ephemeral branches auto-created/deleted
- Hot reload for rapid development
- No manual database cleanup needed
- Isolated testing environment

✅ **Production**:
- Optimized Docker image
- Direct Neon Cloud connection
- Health checks and restart policies
- Resource limits configured

## 📖 Common Commands

```bash
# Development
./start-dev.sh                                                      # Quick start
docker-compose -f docker-compose.dev.yaml up                        # Start
docker-compose -f docker-compose.dev.yaml down                      # Stop
docker exec -it acquisitions-app-dev npm run db:migrate            # Migrations
docker exec -it acquisitions-app-dev npm run db:studio             # DB GUI

# Production
docker-compose -f docker-compose.prod.yaml up -d                   # Start
docker-compose -f docker-compose.prod.yaml down                    # Stop
docker-compose -f docker-compose.prod.yaml logs -f                 # Logs
docker exec -it acquisitions-app-prod npm run db:migrate          # Migrations
```

## 🔗 Resources

- [Full Setup Guide](./DOCKER_SETUP.md) - Comprehensive documentation
- [Neon Local Docs](https://neon.com/docs/local/neon-local) - Official Neon Local guide
- [Neon Console](https://console.neon.tech) - Get your credentials

## ⚠️ Important Notes

1. **Never commit** `.env.development.local` or `.env.production.local`
2. `.env` files are already in `.gitignore`
3. Template files (`.env.development`, `.env.production`) are safe to commit
4. Always use separate Neon projects for dev/staging/prod

## 🆘 Need Help?

See [DOCKER_SETUP.md](./DOCKER_SETUP.md) for:
- Detailed setup instructions
- Troubleshooting guide
- Security best practices
- Migration workflows
