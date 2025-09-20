#!/usr/bin/env node

/**
 * Quiz Portal Debug and Test Script
 * This script performs comprehensive testing of the application
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);

class QuizPortalDebugger {
  constructor() {
    this.baseDir = process.cwd();
    this.backendDir = path.join(this.baseDir, 'backend');
    this.errors = [];
    this.warnings = [];
    this.successes = [];
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = {
      'error': '❌',
      'warning': '⚠️',
      'success': '✅',
      'info': '📋'
    }[type];
    
    console.log(`${prefix} [${timestamp}] ${message}`);
    
    if (type === 'error') this.errors.push(message);
    if (type === 'warning') this.warnings.push(message);
    if (type === 'success') this.successes.push(message);
  }

  async checkPrerequisites() {
    this.log('🔍 Checking Prerequisites...', 'info');

    // Check Node.js version
    try {
      const { stdout } = await execAsync('node --version');
      const nodeVersion = stdout.trim();
      this.log(`Node.js version: ${nodeVersion}`, 'success');
      
      const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);
      if (majorVersion < 18) {
        this.log('Node.js version should be 18 or higher', 'warning');
      }
    } catch (error) {
      this.log('Node.js not found', 'error');
    }

    // Check MongoDB
    try {
      await execAsync('mongod --version');
      this.log('MongoDB is installed', 'success');
    } catch (error) {
      this.log('MongoDB not found. Please install MongoDB', 'error');
    }

    // Check if MongoDB is running
    try {
      await execAsync('mongo --eval "db.adminCommand(\'ping\')" --quiet');
      this.log('MongoDB is running', 'success');
    } catch (error) {
      this.log('MongoDB is not running. Please start MongoDB service', 'warning');
    }
  }

  async checkFiles() {
    this.log('📁 Checking Required Files...', 'info');

    const requiredFiles = [
      'package.json',
      '.env',
      'backend/package.json',
      'backend/.env',
      'backend/server.js',
      'src/services/api.js',
      'src/contexts/AuthContext.jsx'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(this.baseDir, file);
      if (fs.existsSync(filePath)) {
        this.log(`Found: ${file}`, 'success');
      } else {
        this.log(`Missing: ${file}`, 'error');
      }
    }

    // Check environment variables
    const envPath = path.join(this.baseDir, '.env');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      if (envContent.includes('VITE_API_BASE_URL')) {
        this.log('Frontend environment variables configured', 'success');
      } else {
        this.log('Frontend environment variables missing', 'error');
      }
    }

    const backendEnvPath = path.join(this.backendDir, '.env');
    if (fs.existsSync(backendEnvPath)) {
      const envContent = fs.readFileSync(backendEnvPath, 'utf8');
      if (envContent.includes('MONGODB_URI')) {
        this.log('Backend environment variables configured', 'success');
      } else {
        this.log('Backend environment variables missing', 'error');
      }
    }
  }

  async installDependencies() {
    this.log('📦 Installing Dependencies...', 'info');

    try {
      // Install frontend dependencies
      this.log('Installing frontend dependencies...', 'info');
      await execAsync('npm install');
      this.log('Frontend dependencies installed', 'success');

      // Install backend dependencies
      this.log('Installing backend dependencies...', 'info');
      process.chdir(this.backendDir);
      await execAsync('npm install');
      process.chdir(this.baseDir);
      this.log('Backend dependencies installed', 'success');
    } catch (error) {
      this.log(`Dependency installation failed: ${error.message}`, 'error');
    }
  }

  async testDatabaseConnection() {
    this.log('🗄️ Testing Database Connection...', 'info');

    try {
      // Test MongoDB connection
      const testScript = `
        const mongoose = require('mongoose');
        mongoose.connect('mongodb://localhost:27017/quiz-portal', {
          useNewUrlParser: true,
          useUnifiedTopology: true
        });
        
        mongoose.connection.on('connected', () => {
          console.log('Database connected successfully');
          process.exit(0);
        });
        
        mongoose.connection.on('error', (err) => {
          console.error('Database connection failed:', err.message);
          process.exit(1);
        });
        
        setTimeout(() => {
          console.error('Database connection timeout');
          process.exit(1);
        }, 5000);
      `;

      fs.writeFileSync(path.join(this.backendDir, 'test-db.js'), testScript);
      process.chdir(this.backendDir);
      await execAsync('node test-db.js');
      this.log('Database connection successful', 'success');
      
      // Cleanup
      fs.unlinkSync(path.join(this.backendDir, 'test-db.js'));
      process.chdir(this.baseDir);
    } catch (error) {
      this.log(`Database connection failed: ${error.message}`, 'error');
    }
  }

  async testBackendAPI() {
    this.log('🔧 Testing Backend API...', 'info');

    try {
      // Start backend server for testing
      process.chdir(this.backendDir);
      const backendProcess = exec('npm run dev');
      
      // Wait for server to start
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Test health endpoint
      try {
        const response = await fetch('http://localhost:5000/api/health');
        if (response.ok) {
          this.log('Backend API health check passed', 'success');
        } else {
          this.log('Backend API health check failed', 'error');
        }
      } catch (error) {
        this.log('Backend API not responding', 'error');
      }

      // Test demo login
      try {
        const response = await fetch('http://localhost:5000/api/auth/demo-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'teacher@test.com' })
        });
        
        if (response.ok) {
          this.log('Demo login API working', 'success');
        } else {
          this.log('Demo login API failed', 'error');
        }
      } catch (error) {
        this.log('Demo login API test failed', 'error');
      }

      // Kill backend process
      backendProcess.kill();
      process.chdir(this.baseDir);
      
    } catch (error) {
      this.log(`Backend API test failed: ${error.message}`, 'error');
    }
  }

  async checkFrontendIntegration() {
    this.log('🎨 Checking Frontend Integration...', 'info');

    // Check if API service exists and is properly configured
    const apiServicePath = path.join(this.baseDir, 'src', 'services', 'api.js');
    if (fs.existsSync(apiServicePath)) {
      const apiContent = fs.readFileSync(apiServicePath, 'utf8');
      if (apiContent.includes('VITE_API_BASE_URL')) {
        this.log('API service properly configured', 'success');
      } else {
        this.log('API service configuration issue', 'warning');
      }
    }

    // Check WebSocket service
    const wsServicePath = path.join(this.baseDir, 'src', 'services', 'websocket.js');
    if (fs.existsSync(wsServicePath)) {
      this.log('WebSocket service exists', 'success');
    } else {
      this.log('WebSocket service missing', 'error');
    }

    // Check AuthContext integration
    const authContextPath = path.join(this.baseDir, 'src', 'contexts', 'AuthContext.jsx');
    if (fs.existsSync(authContextPath)) {
      const authContent = fs.readFileSync(authContextPath, 'utf8');
      if (authContent.includes('apiService')) {
        this.log('AuthContext integrated with API', 'success');
      } else {
        this.log('AuthContext not properly integrated', 'warning');
      }
    }
  }

  async generateReport() {
    this.log('📊 Generating Debug Report...', 'info');
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        errors: this.errors.length,
        warnings: this.warnings.length,
        successes: this.successes.length
      },
      details: {
        errors: this.errors,
        warnings: this.warnings,
        successes: this.successes
      },
      recommendations: []
    };

    // Add recommendations based on issues found
    if (this.errors.length > 0) {
      report.recommendations.push('🔴 Critical issues found. Please resolve errors before running the application.');
    }
    
    if (this.warnings.length > 0) {
      report.recommendations.push('🟡 Some warnings detected. Application might work but consider fixing these issues.');
    }

    if (this.errors.length === 0 && this.warnings.length === 0) {
      report.recommendations.push('🟢 All checks passed! Application should work correctly.');
    }

    // Save report
    fs.writeFileSync('debug-report.json', JSON.stringify(report, null, 2));
    this.log('Debug report saved to debug-report.json', 'success');

    // Print summary
    console.log('\n' + '='.repeat(50));
    console.log('🎯 DEBUG SUMMARY');
    console.log('='.repeat(50));
    console.log(`✅ Successes: ${this.successes.length}`);
    console.log(`⚠️  Warnings: ${this.warnings.length}`);
    console.log(`❌ Errors: ${this.errors.length}`);
    console.log('\n📋 Recommendations:');
    report.recommendations.forEach(rec => console.log(`   ${rec}`));
    console.log('='.repeat(50));

    return report;
  }

  async runFullDebug() {
    console.log('🚀 Starting Quiz Portal Debug Process...\n');

    await this.checkPrerequisites();
    await this.checkFiles();
    await this.installDependencies();
    await this.testDatabaseConnection();
    await this.checkFrontendIntegration();

    const report = await this.generateReport();
    return report;
  }
}

// Run debug if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const debugger = new QuizPortalDebugger();
  debugger.runFullDebug().catch(error => {
    console.error('Debug process failed:', error);
    process.exit(1);
  });
}

export default QuizPortalDebugger;