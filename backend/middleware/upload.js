import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ErrorResponse } from './errorHandler.js';

// Ensure upload directories exist
const ensureDirectoryExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = process.env.UPLOAD_PATH || './uploads';
    
    // Create different folders based on file type
    if (file.fieldname === 'avatar') {
      uploadPath = path.join(uploadPath, 'avatars');
    } else if (file.fieldname === 'questionImage') {
      uploadPath = path.join(uploadPath, 'questions', 'images');
    } else if (file.fieldname === 'questionVideo') {
      uploadPath = path.join(uploadPath, 'questions', 'videos');
    } else if (file.fieldname === 'questionAudio') {
      uploadPath = path.join(uploadPath, 'questions', 'audio');
    } else {
      uploadPath = path.join(uploadPath, 'general');
    }
    
    // Ensure directory exists
    ensureDirectoryExists(uploadPath);
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const filename = file.fieldname + '-' + uniqueSuffix + extension;
    cb(null, filename);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Check file type based on fieldname
  if (file.fieldname === 'avatar') {
    // Only allow images for avatars
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new ErrorResponse('Avatar must be an image file', 400), false);
    }
  } else if (file.fieldname === 'questionImage') {
    // Only allow images for question images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new ErrorResponse('Question image must be an image file', 400), false);
    }
  } else if (file.fieldname === 'questionVideo') {
    // Only allow videos for question videos
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new ErrorResponse('Question video must be a video file', 400), false);
    }
  } else if (file.fieldname === 'questionAudio') {
    // Only allow audio for question audio
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new ErrorResponse('Question audio must be an audio file', 400), false);
    }
  } else {
    // For other file types, allow common document formats
    const allowedMimes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ErrorResponse('File type not supported', 400), false);
    }
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 5 // Max 5 files at once
  },
  fileFilter: fileFilter
});

// Middleware for different upload scenarios
export const uploadAvatar = upload.single('avatar');
export const uploadQuestionMedia = upload.fields([
  { name: 'questionImage', maxCount: 1 },
  { name: 'questionVideo', maxCount: 1 },
  { name: 'questionAudio', maxCount: 1 }
]);
export const uploadMultiple = upload.array('files', 5);
export const uploadSingle = upload.single('file');

// Error handling middleware for multer errors
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 5 files.'
      });
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name in file upload.'
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'File upload error: ' + err.message
      });
    }
  }
  
  next(err);
};

// Utility function to delete uploaded files
export const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

// Utility function to get file URL
export const getFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
};