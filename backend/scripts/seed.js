const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_erp';

async function run() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for seeding');

  const defaults = [
    { name: 'Default Admin', email: 'admin@example.com', password: 'adminpass', role: 'admin' },
    { name: 'Default Faculty', email: 'faculty@example.com', password: 'facultypass', role: 'faculty' },
    { name: 'Default Student', email: 'student@example.com', password: 'studentpass', role: 'student' }
  ];

  for (const u of defaults) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`User already exists: ${u.email}`);
      continue;
    }
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(u.password, salt);
    const user = new User({ name: u.name, email: u.email, password: hashed, role: u.role });
    await user.save();
    console.log(`Created user: ${u.email} (${u.role})`);
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
}

run().catch(err => { console.error(err); process.exit(1); });
