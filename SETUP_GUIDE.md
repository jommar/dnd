# D&D Tabletop Game - Setup Guide

## Prerequisites

### System Requirements

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher (or yarn/pnpm)
- **Docker**: 20.x or higher (with Docker Compose)
- **Git**: For version control

### Recommended Development Environment

- **VS Code** with extensions:
  - Vue Language Features (Volar)
  - TypeScript Vue Plugin (Volar)
  - ESLint
  - Prettier
  - Docker
  - MySQL

## Quick Start

### 1. Clone and Navigate

```bash
# Clone the repository (when available)
# For now, navigate to the project directory
cd /mnt/ai/dnd
```

### 2. Environment Setup

```bash
# Copy the environment template
cp .env.example .env

# Edit the .env file with your configuration
# See "Environment Configuration" section below
```

### 3. Start Database with Docker

```bash
# Start MySQL and Redis containers
docker-compose up -d

# Verify containers are running
docker-compose ps
```

### 4. Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Note: Vitest version is pinned to ^3.2.0 for compatibility with Nuxt test utilities
# Other dependencies include ESLint, Prettier, Husky for code quality automation
```

### 5. Database Setup

```bash
# Run database migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### 6. Start Development Server

```bash
# Start Nuxt development server
npm run dev
```

### 7. Access the Application

- Open browser to: http://localhost:3000
- The application should be running

## Detailed Setup Instructions

### Environment Configuration

Create a `.env` file in the project root with the following variables:

```bash
# ============================================
# APPLICATION CONFIGURATION
# ============================================

# Application Environment
NODE_ENV=development
APP_URL=http://localhost:3000
API_URL=http://localhost:3000/api
PORT=3000

# ============================================
# DATABASE CONFIGURATION
# ============================================

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=dnd_game
DB_USER=root
DB_PASSWORD=password
DB_POOL_MIN=2
DB_POOL_MAX=10

# ============================================
# AUTHENTICATION CONFIGURATION
# ============================================

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Session Configuration
SESSION_SECRET=your_session_secret_change_this
SESSION_MAX_AGE=86400 # 24 hours in seconds

# ============================================
# AI INTEGRATION (OpenRouter)
# ============================================

OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=openai/gpt-4-turbo-preview
AI_MAX_TOKENS=4000
AI_TEMPERATURE=0.7
AI_MAX_RETRIES=3

# ============================================
# REDIS (for sessions and caching)
# ============================================

REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
REDIS_DB=0

# ============================================
# RATE LIMITING
# ============================================

RATE_LIMIT_WINDOW_MS=900000 # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
AI_RATE_LIMIT_MAX_REQUESTS=20
```

### Google OAuth Setup

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create a new project** or select existing one
3. **Navigate to APIs & Services → Credentials**
4. **Click "Create Credentials" → OAuth 2.0 Client IDs**
5. **Configure consent screen**:
   - Application type: Web application
   - Name: D&D Tabletop Game
   - Authorized JavaScript origins: http://localhost:3000
   - Authorized redirect URIs: http://localhost:3000/api/auth/google/callback
6. **Copy Client ID and Client Secret** to your `.env` file

### Docker Compose Setup

The `docker-compose.yml` file should be created with:

```yaml
version: "3.8"

services:
  mysql:
    image: mysql:8.0
    container_name: dnd_mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: dnd_game
      MYSQL_USER: dnd_user
      MYSQL_PASSWORD: dnd_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./docker/mysql/init.sql:/docker-entrypoint-initdb.d/init.sql
    command: --default-authentication-plugin=mysql_native_password
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10

  redis:
    image: redis:7-alpine
    container_name: dnd_redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes

volumes:
  mysql_data:
  redis_data:
```

Create the initialization script:

```bash
mkdir -p docker/mysql
```

Create `docker/mysql/init.sql`:

```sql
-- Create application user with limited privileges
CREATE USER IF NOT EXISTS 'dnd_user'@'%' IDENTIFIED BY 'dnd_password';
GRANT ALL PRIVILEGES ON dnd_game.* TO 'dnd_user'@'%';
FLUSH PRIVILEGES;
```

### Database Migration Setup

Create the Knex configuration file `knexfile.js`:

```javascript
// knexfile.js
require("dotenv").config();

module.exports = {
  development: {
    client: "mysql2",
    connection: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    },
    pool: {
      min: parseInt(process.env.DB_POOL_MIN) || 2,
      max: parseInt(process.env.DB_POOL_MAX) || 10,
    },
    migrations: {
      directory: "./database/migrations",
      tableName: "knex_migrations",
    },
    seeds: {
      directory: "./database/seeds",
    },
  },

  production: {
    client: "mysql2",
    connection: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    },
    pool: {
      min: parseInt(process.env.DB_POOL_MIN) || 2,
      max: parseInt(process.env.DB_POOL_MAX) || 10,
    },
    migrations: {
      directory: "./database/migrations",
      tableName: "knex_migrations",
    },
  },
};
```

### Package.json Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "nuxt dev",
    "build": "nuxt build",
    "start": "nuxt start",
    "generate": "nuxt generate",
    "preview": "nuxt preview",
    "db:migrate": "knex migrate:latest",
    "db:migrate:rollback": "knex migrate:rollback",
    "db:seed": "knex seed:run",
    "db:create-migration": "knex migrate:make",
    "db:create-seed": "knex seed:make",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f",
    "docker:reset": "docker-compose down -v && docker-compose up -d"
  }
}
```

## Development Workflow

### 1. Starting Development

```bash
# Start all services
npm run docker:up
npm run dev
```

### 2. Database Changes

```bash
# Create a new migration
npm run db:create-migration create_users_table

# Run migrations
npm run db:migrate

# Rollback last migration
npm run db:migrate:rollback

# Create seed data
npm run db:create-seed initial_users
npm run db:seed
```

### 3. Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### 4. Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage
```

## Project Structure

After setup, your project should look like:

```
dnd-game/
├── .env                    # Environment variables (gitignored)
├── .env.example           # Environment template
├── .gitignore
├── docker-compose.yml     # Docker services
├── package.json
├── nuxt.config.ts         # Nuxt configuration
├── tsconfig.json          # TypeScript configuration
├── knexfile.js            # Knex database configuration
│
├── docker/                # Docker configuration
│   └── mysql/
│       └── init.sql      # Database initialization
│
├── database/             # Database files
│   ├── migrations/      # Knex migration files
│   └── seeds/          # Seed data files
│
├── server/              # Nuxt server directory
│   ├── api/            # API routes
│   ├── middleware/     # Server middleware
│   └── utils/          # Server utilities
│
├── components/          # Vue components
├── composables/         # Vue composables
├── pages/              # Application pages
├── layouts/            # Layout components
├── assets/             # Static assets
├── public/             # Public files
└── utils/              # Shared utilities
```

## Common Issues & Troubleshooting

### 1. Database Connection Issues

```bash
# Check if MySQL container is running
docker-compose ps

# Check MySQL logs
docker-compose logs mysql

# Test database connection
mysql -h 127.0.0.1 -P 3306 -u root -p
# Password: password
```

### 2. Port Conflicts

If port 3000 is already in use:

```bash
# Change PORT in .env file
PORT=3001

# Or find and kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

### 3. Missing Dependencies

```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### 4. Migration Errors

```bash
# Rollback all migrations and start fresh
npm run db:migrate:rollback -- --all
npm run db:migrate

# Or reset the database completely
npm run docker:reset
npm run db:migrate
```

### 5. Redis Connection Issues

```bash
# Check Redis container
docker-compose logs redis

# Test Redis connection
redis-cli -h localhost -p 6379 ping
# Should return: PONG
```

## Development Tips

### 1. Hot Reload

- Nuxt supports hot module replacement (HMR)
- Changes to Vue components update without full page reload
- Server API changes require server restart

### 2. Debugging

- Use `console.log` for server-side debugging
- Use Vue DevTools for client-side debugging
- Check browser console for errors
- Monitor Docker container logs

### 3. Database Management

- Use MySQL Workbench or TablePlus for GUI management
- Or use command line: `mysql -u root -p dnd_game`
- Regular backups: `docker exec dnd_mysql mysqldump -u root -ppassword dnd_game > backup.sql`

### 4. Environment Management

- Never commit `.env` to version control
- Use `.env.example` as template
- Different environments: `.env.development`, `.env.production`
- Use `dotenv` to load environment variables

## Next Steps After Setup

1. **Verify Installation**: Visit http://localhost:3000
2. **Test Database**: Run a sample query to verify connection
3. **Test Authentication**: Try Google OAuth login
4. **Test AI Integration**: Verify OpenRouter API connection
5. **Run Tests**: Ensure all tests pass
6. **Begin Development**: Start implementing features from the project plan

## Production Deployment

For production deployment, additional steps are needed:

1. **Environment Variables**: Update with production values
2. **SSL Certificate**: Configure HTTPS
3. **Database Backup**: Set up automated backups
4. **Monitoring**: Implement application monitoring
5. **CI/CD**: Set up continuous integration/deployment
6. **Scaling**: Configure load balancing and scaling

Refer to the `DEPLOYMENT.md` file (to be created) for detailed production deployment instructions.

---

_Last Updated: 2026-03-21_  
_Document Version: 1.0_
