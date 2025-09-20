# Quiz Portal Troubleshooting Guide

This guide will help you resolve common issues when setting up and running the Quiz Portal application.

## 🔧 Quick Start

### For Windows Users
1. **Run the automated setup**: Double-click `start.bat`
2. **If issues occur**: Follow the manual setup below

### Manual Setup
1. **Install MongoDB** (if not installed):
   - Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - Or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud version)

2. **Install Dependencies**:
   ```bash
   # Frontend dependencies
   npm install
   
   # Backend dependencies
   cd backend && npm install
   ```

3. **Start Services**:
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend  
   npm run dev
   ```

## 🚨 Common Issues & Solutions

### 1. MongoDB Issues

#### Issue: "MongoDB not found" or "mongod is not recognized"
**Solution:**
- **Option A**: Install MongoDB locally
  1. Download from [MongoDB Official Site](https://www.mongodb.com/try/download/community)
  2. Add MongoDB to your system PATH
  3. Start MongoDB service

- **Option B**: Use MongoDB Atlas (Cloud)
  1. Create account at [MongoDB Atlas](https://cloud.mongodb.com/)
  2. Create a cluster and get connection string
  3. Update `backend/.env` with your Atlas connection string

#### Issue: "MongoDB connection failed"
**Solution:**
1. **Check if MongoDB is running**:
   ```bash
   # Windows
   net start MongoDB
   
   # Or manually start
   mongod --dbpath "C:\data\db"
   ```

2. **Update connection string** in `backend/.env`:
   ```env
   # For local MongoDB
   MONGODB_URI=mongodb://localhost:27017/quiz-portal
   
   # For MongoDB Atlas
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quiz-portal
   ```

### 2. Backend API Issues

#### Issue: "Cannot connect to backend API"
**Solution:**
1. **Check if backend is running** on port 5000
2. **Verify environment variables** in `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
3. **Check CORS settings** in backend server

#### Issue: "JWT Token errors"
**Solution:**
1. **Clear browser storage**:
   - Open Developer Tools → Application → Storage → Clear All
2. **Check JWT secret** in `backend/.env`
3. **Try demo login** first

#### Issue: "Route not found" errors
**Solution:**
1. **Verify backend routes** are properly imported in `server.js`
2. **Check API endpoints** match frontend calls
3. **Restart backend server**

### 3. Frontend Issues

#### Issue: "Cannot resolve module 'socket.io-client'"
**Solution:**
```bash
npm install socket.io-client
```

#### Issue: "Environment variables not working"
**Solution:**
1. **Check `.env` file** exists in project root
2. **Verify variable names** start with `VITE_`
3. **Restart development server** after changing .env

#### Issue: "Authentication not working"
**Solution:**
1. **Use demo accounts**:
   - Teacher: `teacher@test.com`
   - Candidate: `candidate@test.com`
2. **Check AuthContext integration**
3. **Clear browser cache and localStorage**

### 4. Development Environment Issues

#### Issue: "Port already in use"
**Solution:**
1. **Kill existing processes**:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # Or use different ports
   PORT=5001 npm run dev
   ```

2. **Update port configuration** in environment files

#### Issue: "Permission denied" errors
**Solution:**
1. **Run as administrator** (Windows)
2. **Check file permissions**
3. **Try different installation directory**

## 🔍 Debugging Steps

### Step 1: Check Prerequisites
```bash
# Check Node.js version (should be 18+)
node --version

# Check if MongoDB is accessible
mongo --version  # or mongosh --version
```

### Step 2: Verify File Structure
Ensure these files exist:
```
Quiz-Portal_OG/
├── .env                    # Frontend environment
├── package.json           # Frontend dependencies
├── backend/
│   ├── .env               # Backend environment
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
└── src/
    ├── services/
    │   ├── api.js         # API service
    │   └── websocket.js   # WebSocket service
    └── contexts/
        └── AuthContext.jsx # Auth context
```

### Step 3: Test API Endpoints
```bash
# Test backend health
curl http://localhost:5000/api/health

# Test demo login
curl -X POST http://localhost:5000/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"teacher@test.com"}'
```

### Step 4: Check Browser Console
1. Open Developer Tools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify WebSocket connections in Network/WS tab

## 🛠️ Environment Configuration

### Frontend (.env in root directory)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (backend/.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/quiz-portal
DB_NAME=quiz_portal

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Server
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

# Teacher Code
TEACHER_ACCESS_CODE=teacher001
```

## 📱 Mobile/Browser Issues

### Issue: "Application not loading on mobile"
**Solution:**
1. **Use your computer's IP** instead of localhost:
   ```env
   VITE_API_BASE_URL=http://192.168.1.100:5000/api
   VITE_SOCKET_URL=http://192.168.1.100:5000
   ```
2. **Update CORS settings** in backend to allow your IP
3. **Ensure firewall** allows connections on ports 5000, 5173

### Issue: "WebSocket connection failed"
**Solution:**
1. **Check network connectivity**
2. **Verify WebSocket URL** in environment variables
3. **Test on localhost first**

## 🔒 Security Issues

### Issue: "CORS errors"
**Solution:**
1. **Update CLIENT_URL** in `backend/.env`
2. **Restart backend server**
3. **Check browser security settings**

### Issue: "Authentication token issues"
**Solution:**
1. **Clear browser storage**
2. **Check token expiration** settings
3. **Verify JWT secret** consistency

## 📊 Performance Issues

### Issue: "Slow loading times"
**Solution:**
1. **Check database connection speed**
2. **Monitor memory usage**
3. **Clear browser cache**
4. **Check for memory leaks in console**

### Issue: "Database queries slow"
**Solution:**
1. **Check MongoDB indices**
2. **Monitor database performance**
3. **Consider using MongoDB Atlas** for better performance

## 🆘 Getting Help

### Before Asking for Help
1. **Check this troubleshooting guide**
2. **Review browser console errors**
3. **Check backend server logs**
4. **Verify all environment variables are set**

### Information to Include
1. **Operating System and version**
2. **Node.js version**
3. **Error messages** (full stack trace)
4. **Steps to reproduce** the issue
5. **Browser and version** (if frontend issue)

### Log Files Location
- **Frontend errors**: Browser Developer Console
- **Backend errors**: Terminal where backend is running
- **MongoDB errors**: MongoDB log files or terminal output

## 🎯 Success Indicators

You know everything is working when:
- ✅ Backend server starts without errors
- ✅ Frontend loads at http://localhost:5173
- ✅ You can login with demo accounts
- ✅ No errors in browser console
- ✅ Database connection established
- ✅ WebSocket connection active (check Network tab)

## 🚀 Production Deployment Notes

For production deployment:
1. **Use environment-specific secrets**
2. **Set NODE_ENV=production**
3. **Use HTTPS for all URLs**
4. **Configure proper database security**
5. **Set up monitoring and logging**
6. **Use process managers** like PM2

---

**Need more help?** Check the main documentation in SETUP_INSTRUCTIONS.md or PROJECT_AUDIT.md for detailed technical information.