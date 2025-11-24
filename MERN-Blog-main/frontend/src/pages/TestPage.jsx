import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import api from '../api/axios';

const TestPage = () => {
  const [apiStatus, setApiStatus] = useState('Not tested');
  const [loginStatus, setLoginStatus] = useState('Not tested');
  const [signupStatus, setSignupStatus] = useState('Not tested');
  
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    setSignupData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const testApiConnection = async () => {
    setApiStatus('Testing...');
    try {
      // Test a simple endpoint
      const response = await api.get('/user');
      console.log('API Response:', response);
      setApiStatus('Success: API is connected');
      toast.success('API connection successful');
    } catch (error) {
      console.error('API Error:', error);
      setApiStatus(`Failed: ${error.message}`);
      toast.error(`API connection failed: ${error.message}`);
    }
  };

  const testLogin = async (e) => {
    e.preventDefault();
    setLoginStatus('Testing...');
    try {
      const response = await api.post('/user/login', loginData);
      console.log('Login Response:', response);
      setLoginStatus('Success: Login works');
      toast.success('Login successful');
    } catch (error) {
      console.error('Login Error:', error);
      setLoginStatus(`Failed: ${error.response?.data?.message || error.message}`);
      toast.error(`Login failed: ${error.response?.data?.message || error.message}`);
    }
  };

  const testSignup = async (e) => {
    e.preventDefault();
    setSignupStatus('Testing...');
    try {
      const response = await api.post('/user/register', signupData);
      console.log('Signup Response:', response);
      setSignupStatus('Success: Signup works');
      toast.success('Signup successful');
    } catch (error) {
      console.error('Signup Error:', error);
      setSignupStatus(`Failed: ${error.response?.data?.message || error.message}`);
      toast.error(`Signup failed: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">API Testing Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* API Connection Test */}
        <Card>
          <CardHeader>
            <CardTitle>API Connection Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <p>Status: <span className={apiStatus.includes('Success') ? 'text-green-500' : apiStatus.includes('Failed') ? 'text-red-500' : 'text-gray-500'}>{apiStatus}</span></p>
            </div>
            <Button onClick={testApiConnection}>Test API Connection</Button>
          </CardContent>
        </Card>

        {/* Login Test */}
        <Card>
          <CardHeader>
            <CardTitle>Login Test</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={testLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  value={loginData.email}
                  onChange={handleLoginChange}
                  placeholder="test@example.com" 
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  name="password" 
                  type="password" 
                  value={loginData.password}
                  onChange={handleLoginChange}
                  placeholder="••••••••" 
                />
              </div>
              <div className="mb-4">
                <p>Status: <span className={loginStatus.includes('Success') ? 'text-green-500' : loginStatus.includes('Failed') ? 'text-red-500' : 'text-gray-500'}>{loginStatus}</span></p>
              </div>
              <Button type="submit">Test Login</Button>
            </form>
          </CardContent>
        </Card>

        {/* Signup Test */}
        <Card>
          <CardHeader>
            <CardTitle>Signup Test</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={testSignup} className="space-y-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input 
                  id="firstName" 
                  name="firstName" 
                  value={signupData.firstName}
                  onChange={handleSignupChange}
                  placeholder="John" 
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input 
                  id="lastName" 
                  name="lastName" 
                  value={signupData.lastName}
                  onChange={handleSignupChange}
                  placeholder="Doe" 
                />
              </div>
              <div>
                <Label htmlFor="signupEmail">Email</Label>
                <Input 
                  id="signupEmail" 
                  name="email" 
                  type="email" 
                  value={signupData.email}
                  onChange={handleSignupChange}
                  placeholder="test@example.com" 
                />
              </div>
              <div>
                <Label htmlFor="signupPassword">Password</Label>
                <Input 
                  id="signupPassword" 
                  name="password" 
                  type="password" 
                  value={signupData.password}
                  onChange={handleSignupChange}
                  placeholder="••••••••" 
                />
              </div>
              <div className="mb-4">
                <p>Status: <span className={signupStatus.includes('Success') ? 'text-green-500' : signupStatus.includes('Failed') ? 'text-red-500' : 'text-gray-500'}>{signupStatus}</span></p>
              </div>
              <Button type="submit">Test Signup</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestPage;