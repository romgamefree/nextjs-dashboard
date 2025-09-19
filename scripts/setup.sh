#!/bin/bash

echo "🚀 Setting up Next.js Shadcn Dashboard with PostgreSQL..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example.txt .env
    echo "✅ .env file created. Please update the values as needed."
else
    echo "✅ .env file already exists."
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Start PostgreSQL with Docker Compose
echo "🐘 Starting PostgreSQL with Docker Compose..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Generate Prisma client
echo "🔧 Generating Prisma client..."
pnpm db:generate

# Push database schema
echo "🗄️ Setting up database schema..."
pnpm db:push

# Create admin user
echo "👤 Creating admin user..."
echo "Please enter admin credentials:"
read -p "Email: " admin_email
read -s -p "Password: " admin_password
echo
read -p "Name (optional): " admin_name

pnpm create-admin "$admin_email" "$admin_password" "$admin_name"

echo "✅ Setup complete!"
echo ""
echo "🎉 You can now start the development server with:"
echo "   pnpm dev"
echo ""
echo "🔗 Access the application at: http://localhost:3000"
echo "🔗 Access pgAdmin at: http://localhost:8081"
echo "   Email: admin@example.com"
echo "   Password: admin123"
echo ""
echo "📝 Don't forget to update your .env file with secure values!"
