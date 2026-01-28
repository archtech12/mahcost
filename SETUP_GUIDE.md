# MACOHST Website - Setup & Running Guide

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (running on localhost:27017)
- Git

### Installation & Setup

1. **Clone or navigate to the project directory**

```bash
cd macohst-college
```

2. **Install server dependencies**

```bash
cd server
npm install
```

3. **Install client dependencies**

```bash
cd ../client
npm install
```

4. **Environment Configuration**

   - Server: Copy `server/.env.example` to `server/.env`
   - Client: Copy `client/.env.example` to `client/.env`
   - Basic .env files have been created with default values

5. **Start MongoDB**

   - Ensure MongoDB is running on `mongodb://localhost:27017`

6. **Create Admin User**

```bash
cd server
npm run create-admin
```

7. **Start the Application**

Open two terminal windows:

**Terminal 1 - Backend Server:**

```bash
cd server
npm run dev
# or
npm start
```

**Terminal 2 - Frontend Client:**

```bash
cd client
npm run dev
```

8. **Access the Application**
   - Website: http://localhost:5173
   - Admin Panel: http://localhost:5173/admin/login
   - Admin Credentials: username=`admin`, password=`admin123`

## 🔧 Features Overview

### ✅ Working Features

- **Homepage**: Hero section, courses display, contact info
- **Contact Form**: Functional with backend integration
- **Admin Authentication**: JWT-based login system
- **Course Management**: Full CRUD operations
- **Student Applications**: Application form with file uploads
- **Admin Dashboard**: Protected routes with management panels
- **Inquiries Management**: NEW! View and manage contact inquiries
- **Email Service**: Runs in demo mode (logs emails instead of sending)

### 📋 Admin Panel Features

- **Dashboard**: Overview and statistics
- **Applications**: Manage student applications
- **Courses**: Add, edit, delete courses
- **Inquiries**: NEW! Manage contact form submissions
- **Users**: User management system

## 🛠️ Recent Fixes & Improvements

### ✅ Major Issues Resolved

1. **Fixed Inquiries Route**: Added missing inquiries API route to server
2. **Created Inquiries Admin Page**: Full management interface for contact form
3. **Enhanced Email Service**: Robust error handling with demo mode fallback
4. **Router Configuration**: Added inquiries route to React Router
5. **Environment Setup**: Created proper .env files and examples
6. **Deployment Issues**: Fixed CORS configuration and manifest errors
7. **Performance Optimization**: Implemented static file caching

### 🔧 API Endpoints

- `POST /api/inquiries` - Submit contact form
- `GET /api/inquiries` - Get all inquiries (admin)
- `PATCH /api/inquiries/:id` - Update inquiry status
- `DELETE /api/inquiries/:id` - Delete inquiry
- `POST /api/applications` - Submit application
- `GET /api/courses` - Get courses list
- `POST /api/auth/login` - Admin login

## 🐛 Troubleshooting

### Common Issues & Solutions

#### 1. "Contact form shows error"

- **Fixed!** Inquiries route now properly configured
- Check if server is running on port 5001
- Verify MongoDB connection

#### 2. "Admin inquiries page not found"

- **Fixed!** Route added to React Router
- Access via: `/admin/inquiries`

#### 3. "Email service crashes server"

- **Fixed!** Now runs in demo mode if not configured
- Emails are logged to console instead of sent
- To enable real emails, configure EMAIL\_\* variables in .env

#### 4. Server won't start

```bash
# Check if port 5001 is available
netstat -an | findstr :5001

# Kill process using port (Windows)
netstat -ano | findstr :5001
taskkill /PID <PID> /F
```

#### 5. Client won't start

```bash
# Clear node modules and reinstall
cd client
rm -rf node_modules package-lock.json
npm install
npm run dev
```

#### 6. MongoDB connection issues

- Ensure MongoDB is running: `mongod`
- Check connection string in `server/.env`
- Default: `mongodb://localhost:27017/macohst-college`

#### 7. Deployment Issues

- **CORS Errors**: Verify `CLIENT_URL` and `VITE_CLIENT_URL` environment variables match your frontend URL
- **Manifest Errors**: Check that all referenced icon files exist in `client/public/` directory
- **Slow Asset Loading**: Static file caching is implemented in the frontend server for better performance

## 📊 Database Models

### Application

```javascript
{
  surname: String,
  otherNames: String,
  email: String,
  phone: String,
  dateOfBirth: Date,
  maritalStatus: String,
  stateOfOrigin: String,
  programChoices: [String],
  examinationResults: [Object],
  status: String, // pending, approved, rejected
  paymentStatus: String,
  applicationDate: Date
}
```

### Inquiry

```javascript
{
  name: String,
  email: String,
  phone: String,
  subject: String,
  message: String,
  status: String, // pending, responded, closed
  date: Date
}
```

### Course

```javascript
{
  name: String,
  code: String,
  description: String,
  duration: String,
  requirements: [String],
  fees: Number,
  isActive: Boolean
}
```

## 🚧 Remaining Tasks

### High Priority

1. **Paystack Payment Integration**: Complete payment verification flow
2. **Form Validation**: Add comprehensive client & server validation
3. **File Upload**: Implement document upload for applications
4. **Email Configuration**: Set up real email sending

### Medium Priority

1. **Application Status Portal**: Student portal for checking status
2. **Enhanced Admin Dashboard**: Analytics and reporting
3. **Search & Filtering**: Advanced admin panel features
4. **Notifications System**: Real-time notifications

### Low Priority

1. **PWA Features**: Offline support
2. **Advanced Security**: Rate limiting, input sanitization
3. **Performance**: Caching, optimization
4. **Testing**: Unit and integration tests

## 📞 Contact & Support

**College Information:**

- Address: No. 2 along Jahun Road, Dundun, Ajingi L.G.A, Kano State
- Email: admissions@macohst.edu.ng
- Phone: 08068403357, 08038475218
- Website: www.macohst.edu.ng

## 🔐 Security Notes

- Default admin password should be changed after first login
- JWT secret should be changed in production
- Email credentials should use app passwords, not regular passwords
- Environment files should never be committed to version control

---

**Status**: ✅ Contact form functionality is now working!
**Last Updated**: {{ current_date }}
**Version**: 1.2.0
