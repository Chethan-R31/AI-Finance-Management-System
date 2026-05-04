#!/usr/bin/env node

/**
 * Generate random signup credentials
 */

function generateRandomSignup() {
  // Generate random username (3-10 characters)
  const adjectives = ['happy', 'lucky', 'clever', 'swift', 'bright', 'swift', 'calm', 'bold', 'wise', 'keen'];
  const animals = ['panda', 'eagle', 'tiger', 'dragon', 'phoenix', 'wolf', 'bear', 'lion', 'shark', 'raven'];
  const randomAdj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
  const randomNum = Math.floor(Math.random() * 1000);
  
  const username = `${randomAdj}${randomAnimal}${randomNum}`.substring(0, 20);

  // Generate random name
  const firstNames = ['Alex', 'Jordan', 'Casey', 'Morgan', 'Riley', 'Taylor', 'Quinn', 'Avery', 'Blake', 'Drew'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;

  // Generate random email
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'example.com'];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  const email = `${username}@${domain}`;

  // Generate random password (8+ characters with mix)
  const password = `Pass${Math.random().toString(36).substring(2, 8).toUpperCase()}${Math.floor(Math.random() * 1000)}`;

  // Generate random phone number (10 digits)
  const phoneNumber = Math.floor(Math.random() * 9000000000 + 1000000000).toString();

  // Generate random PAN (AAAAA1234B format)
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const pan = 
    letters[Math.floor(Math.random() * 26)] +
    letters[Math.floor(Math.random() * 26)] +
    letters[Math.floor(Math.random() * 26)] +
    letters[Math.floor(Math.random() * 26)] +
    letters[Math.floor(Math.random() * 26)] +
    Math.floor(Math.random() * 10) +
    Math.floor(Math.random() * 10) +
    Math.floor(Math.random() * 10) +
    Math.floor(Math.random() * 10) +
    letters[Math.floor(Math.random() * 26)];

  return {
    name,
    email,
    username,
    password,
    phoneNumber,
    panNumber: pan,
  };
}

// Generate and display credentials
const credentials = generateRandomSignup();

console.log('\n✅ Random Signup Credentials Generated:\n');
console.log('Full Name:    ', credentials.name);
console.log('Email:        ', credentials.email);
console.log('Username:     ', credentials.username);
console.log('Password:     ', credentials.password);
console.log('Phone Number: ', credentials.phoneNumber);
console.log('PAN Number:   ', credentials.panNumber);
console.log('\n📋 Copy these and use them to sign up at: http://localhost:5173/signup\n');
