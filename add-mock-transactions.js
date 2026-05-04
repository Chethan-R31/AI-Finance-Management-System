#!/usr/bin/env node

import http from 'http';
import https from 'https';

const API_URL = 'http://localhost:5000';

function makeRequest(method, path, body = null, cookie = '') {
  return new Promise((resolve, reject) => {
    const url = new URL(API_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(cookie && { 'Cookie': cookie })
      }
    };

    const protocol = url.protocol === 'https:' ? https : http;
    const req = protocol.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const setCookie = res.headers['set-cookie'];
        resolve({ 
          status: res.statusCode, 
          data: data ? JSON.parse(data) : {},
          cookie: setCookie ? setCookie[0].split(';')[0] : null
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function addMockTransactions(username, password) {
  try {
    console.log(`\n🔐 Logging in as ${username}...`);
    
    // Login
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      username,
      password
    });

    if (loginRes.status !== 200) {
      console.error('❌ Login failed:', loginRes.status);
      return;
    }

    console.log('✅ Login successful!');

    if (!loginRes.cookie) {
      console.error('❌ No session cookie received');
      return;
    }

    const cookie = loginRes.cookie;

    // Add mock transactions
    console.log('\n🔄 Adding 10 mock transactions...\n');

    const now = new Date();
    const mockTransactions = [
      { description: 'Whole Foods Market', amount: 125.50, category: 'Food & Dining', type: 'expense', notes: 'Weekly groceries', daysAgo: 45 },
      { description: 'Salary Deposit', amount: 5000.00, category: 'Income', type: 'income', notes: 'Monthly salary', daysAgo: 30 },
      { description: 'Amazon Purchase', amount: 89.99, category: 'Shopping', type: 'expense', notes: 'Electronics', daysAgo: 25 },
      { description: 'Uber Trip', amount: 25.00, category: 'Transportation', type: 'expense', notes: 'Commute', daysAgo: 20 },
      { description: 'Netflix Subscription', amount: 15.99, category: 'Entertainment', type: 'expense', notes: 'Monthly', daysAgo: 15 },
      { description: 'Electric Bill', amount: 145.00, category: 'Bills & Utilities', type: 'expense', notes: 'Utility', daysAgo: 12 },
      { description: 'Starbucks Coffee', amount: 6.50, category: 'Food & Dining', type: 'expense', notes: 'Coffee', daysAgo: 10 },
      { description: 'Target Shopping', amount: 67.45, category: 'Shopping', type: 'expense', notes: 'Household', daysAgo: 8 },
      { description: 'Pharmacy', amount: 34.99, category: 'Healthcare', type: 'expense', notes: 'Prescription', daysAgo: 5 },
      { description: 'Gas Station', amount: 45.00, category: 'Transportation', type: 'expense', notes: 'Fuel', daysAgo: 2 }
    ];

    let successCount = 0;
    for (const tx of mockTransactions) {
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
        const res = await makeRequest('POST', '/api/transactions', txBody, cookie);

        if (res.status === 201 || res.status === 200) {
          console.log(`✅ Added: ${tx.description}`);
          successCount++;
        } else {
          console.log(`❌ Failed: ${tx.description} (${res.status})`);
        }
      } catch (err) {
        console.log(`❌ Error: ${tx.description}`);
      }
    }

    console.log(`\n📊 Summary: Added ${successCount}/${mockTransactions.length} transactions!`);
    console.log(`🌐 View dashboard: http://localhost:5173/dashboard\n`);

  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

// Get credentials from command line or use defaults
const username = process.argv[2] || 'alexjohn456';
const password = process.argv[3] || 'SecurePass123';

addMockTransactions(username, password);
