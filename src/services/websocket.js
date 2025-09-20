import { io } from 'socket.io-client';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000; // Start with 1 second
    this.eventListeners = new Map();
  }

  // Initialize WebSocket connection
  connect(user) {
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    
    try {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        auth: {
          token: localStorage.getItem('token')
        }
      });

      this.setupEventHandlers(user);
      this.isConnected = true;
      
      console.log('WebSocket connection initialized');
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      this.handleReconnect(user);
    }
  }

  // Setup default event handlers
  setupEventHandlers(user) {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      this.isConnected = true;
      this.reconnectAttempts = 0;

      // Join user-specific room and role-based room
      if (user) {
        this.socket.emit('join-room', {
          userId: user.id,
          role: user.role,
          testId: user.currentTestId || null
        });
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason);
      this.isConnected = false;

      // Auto-reconnect if disconnection was not intentional
      if (reason !== 'io client disconnect' && reason !== 'io server disconnect') {
        this.handleReconnect(user);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.isConnected = false;
      this.handleReconnect(user);
    });

    // Test-related events
    this.socket.on('test-completed', (data) => {
      this.emitToListeners('test-completed', data);
    });

    this.socket.on('test-status-update', (data) => {
      this.emitToListeners('test-status-update', data);
    });

    // Proctoring events
    this.socket.on('proctoring-violation', (data) => {
      this.emitToListeners('proctoring-violation', data);
    });

    // Result events
    this.socket.on('result-reviewed', (data) => {
      this.emitToListeners('result-reviewed', data);
    });

    // General notifications
    this.socket.on('notification', (data) => {
      this.emitToListeners('notification', data);
    });
  }

  // Handle reconnection logic
  handleReconnect(user) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      this.emitToListeners('max-reconnect-attempts', {});
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1); // Exponential backoff

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect(user);
    }, delay);
  }

  // Join a specific test room
  joinTestRoom(testId, userId, role) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-room', { testId, userId, role });
    }
  }

  // Send proctoring alert
  sendProctoringAlert(alertData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('proctoring-alert', alertData);
    }
  }

  // Send test status update
  sendTestStatusUpdate(updateData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('test-status-update', updateData);
    }
  }

  // Generic event emission
  emit(event, data) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    }
  }

  // Add event listener
  addEventListener(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event).add(callback);
  }

  // Remove event listener
  removeEventListener(event, callback) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).delete(callback);
    }
  }

  // Emit to all registered listeners
  emitToListeners(event, data) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Disconnect WebSocket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.reconnectAttempts = 0;
      console.log('WebSocket connection closed');
    }
  }

  // Check connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      socketId: this.socket?.id
    };
  }
}

// Create singleton instance
const websocketService = new WebSocketService();

export default websocketService;