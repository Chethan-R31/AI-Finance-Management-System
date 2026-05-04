#!/usr/bin/env node

import fetch from 'node-fetch';

const API_URL = 'http://localhost:5000';

async function verify() {
  try {
    // Test health
    console.log('📋 Checking API health...');
    const healthRes = await fetch(`${API_URL}/api/health`);
    console.log('✅ Health:', healthRes.status, healthRes.statusText);

    // Login
    console.log('\n🔐 Logging in as demo...');
    const loginRes = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'demo', password: 'demo123' })
    });
    const loginData = await loginRes.json();
    console.log('✅ Login status:', loginRes.status);
    
    // Get cookie
    const cookie = loginRes.headers.get('set-cookie');
    console.log('🍪 Cookie set:', !!cookie);

    // Get transactions
    if (loginRes.status === 200) {
      console.log('\n📊 Fetching transactions...');
      const txRes = await fetch(`${API_URL}/api/transactions`, {
        headers: { 
          'Cookie': cookie || ''
        }
      });
      const txData = await txRes.json();
      console.log('✅ Got', txData.total || 0, 'transactions');
      if (txData.transactions && txData.transactions.length > 0) {
        console.log('   First transaction:', txData.transactions[0]);
      }
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

verify();
