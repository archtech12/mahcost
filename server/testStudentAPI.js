const axios = require('axios');

async function testStudentAPI() {
  try {
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YzVkOGU3NTNiOTA4OWIwNTIxZDQ2OCIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzU4MjM3NTQ0LCJleHAiOjE3NTg4NDIzNDR9.utkOP5J1gphxRUeBG3L9xbv7lZTlg1HH-CMxLp3B6ys';
    
    console.log('Testing student dashboard API...');
    
    const response = await axios.get('http://localhost:5001/api/student/dashboard', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('API Response:', response.data);
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
  }
}

testStudentAPI();