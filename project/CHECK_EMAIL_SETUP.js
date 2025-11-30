// Quick script to check if email is configured correctly
import dotenv from 'dotenv';
dotenv.config();

console.log('\n📧 Checking Email Configuration...\n');

const checks = {
  'EMAIL_USER': process.env.EMAIL_USER,
  'EMAIL_APP_PASSWORD': process.env.EMAIL_APP_PASSWORD ? '***' + process.env.EMAIL_APP_PASSWORD.slice(-4) : null,
  'FRONTEND_URL': process.env.FRONTEND_URL || 'http://localhost:5173 (default)',
};

let allGood = true;

console.log('Environment Variables:');
console.log('─────────────────────');

for (const [key, value] of Object.entries(checks)) {
  if (key === 'EMAIL_APP_PASSWORD') {
    if (process.env.EMAIL_APP_PASSWORD) {
      console.log(`✅ ${key}: Set (${value})`);
    } else {
      console.log(`❌ ${key}: NOT SET`);
      allGood = false;
    }
  } else if (value && value !== 'http://localhost:5173 (default)') {
    console.log(`✅ ${key}: ${value}`);
  } else if (key === 'FRONTEND_URL') {
    console.log(`⚠️  ${key}: ${value}`);
  } else {
    console.log(`❌ ${key}: NOT SET`);
    allGood = false;
  }
}

console.log('\n─────────────────────\n');

if (allGood) {
  console.log('✅ Email configuration looks good!');
  console.log('   Make sure:');
  console.log('   - EMAIL_USER is your Gmail address');
  console.log('   - EMAIL_APP_PASSWORD is a 16-character Gmail App Password');
  console.log('   - 2-Step Verification is enabled on your Gmail account\n');
} else {
  console.log('❌ Email configuration is incomplete!\n');
  console.log('📝 To fix this:');
  console.log('   1. Create a .env file in the project folder');
  console.log('   2. Copy env.template to .env');
  console.log('   3. Update EMAIL_USER and EMAIL_APP_PASSWORD');
  console.log('   4. See GMAIL_SETUP_STEPS.md for detailed instructions\n');
}

