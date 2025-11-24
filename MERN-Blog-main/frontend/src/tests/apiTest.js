import api from '../api/axios';

/**
 * Simple API connection test
 * Run this function in the browser console to test the API connection
 */
export const testApiConnection = async () => {
  console.log('Testing API connection...');
  
  try {
    // Test health endpoint
    const response = await api.get('/user/health');
    console.log('API Connection Test Result:', response.data);
    return {
      success: true,
      message: 'API connection successful',
      data: response.data
    };
  } catch (error) {
    console.error('API Connection Test Failed:', error);
    return {
      success: false,
      message: 'API connection failed',
      error: error.message
    };
  }
};

/**
 * Test login functionality
 */
export const testLogin = async (email, password) => {
  console.log('Testing login functionality...');
  
  try {
    const response = await api.post('/user/login', { email, password });
    console.log('Login Test Result:', response.data);
    return {
      success: true,
      message: 'Login successful',
      data: response.data
    };
  } catch (error) {
    console.error('Login Test Failed:', error);
    return {
      success: false,
      message: 'Login failed',
      error: error.message
    };
  }
};

/**
 * Test signup functionality
 */
export const testSignup = async (userData) => {
  console.log('Testing signup functionality...');
  
  try {
    const response = await api.post('/user/register', userData);
    console.log('Signup Test Result:', response.data);
    return {
      success: true,
      message: 'Signup successful',
      data: response.data
    };
  } catch (error) {
    console.error('Signup Test Failed:', error);
    return {
      success: false,
      message: 'Signup failed',
      error: error.message
    };
  }
};

// Export all test functions
export default {
  testApiConnection,
  testLogin,
  testSignup
};