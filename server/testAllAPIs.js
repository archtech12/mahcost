const axios = require('axios');

async function testAPIs() {
  console.log('Testing both student and admin APIs after fixes...\n');
  
  try {
    // Test the base API endpoint
    console.log('1. Testing base API endpoint...');
    const baseResponse = await axios.get('http://localhost:5001/');
    console.log('✓ Base API endpoint working:', baseResponse.data.message);
    
    // Test student login
    console.log('\n2. Testing student login...');
    const studentLoginResponse = await axios.post('http://localhost:5001/api/student/auth/login', {
      email: 'nazifiibrahimgaya@gmail.com',
      password: 'test123' // You'll need to use the correct password
    });
    console.log('✓ Student login response received');
    
    // Test admin login
    console.log('\n3. Testing admin login...');
    const adminLoginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✓ Admin login response received');
    
    // Test student dashboard with token
    console.log('\n4. Testing student dashboard API...');
    const studentToken = studentLoginResponse.data.token;
    const studentDashboardResponse = await axios.get('http://localhost:5001/api/student/dashboard', {
      headers: {
        'Authorization': `Bearer ${studentToken}`
      }
    });
    console.log('✓ Student dashboard API working, found student:', 
      studentDashboardResponse.data.data.student.firstName,
      studentDashboardResponse.data.data.student.lastName);
    
    // Test admin students API with token
    console.log('\n5. Testing admin students API...');
    const adminToken = adminLoginResponse.data.token;
    const adminStudentsResponse = await axios.get('http://localhost:5001/api/admin/students', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    console.log('✓ Admin students API working, found', 
      adminStudentsResponse.data.data.students.length, 'students');
    
    console.log('\n🎉 All API tests passed! The fixes are working correctly.');
    
  } catch (error) {
    console.error('❌ API Test Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('Authentication failed. This might be due to incorrect credentials.');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('Connection refused. Make sure the server is running on port 5001.');
    }
  }
}

testAPIs();