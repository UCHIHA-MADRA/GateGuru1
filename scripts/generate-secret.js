#!/usr/bin/env node

/**
 * Generate a secure random string for use as SESSION_SECRET
 * Run with: node scripts/generate-secret.js
 */

const crypto = require('crypto');

const generateSecret = () => {
  return crypto.randomBytes(32).toString('base64');
};

console.log('\nGenerated SESSION_SECRET for production:');
console.log('----------------------------------------');
console.log(generateSecret());
console.log('----------------------------------------');
console.log('Add this to your .env file as SESSION_SECRET=<generated-value>');
console.log();