// scripts/makeAdmin.js
// Usage: node scripts/makeAdmin.js user@example.com
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main(){
  const email = process.argv[2];
  if (!email) {
    console.log('Usage: node scripts/makeAdmin.js user@example.com');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petmarket');
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
  if (!user) {
    console.log('User not found');
  } else {
    console.log('Updated user:', user.email, 'role->', user.role);
  }
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
