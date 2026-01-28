const axios = require('axios');

async function testAdminAPI() {
  try {
    // First, let's try to log in as admin to get a token
    console.log('Testing admin login...');
    
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const adminToken = loginResponse.data.token;
    console.log('Admin token obtained:', adminToken);
    
    // Now let's test fetching students
    console.log('Testing admin students API...');
    
    const studentsResponse = await axios.get('http://localhost:5001/api/admin/students', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    console.log('Students API Response:', studentsResponse.data);
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
  }
}

testAdminAPI();