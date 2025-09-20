import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes - verify JWT token
export const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    // Check if user is active
    if (!req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Optional authentication - doesn't fail if no token
export const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Token is invalid, but we don't fail the request
      req.user = null;
    }
  }

  next();
};

// Check if user owns the resource or is admin/teacher
export const checkOwnership = (resourceModel) => {
  return async (req, res, next) => {
    try {
      const resource = await resourceModel.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found'
        });
      }

      // Allow if user is admin or teacher
      if (req.user.role === 'admin' || req.user.role === 'teacher') {
        return next();
      }

      // Allow if user owns the resource
      if (resource.creator && resource.creator.toString() === req.user._id.toString()) {
        return next();
      }

      // For candidates, allow access to assigned tests/results
      if (req.user.role === 'candidate') {
        // If it's a test, check if candidate is assigned
        if (resourceModel.modelName === 'Test') {
          const isAssigned = resource.assignedCandidates.some(
            assignment => assignment.candidate.toString() === req.user._id.toString()
          );
          if (isAssigned || resource.settings.isPublic) {
            return next();
          }
        }
        
        // If it's a result, check if it belongs to the candidate
        if (resourceModel.modelName === 'Result' && resource.candidate.toString() === req.user._id.toString()) {
          return next();
        }
      }

      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this resource'
      });
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during authorization check'
      });
    }
  };
};

// Rate limiting for sensitive operations
export const sensitiveOperation = (req, res, next) => {
  // Add additional security checks for sensitive operations
  // like password changes, account deletions, etc.
  
  // Check for suspicious activity patterns
  const suspiciousPatterns = [
    // Multiple rapid requests
    // Unusual IP patterns
    // etc.
  ];

  // Log the sensitive operation
  console.log(`Sensitive operation attempted by user ${req.user._id} at ${new Date()}`);
  
  next();
};

// Middleware to log user activity
export const logActivity = (action) => {
  return (req, res, next) => {
    console.log(`User ${req.user._id} (${req.user.role}) performed action: ${action} at ${new Date()}`);
    
    // Here you could save to an activity log collection
    // ActivityLog.create({
    //   user: req.user._id,
    //   action,
    //   timestamp: new Date(),
    //   ip: req.ip,
    //   userAgent: req.get('User-Agent')
    // });
    
    next();
  };
};