#!/bin/bash

echo "🎵 Setting up Spotify-Like Music App..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL v12 or higher."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ PostgreSQL is installed"
echo ""

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server
npm install

# Install client dependencies
echo "📦 Installing client dependencies..."
cd ../client
npm install
cd ..

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Prompt for database setup
read -p "Would you like to set up the database now? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    read -p "Enter database name (default: spotify_clone): " DB_NAME
    DB_NAME=${DB_NAME:-spotify_clone}

    read -p "Enter PostgreSQL username (default: postgres): " DB_USER
    DB_USER=${DB_USER:-postgres}

    read -sp "Enter PostgreSQL password: " DB_PASSWORD
    echo ""

    # Create database
    echo "Creating database '$DB_NAME'..."
    PGPASSWORD=$DB_PASSWORD createdb -U $DB_USER $DB_NAME 2>/dev/null || echo "Database may already exist"

    # Run schema
    echo "Setting up database schema..."
    PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d $DB_NAME -f server/src/db/schema.sql

    # Ask about seed data
    read -p "Would you like to add sample data? (y/n) " -n 1 -r
    echo ""

    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Adding sample data..."
        PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d $DB_NAME -f server/src/db/seed.sql
    fi

    # Create .env file
    echo "Creating .env file..."
    cat > server/.env << EOF
PORT=5000
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
NODE_ENV=development
EOF

    echo "✅ Database setup complete!"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev          # Run both frontend and backend"
echo "  npm run dev:server   # Run only backend"
echo "  npm run dev:client   # Run only frontend"
echo ""
echo "The app will be available at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:5000"
echo ""
echo "Happy coding! 🎵"
