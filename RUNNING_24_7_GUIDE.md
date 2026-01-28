# Running Frontend and Backend Services 24/7

This guide explains how to run both the frontend and backend services 24/7 using PM2 process manager.

## Current Setup

Both services are now configured to run continuously with PM2:

1. **Backend API Service** (macohst-api)

   - Port: 5000
   - Running in cluster mode with multiple instances
   - Health monitoring enabled
   - Automatic restart on crashes

2. **Frontend Service** (macohst-frontend)
   - Port: 5173
   - Serving static files from the `dist` directory
   - SPA routing support
   - Automatic restart on crashes

## Managing Services

### Check Service Status

```bash
pm2 list
```

### View Logs

```bash
# View all logs
pm2 logs

# View backend logs
pm2 logs macohst-api

# View frontend logs
pm2 logs macohst-frontend
```

### Restart Services

```bash
# Restart both services
pm2 restart all

# Restart backend only
pm2 restart macohst-api

# Restart frontend only
pm2 restart macohst-frontend
```

### Stop Services

```bash
# Stop both services
pm2 stop all

# Stop backend only
pm2 stop macohst-api

# Stop frontend only
pm2 stop macohst-frontend
```

### Start Services

```bash
# Start both services
pm2 start ecosystem.config.js

# Start in production mode
pm2 start ecosystem.config.js --env production
```

## Health Checks

### Backend Health Check

Visit: `http://localhost:5000/health`

This endpoint provides detailed information about:

- Database connectivity
- Disk space usage
- Memory usage
- CPU usage
- Network connectivity

### Frontend Health Check

Visit: `http://localhost:5173`

This will serve the main application page.

## Automatic Startup

The services are configured to automatically start when the system boots. The configuration has been saved with:

```bash
pm2 save
```

## Configuration Details

The services are configured in `ecosystem.config.js` with the following features:

### Backend (API)

- Cluster mode for better performance
- Automatic restart on crashes (max 10 restarts)
- Memory limit (500MB) to prevent memory leaks
- Daily restart at 2 AM for maintenance
- Log rotation and management

### Frontend

- Simple HTTP server to serve static files
- SPA routing support
- Automatic restart on crashes
- Log management

## Troubleshooting

### If services are not starting

1. Check logs: `pm2 logs`
2. Check configuration: `pm2 list`
3. Restart services: `pm2 restart all`

### If services are crashing frequently

1. Check error logs: `pm2 logs --err`
2. Check resource usage: `pm2 monit`
3. Consider increasing memory limits in ecosystem.config.js

### If you make changes to the code

1. For backend changes:
   - Restart backend: `pm2 restart macohst-api`
2. For frontend changes:
   - Rebuild frontend: `cd client && npm run build`
   - Restart frontend: `pm2 restart macohst-frontend`

## Monitoring

Use `pm2 monit` to monitor resource usage of both services in real-time.

## Updating Configuration

If you need to modify the PM2 configuration:

1. Edit `ecosystem.config.js`
2. Restart services: `pm2 restart all`
3. Save configuration: `pm2 save`
