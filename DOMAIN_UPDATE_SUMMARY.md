# MACOHST College Website - Domain Update Summary

This document summarizes the changes made to update the domain configuration for the MACOHST College website.

## Domain Changes

### Previous Configuration
- **Frontend URL**: https://macohst-frontend.onrender.com
- **API URL**: https://macohst-api.onrender.com
- **API Endpoint**: https://macohst-api.onrender.com/api

### New Configuration
- **Frontend URL**: https://awufking.com.ng
- **API URL**: https://api.macohst.edu.ng
- **API Endpoint**: https://api.macohst.edu.ng/api

## Files Updated

### Configuration Files
1. `render.yaml` - Updated environment variables for both frontend and backend services
2. `server/server.js` - Updated CORS configuration to allow the new domain
3. `server/middleware/security.js` - Updated Content Security Policy to allow the new domain

### Documentation Files
1. `DEPLOYMENT.md` - Updated all references to use the new domain
2. `DEPLOYMENT_PREP.md` - Updated all references to use the new domain
3. `PRODUCTION_DEPLOYMENT.md` - Updated all references to use the new domain
4. `COMPREHENSIVE_FIXES_SUMMARY.md` - Updated all references to use the new domain

## Environment Variables Updated

### Backend Service (macohst-api)
- `CLIENT_URL`: Changed from `https://macohst-frontend.onrender.com` to `https://awufking.com.ng`
- `API_URL`: Changed from `https://macohst-api.onrender.com` to `https://api.macohst.edu.ng`

### Frontend Service (macohst-frontend)
- `VITE_CLIENT_URL`: Changed from `https://macohst-frontend.onrender.com` to `https://awufking.com.ng`
- `VITE_API_URL`: Changed from `https://macohst-api.onrender.com/api` to `https://api.macohst.edu.ng/api`

## Security Configuration Updated

### CORS Configuration
Updated in `server/server.js` to include the new domain in the allowed origins list.

### Content Security Policy
Updated in `server/middleware/security.js` to include the new domain in the connect-src directive.

## Nginx Configuration Examples Updated

Updated example Nginx configurations in `PRODUCTION_DEPLOYMENT.md` to use the new domain names:
- Frontend server name: `macohst.edu.ng`
- API server name: `api.macohst.edu.ng`
- SSL certificate setup command updated accordingly

## Deployment Instructions

### For Render Deployment
1. The `render.yaml` file has been updated with the new domain configuration
2. After pushing these changes to GitHub, Render will automatically redeploy with the new configuration
3. No manual intervention should be required

### For Manual Deployment
1. Update environment variables in your hosting platform to match the new domain configuration
2. Ensure DNS records are properly configured for both domains
3. Update SSL certificates if necessary

## Verification Steps

After deployment, verify that:
1. The frontend loads correctly at https://awufking.com.ng
2. The API is accessible at https://api.macohst.edu.ng
3. All CORS requests are properly handled
4. The admissions form and other functionality work correctly
5. Payment processing through Paystack functions properly
6. Email notifications are sent correctly

## Rollback Plan

If issues are encountered with the new domain configuration:
1. Revert the `render.yaml` file to the previous version
2. Update environment variables back to the Render domains
3. Redeploy the application
4. This will restore the previous working configuration

## Additional Considerations

### DNS Configuration
Ensure that the following DNS records are properly configured:
- `awufking.com.ng` points to your frontend service
- `api.macohst.edu.ng` points to your API service

### SSL Certificates
Ensure that SSL certificates are properly configured for both domains:
- Certificate for `awufking.com.ng`
- Certificate for `api.macohst.edu.ng`

### Monitoring
After deployment, monitor:
- Application logs for any errors
- Response times for API requests
- Payment processing success rates
- Email delivery success rates

---
*Last Updated: October 21, 2025*