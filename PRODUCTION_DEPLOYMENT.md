# Production Deployment Guide

## Prerequisites

1. Node.js v18+ installed
2. MongoDB Atlas account
3. Domain names for frontend and API
4. SSL certificates
5. PM2 process manager (`npm install -g pm2`)

## Server Deployment

### 1. Environment Setup

Create a production `.env` file in the `server` directory:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your_production_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=admissions@macohst.edu.ng
EMAIL_SECURE=true

# Paystack Configuration (Production Keys)
PAYSTACK_SECRET_KEY=sk_live_your_production_secret_key
PAYSTACK_PUBLIC_KEY=pk_live_your_production_public_key

# Application URLs
CLIENT_URL=https://macohst.edu.ng
API_URL=https://api.macohst.edu.ng

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/macohst-college?retryWrites=true&w=majority
PORT=5000
NODE_ENV=production

# Security
JWT_SECRET=your_production_jwt_secret_key_here_minimum_32_chars
JWT_ADMIN_SECRET=your_production_admin_jwt_secret_key_here_minimum_32_chars
JWT_EXPIRES_IN=7d
```

### 2. Install Dependencies

```bash
cd server
npm install --production
```

### 3. Start Server with PM2

```bash
# Start the application
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Set PM2 to start on boot
pm2 startup
```

### 4. Setup Reverse Proxy (Nginx)

Create Nginx configuration:

```nginx
server {
    listen 80;
    server_name api.macohst.edu.ng;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Client Deployment

### 1. Build Production Files

```bash
cd client
npm run build
```

### 2. Serve Static Files

The build files will be in the `dist` folder. Serve these files using Nginx:

```nginx
server {
    listen 80;
    server_name macohst.edu.ng;

    location / {
        root /path/to/client/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

## SSL Setup

Use Let's Encrypt to get free SSL certificates:

```bash
sudo certbot --nginx -d macohst.edu.ng -d api.macohst.edu.ng
```

## Monitoring and Maintenance

### 1. PM2 Monitoring

```bash
# View application status
pm2 list

# View logs
pm2 logs

# Monitor resource usage
pm2 monit
```

### 2. Health Checks

The application includes a health check endpoint at `/health` which returns:

```json
{
  "status": "OK",
  "timestamp": "2025-10-18T22:00:00.000Z",
  "uptime": 3600
}
```

### 3. Automatic Restart

The application is configured to automatically restart on crashes with:

- Maximum 10 restarts
- 4 second delay between restarts
- Minimum uptime of 10 seconds

## Backup and Recovery

### 1. Database Backup

```bash
# Manual backup
mongodump --uri="mongodb+srv://username:password@cluster.mongodb.net/macohst-college" --out=/backups/

# Automated backup with cron
0 2 * * * mongodump --uri="mongodb+srv://username:password@cluster.mongodb.net/macohst-college" --out=/backups/$(date +\%Y-\%m-\%d)
```

### 2. Environment Variables Backup

Always keep a secure backup of your `.env` files.

## Security Considerations

1. Never commit `.env` files to version control
2. Use strong, unique passwords
3. Regularly update dependencies
4. Monitor logs for suspicious activity
5. Implement proper firewall rules
6. Use HTTPS for all communications

## Troubleshooting

### Common Issues

1. **Port already in use**: Check if another process is using the port
2. **Database connection failed**: Verify MongoDB URI and network connectivity
3. **Permission denied**: Ensure proper file permissions
4. **Memory issues**: Monitor with `pm2 monit` and adjust max_memory_restart

### Logs

Check logs in:

- Server logs: `server/logs/`
- PM2 logs: `pm2 logs`
- Nginx logs: `/var/log/nginx/`

## Scaling

For high traffic:

1. Use PM2 cluster mode
2. Implement load balancing
3. Use Redis for session storage
4. Consider database read replicas
