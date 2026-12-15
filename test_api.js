import fetch from 'node-fetch';

async function testMenuAPI() {
  try {
    console.log('Testing menu API...');
    const response = await fetch('http://localhost:3000/api/menu', {
      headers: {
        'Origin': 'http://localhost:4200'
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Response:', data.length, 'items');
      console.log('First item:', data[0]);
    } else {
      console.log('❌ API Error:', response.status, response.statusText);
    }
  } catch (error) {
    console.error('❌ Network Error:', error.message);
  }
}

testMenuAPI();