const axios = require('axios');

async function testPaymentInitialization() {
  try {
    console.log('Testing payment initialization...');
    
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
      const feeId = fees[0]._id;
      console.log('Using fee ID:', feeId);
      
      // Test initializing payment for a fee
      const studentData = {
        _id: 'test_student_id',
        email: 'test@example.com'
      };
      
      const paymentResponse = await axios.post('http://localhost:5001/api/payments/initialize-fee', {
        feeId: feeId,
        studentId: studentData._id,
        email: studentData.email,
        metadata: {}
      });
      
      console.log('Payment initialization response:', paymentResponse.data);
      console.log('✅ Payment initialization successful!');
    } else {
      console.log('No fees found in database');
    }
  } catch (error) {
    console.error('❌ Payment initialization failed:', error.response?.data || error.message);
  }
}

testPaymentInitialization();