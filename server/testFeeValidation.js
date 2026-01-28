const axios = require('axios');

async function testFeeValidation() {
  try {
    console.log('Testing fee validation...');
    
    // First, login as admin to get a token
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const adminToken = loginResponse.data.token;
    console.log('Admin token obtained');
    
    // Get the fee ID from the database
    const feesResponse = await axios.get('http://localhost:5001/api/admin/fees', {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    const fees = feesResponse.data.data.fees;
    console.log('Available fees:', fees.length);
    
    if (fees.length > 0) {
      const fee = fees[0];
      console.log('Fee details:');
      console.log('- ID:', fee._id);
      console.log('- Name:', fee.name);
      console.log('- Type:', fee.type);
      console.log('- Amount:', fee.amount);
      console.log('- Is Active:', fee.isActive);
      
      // Test the fee validation logic directly
      // This simulates what happens in the /initialize-fee route
      if (!fee || !fee.isActive) {
        console.log('❌ Fee validation failed: Fee not found or not active');
      } else {
        console.log('✅ Fee validation passed: Fee is valid and active');
      }
      
      // Test accessing the fee by ID
      const feeByIdResponse = await axios.get(`http://localhost:5001/api/admin/fees/${fee._id}`, {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      
      console.log('✅ Fee access by ID successful');
      console.log('Fee from API:', feeByIdResponse.data.data.fee.name);
    } else {
      console.log('No fees found in database');
    }
  } catch (error) {
    console.error('❌ Fee validation test failed:', error.response?.data || error.message);
  }
}

testFeeValidation();