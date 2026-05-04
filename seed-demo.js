#!/usr/bin/env node
/**
 * Seed sample transaction data for demo account
 * Run: node seed-demo.js
 */

import http from 'http';

const API_URL = 'http://localhost:5000';
let sessionCookie = '';

async function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(sessionCookie && { 'Cookie': sessionCookie })
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.headers['set-cookie']) {
          sessionCookie = res.headers['set-cookie'][0];
        }
        resolve({ status: res.statusCode, data, headers: res.headers });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function seedData() {
  console.log('🔐 Logging in as demo user...');
  
  try {
    // Step 1: Login
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      username: 'demo',
      password: 'demo123'
    });

    if (loginRes.status !== 200) {
      console.error('❌ Login failed:', loginRes.status);
      process.exit(1);
    }
    console.log('✅ Login successful!');

    // Step 2: Add transactions
    console.log('\n🔄 Adding 10 sample transactions...');
    
    const now = new Date();
    const transactions = [
      { description: 'Whole Foods Market', amount: 125.50, category: 'Food and Dining', type: 'expense', notes: 'Weekly groceries', daysAgo: 45 },
      { description: 'Salary Deposit', amount: 4500.00, category: 'Income', type: 'income', notes: 'Monthly salary', daysAgo: 40 },
      { description: 'Amazon Purchase', amount: 89.99, category: 'Shopping', type: 'expense', notes: 'Electronics', daysAgo: 35 },
      { description: 'Uber Trip', amount: 25.00, category: 'Transportation', type: 'expense', notes: 'Commute', daysAgo: 30 },
      { description: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', type: 'expense', notes: 'Monthly', daysAgo: 25 },
      { description: 'Electric Bill', amount: 145.00, category: 'Bills and Utilities', type: 'expense', notes: 'Utility', daysAgo: 20 },
      { description: 'Starbucks Coffee', amount: 6.50, category: 'Food and Dining', type: 'expense', notes: 'Coffee', daysAgo: 15 },
      { description: 'Target Shopping', amount: 67.45, category: 'Shopping', type: 'expense', notes: 'Household', daysAgo: 10 },
      { description: 'Pharmacy', amount: 34.99, category: 'Healthcare', type: 'expense', notes: 'Prescription', daysAgo: 5 },
      { description: 'Gas Station', amount: 45.00, category: 'Transportation', type: 'expense', notes: 'Fuel', daysAgo: 0 }
    ];

    let successCount = 0;
    for (const tx of transactions) {
      const txDate = new Date(now.getTime() - tx.daysAgo * 24 * 60 * 60 * 1000).toISOString();
      const txBody = {
        date: txDate,
        description: tx.description,
        amount: tx.amount,
        category: tx.category,
        type: tx.type,
        notes: tx.notes
      };

      try {
        const res = await makeRequest('POST', '/api/transactions', txBody);
        if (res.status === 201 || res.status === 200) {
          console.log(`✅ Added: ${tx.description}`);
          successCount++;
        } else {
          console.log(`❌ Failed: ${tx.description} (${res.status})`);
        }
      } catch (err) {
        console.log(`❌ Failed: ${tx.description} - ${err.message}`);
      }
    }

    console.log('\n📊 Summary: Successfully added', successCount, '/', transactions.length, 'transactions!');
    console.log('🌐 View dashboard: http://localhost:5173/dashboard');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

seedData();
