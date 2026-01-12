#!/bin/bash

# QuickNotes Setup Script
# Usage: ./setup.sh [dev|prod]

set -e

MODE=${1:-prod}

echo "🚀 QuickNotes Setup Script"
echo "=========================="
echo "Mode: $MODE"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your configuration!"
fi

# Build and start services
echo ""
echo "🏗️  Building and starting services..."

docker-compose up --build -d

# Wait for services to be healthy
echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check health
echo ""
echo "🏥 Checking service health..."

# Check PostgreSQL
if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo "✅ PostgreSQL is healthy"
else
    echo "❌ PostgreSQL is not healthy"
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis is healthy"
else
    echo "❌ Redis is not healthy"
fi

# Check API
if curl -s http://localhost/health > /dev/null 2>&1; then
    echo "✅ API is healthy"
else
    echo "⚠️  API may still be starting..."
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📍 Service URLs:"
echo "   - API (via NGINX): http://localhost/api"
echo "   - Health Check:    http://localhost/health"
echo "   - Metrics:         http://localhost/metrics"
echo ""
echo "📝 Useful commands:"
echo "   - View logs:       docker-compose logs -f"
echo "   - Stop services:   docker-compose down"
echo "   - Restart:         docker-compose restart"
echo ""
