# Port Conflict Solution Guide

## Problem Analysis

Your machine already has services running on the default ports required by the D&D Tabletop Game project:

### Current Port Usage:

1. **Port 3306 (MySQL)**: Already in use by another MySQL instance
2. **Port 6379 (Redis)**: Already in use by another Redis instance
3. **Port 3000 (Nuxt app)**: Already in use by Node.js process (PID: 45296)
4. **Port 8081 (Redis Commander)**: Already in use by Node.js process (PID: 62688)
5. **Port 8080 (Adminer)**: Available

## Solution Options

### Option 1: Use Alternative Ports (Recommended)

Change the port mappings to avoid conflicts.

#### Step-by-Step Instructions:

1. **Update your `.env` file**:

```bash
# Change these values in your .env file
DB_PORT=3307           # Changed from 3306
REDIS_URL=redis://localhost:6380  # Changed from redis://localhost:6379
PORT=3001              # Changed from 3000 (for Nuxt app)
```

2. **Update `docker-compose.yml`**:

```bash
# Or use the pre-configured alternative file
docker-compose -f docker-compose-alt-ports.yml up -d
```

3. **Alternative ports configuration**:

```yaml
# Default ports with environment variable support:
- MySQL: ${DB_PORT:-3306}:3306 # Can be 3307:3306
- Redis: ${REDIS_PORT:-6379}:6379 # Can be 6380:6379 (need to add REDIS_PORT variable)
- Adminer: 8082:8080 # Changed from 8080:8080
- Redis Commander: 8083:8081 # Changed from 8081:8081
```

### Option 2: Stop Existing Services

If you can stop the existing services temporarily:

```bash
# Find and stop processes using ports
# For MySQL (port 3306):
sudo systemctl stop mysql  # If using system MySQL
# Or find process and kill it

# For Redis (port 6379):
sudo systemctl stop redis  # If using system Redis

# For Node.js on port 3000:
kill 45296  # PID from lsof output

# For Node.js on port 8081:
kill 62688  # PID from lsof output
```

### Option 3: Modify Existing Services

Change the ports of your existing services instead of the D&D project.

## Quick Start with Alternative Ports

### 1. Use the Alternative Configuration File

```bash
# Start services with alternative ports
docker-compose -f docker-compose-alt-ports.yml up -d

# Verify services are running
docker-compose -f docker-compose-alt-ports.yml ps
```

### 2. Update Environment Configuration

Create a `.env` file with alternative ports:

```bash
# .env file contents for alternative ports
DB_PORT=3307
REDIS_URL=redis://localhost:6380
PORT=3001

# Other required configurations
DB_HOST=localhost
DB_NAME=dnd_game
DB_USER=root
DB_PASSWORD=password
```

### 3. Access Services

- **MySQL**: `localhost:3307` (instead of 3306)
- **Redis**: `localhost:6380` (instead of 6379)
- **Adminer (Database GUI)**: `http://localhost:8082` (instead of 8080)
- **Redis Commander**: `http://localhost:8083` (instead of 8081)
- **Nuxt Application**: `http://localhost:3001` (instead of 3000)

## Configuration Files Provided

### 1. `docker-compose-alt-ports.yml`

Pre-configured with alternative ports:

- MySQL: 3307:3306
- Redis: 6380:6379
- Adminer: 8082:8080
- Redis Commander: 8083:8081

### 2. Updated `docker-compose.yml`

Now supports environment variables for ports:

```yaml
ports:
  - "${DB_PORT:-3306}:3306" # MySQL port configurable via DB_PORT
```

## Testing Port Availability

### Check if alternative ports are available:

```bash
# Check port 3307
ss -tulpn | grep :3307

# Check port 6380
ss -tulpn | grep :6380

# Check port 3001
ss -tulpn | grep :3001

# Check port 8082
ss -tulpn | grep :8082

# Check port 8083
ss -tulpn | grep :8083
```

### If alternative ports are also in use:

```bash
# Choose different ports and update .env file
DB_PORT=3308
REDIS_URL=redis://localhost:6381
PORT=3002
```

## Troubleshooting

### Common Issues:

1. **Port still in use after changing**:
   - Check if old containers are still running: `docker ps`
   - Stop them: `docker stop <container-name>`

2. **Connection errors**:
   - Verify environment variables match docker-compose ports
   - Check service logs: `docker-compose logs <service-name>`

3. **Database connection failures**:
   - Ensure MySQL container is healthy: `docker-compose logs mysql`
   - Check connection string in application configuration

4. **Redis connection failures**:
   - Verify Redis is running: `redis-cli -h localhost -p 6380 ping`
   - Should return "PONG"

## Migration Script

If you need to migrate from default to alternative ports:

```bash
# 1. Stop existing D&D services (if any)
docker-compose down

# 2. Update .env file with new ports
echo "DB_PORT=3307" >> .env
echo "REDIS_URL=redis://localhost:6380" >> .env
echo "PORT=3001" >> .env

# 3. Start with alternative ports
docker-compose -f docker-compose-alt-ports.yml up -d

# 4. Update application configuration
# Update knexfile.js with new DB_PORT
# Update Redis configuration with new REDIS_URL
```

## Best Practices

1. **Document your port choices**: Keep notes of which ports you're using
2. **Use consistent port mappings**: Stick to your chosen ports throughout development
3. **Check port conflicts early**: Run port checks before starting services
4. **Update all configuration files**: Ensure .env, docker-compose, and application configs match

## For Production Deployment

In production, you'll likely:

1. Use different infrastructure (not local Docker)
2. Have dedicated ports assigned
3. Use environment-specific configuration files

Update production `.env.production` file with appropriate ports for your deployment environment.

## Need Help?

If you encounter issues:

1. Check the `SETUP_GUIDE.md` troubleshooting section
2. Review Docker container logs
3. Verify port mappings match across all configuration files
4. Ensure no firewall or security rules block the ports

---

_Last Updated: 2026-03-21_  
_Document Version: 1.0_
