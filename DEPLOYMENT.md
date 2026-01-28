# Deployment Guide

## Deploying to Render

This project is configured for deployment to Render using the `render.yaml` configuration file.

### Prerequisites

1. A Render account (https://render.com)
2. A MongoDB Atlas database
3. Paystack account for payment processing

### Deployment Steps

1. Fork this repository to your GitHub account
2. Sign in to Render (https://render.com)
3. Click "New +" and select "Web Service"
4. Connect your GitHub account and select your forked repository
5. Configure the service:
   - Name: macohst-api
   - Environment: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Root Directory: `server`
6. Add environment variables:

   - `NODE_ENV`: production
   - `PORT`: 10000
   - `CLIENT_URL`: https://macohst.edu.ng
   - `API_URL`: https://api.macohst.edu.ng
   - `MONGODB_URI`: your MongoDB connection string
   - `JWT_SECRET`: your JWT secret (minimum 32 characters)
   - `JWT_ADMIN_SECRET`: your admin JWT secret (minimum 32 characters)
   - `JWT_EXPIRES_IN`: 7d

7. Deploy the API service first
8. Once the API is deployed, create a new Static Site service for the frontend:
   - Name: macohst-frontend
   - Environment: Node
   - Build Command: `npm run build`
   - Publish Directory: `dist`
   - Root Directory: `client`
9. Add environment variables for the frontend:
   - `NODE_ENV`: production
   - `VITE_API_URL`: https://api.macohst.edu.ng/api
   - `VITE_CLIENT_URL`: https://macohst.edu.ng
   - `VITE_PAYSTACK_PUBLIC_KEY`: your Paystack public key

### Environment Variables

#### Backend (server)

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_ADMIN_SECRET`: Separate secret key for admin JWT tokens
- `JWT_EXPIRES_IN`: Token expiration time (e.g., 7d)
- `CLIENT_URL`: Frontend URL
- `API_URL`: Backend API URL
- `PAYSTACK_SECRET_KEY`: Paystack secret key (managed via admin UI)
- `PAYSTACK_PUBLIC_KEY`: Paystack public key (managed via admin UI)

#### Frontend (client)

- `VITE_API_URL`: Backend API URL (e.g., /api for proxy or full URL)
- `VITE_CLIENT_URL`: Frontend URL
- `VITE_PAYSTACK_PUBLIC_KEY`: Paystack public key

### Notes

1. The application uses database-driven configuration for Paystack keys, so you can update them via the admin UI after deployment
2. JWT secrets should be kept secure and not shared
3. The frontend uses Vite's proxy in development but will use absolute URLs in production
4. Make sure to update the CORS configuration in `server.js` if you change the frontend URL

### Troubleshooting

1. If you encounter CORS issues, check that the `CLIENT_URL` environment variable matches your frontend URL
2. If the database connection fails, verify your `MONGODB_URI` is correct and your IP is whitelisted in MongoDB Atlas
3. If authentication fails, check that your JWT secrets are properly configured
