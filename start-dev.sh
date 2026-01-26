#!/bin/bash

# Quick Start Script for Development Environment
# This script helps you get started with Neon Local development

set -e

echo "🚀 Starting Acquisitions API - Development Environment"
echo "=================================================="
echo ""

# Check if .env.development.local exists
if [ ! -f .env.development.local ]; then
    echo "⚠️  .env.development.local not found!"
    echo ""
    echo "Creating .env.development.local from template..."
    cp .env.development .env.development.local
    echo "✅ Created .env.development.local"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env.development.local and add your Neon credentials:"
    echo "   - NEON_API_KEY"
    echo "   - NEON_PROJECT_ID"
    echo "   - PARENT_BRANCH_ID"
    echo ""
    echo "Get your credentials from: https://console.neon.tech"
    echo ""
    read -p "Press Enter once you've updated .env.development.local..."
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check if Neon credentials are set
source .env.development.local

if [ -z "$NEON_API_KEY" ] || [ "$NEON_API_KEY" = "your_neon_api_key_here" ]; then
    echo "❌ NEON_API_KEY is not set in .env.development.local"
    exit 1
fi

if [ -z "$NEON_PROJECT_ID" ] || [ "$NEON_PROJECT_ID" = "your_neon_project_id_here" ]; then
    echo "❌ NEON_PROJECT_ID is not set in .env.development.local"
    exit 1
fi

if [ -z "$PARENT_BRANCH_ID" ] || [ "$PARENT_BRANCH_ID" = "your_parent_branch_id_here" ]; then
    echo "❌ PARENT_BRANCH_ID is not set in .env.development.local"
    exit 1
fi

echo "✅ Neon credentials are configured"
echo ""

# Start Docker Compose
echo "🐳 Starting Docker containers..."
echo ""

docker-compose -f docker-compose.dev.yaml --env-file .env.development.local up --build

# This will run until user stops with Ctrl+C
