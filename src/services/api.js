// API Configuration and Service Layer for Quiz Portal
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class APIError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.response = response;
  }
}

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('token');
  }

  // Set authorization token
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  // Get authorization headers
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: this.getHeaders(),
      ...options
    };

    // Handle FormData for file uploads
    if (options.body instanceof FormData) {
      delete config.headers['Content-Type']; // Let browser set it for FormData
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new APIError(
          data.message || 'An error occurred',
          response.status,
          data
        );
      }

      return data;
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }
      
      // Network or other errors
      throw new APIError(
        'Network error or server unavailable',
        0,
        { error: error.message }
      );
    }
  }

  // HTTP Methods
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data)
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data)
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Authentication APIs
  async register(userData) {
    const response = await this.post('/auth/register', userData);
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  }

  async login(credentials) {
    const response = await this.post('/auth/login', credentials);
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  }

  async demoLogin(email) {
    const response = await this.post('/auth/demo-login', { email });
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  }

  async logout() {
    try {
      await this.post('/auth/logout');
    } finally {
      this.setToken(null);
    }
  }

  async getProfile() {
    return this.get('/auth/me');
  }

  async updateProfile(profileData) {
    return this.put('/auth/updatedetails', profileData);
  }

  async updatePassword(passwordData) {
    return this.put('/auth/updatepassword', passwordData);
  }

  // Test Management APIs
  async getTests(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/tests${queryString ? `?${queryString}` : ''}`);
  }

  async getTest(testId) {
    return this.get(`/tests/${testId}`);
  }

  async createTest(testData) {
    return this.post('/tests', testData);
  }

  async updateTest(testId, testData) {
    return this.put(`/tests/${testId}`, testData);
  }

  async deleteTest(testId) {
    return this.delete(`/tests/${testId}`);
  }

  async getAvailableTests() {
    return this.get('/tests/available');
  }

  async startTest(testId) {
    return this.post(`/tests/${testId}/start`);
  }

  async assignCandidates(testId, candidateData) {
    return this.post(`/tests/${testId}/assign`, candidateData);
  }

  async unassignCandidates(testId, candidateData) {
    return this.delete(`/tests/${testId}/assign`, candidateData);
  }

  async getTestStats(testId) {
    return this.get(`/tests/${testId}/stats`);
  }

  async getTestResults(testId) {
    return this.get(`/tests/${testId}/results`);
  }

  // Question Bank APIs
  async getQuestions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/questions${queryString ? `?${queryString}` : ''}`);
  }

  async getQuestion(questionId) {
    return this.get(`/questions/${questionId}`);
  }

  async createQuestion(questionData) {
    return this.post('/questions', questionData);
  }

  async updateQuestion(questionId, questionData) {
    return this.put(`/questions/${questionId}`, questionData);
  }

  async deleteQuestion(questionId) {
    return this.delete(`/questions/${questionId}`);
  }

  async getQuestionsMetadata() {
    return this.get('/questions/metadata');
  }

  async getQuestionsByFilters(filters) {
    return this.post('/questions/filter', filters);
  }

  async getRandomQuestions(count, filters = {}) {
    return this.post('/questions/random', { count, filters });
  }

  async bulkImportQuestions(questions) {
    return this.post('/questions/bulk-import', { questions });
  }

  // Result Management APIs
  async submitAnswer(resultId, answerData) {
    return this.post(`/results/${resultId}/answer`, answerData);
  }

  async submitTest(resultId, submissionData = {}) {
    return this.post(`/results/${resultId}/submit`, submissionData);
  }

  async getResult(resultId) {
    return this.get(`/results/${resultId}`);
  }

  async getMyCandidateResults() {
    return this.get('/results/my-results');
  }

  async reviewResult(resultId, reviewData) {
    return this.put(`/results/${resultId}/review`, reviewData);
  }

  async addProctoringViolation(resultId, violationData) {
    return this.post(`/results/${resultId}/violation`, violationData);
  }

  // Analytics APIs
  async getTeacherAnalytics() {
    return this.get('/analytics/teacher');
  }

  async getCandidateAnalytics() {
    return this.get('/analytics/candidate');
  }

  // User Management APIs
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.get(`/users${queryString ? `?${queryString}` : ''}`);
  }

  async getUser(userId) {
    return this.get(`/users/${userId}`);
  }

  async updateUser(userId, userData) {
    return this.put(`/users/${userId}`, userData);
  }

  async deleteUser(userId) {
    return this.delete(`/users/${userId}`);
  }

  async getCandidates() {
    return this.get('/users/candidates');
  }

  async getUserStats(userId) {
    return this.get(`/users/${userId}/stats`);
  }

  // File Upload APIs
  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.post('/upload/avatar', formData);
  }

  async uploadQuestionMedia(files) {
    const formData = new FormData();
    if (files.image) formData.append('questionImage', files.image);
    if (files.video) formData.append('questionVideo', files.video);
    if (files.audio) formData.append('questionAudio', files.audio);
    return this.post('/upload/question-media', formData);
  }

  // Health Check
  async healthCheck() {
    return this.get('/health');
  }
}

// Create singleton instance
const apiService = new ApiService();

// Export both the class and instance
export { ApiService, APIError };
export default apiService;