# Quiz Portal Setup Instructions

This guide will help you set up and run the complete Quiz Portal application with both frontend and backend components.

## Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (version 18 or higher)
- **MongoDB** (version 6 or higher)
- **Git** (for version control)

## Project Structure

```
Quiz-Portal_OG/
├── backend/                    # Backend API server
│   ├── controllers/           # Route controllers
│   ├── models/               # Database models
│   ├── routes/               # API routes
│   ├── middleware/           # Custom middleware
│   ├── uploads/              # File upload directory
│   ├── server.js             # Main server file
│   ├── package.json          # Backend dependencies
│   └── .env                  # Environment variables
├── src/                      # Frontend React application
│   ├── components/           # React components
│   ├── pages/               # Page components
│   ├── contexts/            # React contexts
│   ├── services/            # API and WebSocket services
│   └── assets/              # Static assets
├── package.json             # Frontend dependencies
└── vite.config.js          # Vite configuration
```

## Setup Instructions

### 1. Install Frontend Dependencies

First, install the frontend dependencies:

```bash
cd "E:\Projects_\Yukti Yantra\Quiz-Portal_Main\Quiz-Portal_OG"
npm install
```

### 2. Install Backend Dependencies

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

### 3. Set Up MongoDB Database

1. **Install MongoDB** (if not already installed):
   - Download from [MongoDB Official Website](https://www.mongodb.com/try/download/community)
   - Follow the installation instructions for Windows

2. **Start MongoDB Service**:
   ```bash
   # Option 1: Start as Windows Service (recommended)
   net start MongoDB
   
   # Option 2: Start manually
   mongod --dbpath "C:\data\db"
   ```

3. **Create Database** (optional - will be created automatically):
   ```bash
   mongo
   use quiz_portal
   ```

### 4. Configure Environment Variables

The backend `.env` file is already configured with default values. Update if needed:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/quiz-portal
DB_NAME=quiz_portal

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-2024
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Server Configuration
NODE_ENV=development
PORT=5000

# Frontend URL for CORS
CLIENT_URL=http://localhost:5173

# Teacher Access Code
TEACHER_ACCESS_CODE=teacher001
```

### 5. Create Frontend Environment File

Create a `.env` file in the root directory (same level as package.json):

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Running the Application

### Option 1: Run Both Services Separately

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on http://localhost:5000

2. **Start the Frontend Development Server** (in a new terminal):
   ```bash
   # Navigate back to root directory
   cd ..
   npm run dev
   ```
   The frontend will run on http://localhost:5173

### Option 2: Run with Concurrently (Recommended)

First, install concurrently in the root directory:

```bash
npm install --save-dev concurrently
```

Add this script to the root `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "dev:full": "concurrently \"npm run dev\" \"cd backend && npm run dev\"",
    "backend": "cd backend && npm run dev",
    "frontend": "npm run dev"
  }
}
```

Then run both services:

```bash
npm run dev:full
```

## Default User Accounts

The system includes demo accounts for testing:

### Teacher Account
- **Email**: `teacher@test.com`
- **Password**: Any password (demo mode)
- **Role**: Teacher
- **Access**: Full administrative features

### Candidate Account
- **Email**: `candidate@test.com`
- **Password**: Any password (demo mode)
- **Role**: Candidate
- **Access**: Test-taking features

### Registration
- **Regular Registration**: Creates candidate accounts
- **Teacher Registration**: Requires access code `teacher001`

## API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/demo-login` | Demo login (development) |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/updatedetails` | Update user profile |
| PUT | `/api/auth/updatepassword` | Change password |

### Test Management Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tests` | Get all tests (role-based) |
| POST | `/api/tests` | Create new test (Teacher/Admin) |
| GET | `/api/tests/:id` | Get single test |
| PUT | `/api/tests/:id` | Update test (Teacher/Admin) |
| DELETE | `/api/tests/:id` | Delete test (Teacher/Admin) |
| GET | `/api/tests/available` | Get available tests (Candidate) |
| POST | `/api/tests/:id/start` | Start test (Candidate) |
| POST | `/api/tests/:id/assign` | Assign candidates (Teacher/Admin) |

### Question Bank Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions` | Get all questions |
| POST | `/api/questions` | Create question (Teacher/Admin) |
| GET | `/api/questions/:id` | Get single question |
| PUT | `/api/questions/:id` | Update question (Teacher/Admin) |
| DELETE | `/api/questions/:id` | Delete question (Teacher/Admin) |
| GET | `/api/questions/metadata` | Get subjects, topics, etc. |
| POST | `/api/questions/filter` | Filter questions |
| POST | `/api/questions/bulk-import` | Bulk import questions |

### Results & Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/results/:resultId/answer` | Submit answer (Candidate) |
| POST | `/api/results/:resultId/submit` | Submit test (Candidate) |
| GET | `/api/results/:resultId` | Get test result |
| GET | `/api/results/my-results` | Get candidate results |
| PUT | `/api/results/:resultId/review` | Review result (Teacher/Admin) |
| GET | `/api/analytics/teacher` | Teacher analytics |
| GET | `/api/analytics/candidate` | Candidate analytics |

### User Management Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users (Teacher/Admin) |
| GET | `/api/users/candidates` | Get candidates (Teacher/Admin) |
| GET | `/api/users/:id` | Get user profile |
| PUT | `/api/users/:id` | Update user profile |
| DELETE | `/api/users/:id` | Delete user (Admin) |

## Real-time Features

The application uses Socket.IO for real-time features:

### Teacher Features
- Live test monitoring
- Real-time proctoring alerts
- Instant result notifications
- Test completion updates

### Candidate Features
- Real-time result updates
- Test status notifications
- Connection status monitoring

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-room` | Client → Server | Join user/test room |
| `proctoring-alert` | Client → Server | Send proctoring violation |
| `test-completed` | Server → Client | Test completion notification |
| `proctoring-violation` | Server → Client | Proctoring alert to teachers |
| `result-reviewed` | Server → Client | Result review notification |

## File Upload Features

The system supports file uploads for:

- **User Avatars**: Profile pictures
- **Question Media**: Images, videos, audio files
- **Attachments**: Documents and other files

### Upload Limits
- Maximum file size: 5MB
- Maximum files per request: 5
- Supported image formats: JPEG, PNG, GIF
- Supported video formats: MP4, WebM, etc.
- Supported audio formats: MP3, WAV, etc.

## Database Schema

### Users Collection
- Authentication and profile information
- Role-based access control (candidate, teacher, admin)
- Profile settings and preferences

### Tests Collection
- Test configuration and settings
- Question assignments
- Candidate assignments
- Analytics and statistics

### Questions Collection
- Question content and options
- Media attachments
- Usage statistics
- Subject/topic categorization

### Results Collection
- Test attempts and answers
- Scoring and grading
- Timing information
- Proctoring data

## Security Features

### Authentication
- JWT token-based authentication
- Secure password hashing with bcrypt
- Role-based access control
- Session management

### API Security
- Rate limiting
- Input validation and sanitization
- CORS configuration
- MongoDB injection protection
- XSS protection

### File Upload Security
- File type validation
- File size limits
- Secure file storage
- Path traversal protection

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Ensure MongoDB service is running
   - Check database connection URL in `.env`
   - Verify MongoDB is installed correctly

2. **Port Already in Use**
   - Change PORT in backend `.env` file
   - Kill existing processes using the port
   - Use different ports for development

3. **CORS Issues**
   - Verify CLIENT_URL in backend `.env`
   - Check frontend API base URL
   - Ensure both services are running

4. **WebSocket Connection Issues**
   - Check VITE_SOCKET_URL in frontend `.env`
   - Verify backend server is running
   - Check browser console for errors

### Development Tips

1. **Hot Reloading**
   - Backend uses nodemon for automatic restarts
   - Frontend uses Vite HMR for instant updates

2. **Debugging**
   - Use browser developer tools
   - Check backend console logs
   - Monitor network requests

3. **Database Management**
   - Use MongoDB Compass for GUI
   - Use mongo shell for CLI operations
   - Regular database backups recommended

## Production Deployment

### Environment Variables
Update all environment variables for production:
- Use strong JWT secrets
- Configure production database URLs
- Set NODE_ENV=production
- Use HTTPS URLs

### Database
- Use MongoDB Atlas or dedicated server
- Configure proper indexing
- Set up regular backups
- Monitor performance

### Server
- Use process managers (PM2)
- Configure reverse proxy (Nginx)
- Set up SSL certificates
- Monitor server resources

### Security
- Implement rate limiting
- Use environment-specific secrets
- Regular security audits
- Keep dependencies updated

## Support and Documentation

For additional support:
1. Check the PROJECT_AUDIT.md for detailed technical information
2. Review the ROLE_BASED_SYSTEM.md for authentication details
3. Check the backend API documentation in the code
4. Monitor server logs for debugging information

## License

This project is licensed under the MIT License. See the LICENSE file for details.