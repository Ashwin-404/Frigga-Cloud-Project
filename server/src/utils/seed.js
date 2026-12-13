// Usage: npm run seed  -> creates the admin user and 3 sample drives (idempotent)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Drive = require('../models/Drive');

(async () => {
  await connectDB();
  const email = process.env.ADMIN_EMAIL;
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ name: 'Placement Admin', email, password: process.env.ADMIN_PASSWORD, role: 'admin' });
    console.log(`Admin created: ${email}`);
  } else console.log('Admin already exists');

  if ((await Drive.countDocuments()) === 0) {
    const next = (days) => new Date(Date.now() + days * 86400000);
    await Drive.insertMany([
      { company: 'Frigga Cloud', title: 'Software Developer Intern', location: 'Remote', package: 6, minCgpa: 7, allowedDepartments: ['CSE', 'IT'], deadline: next(20), description: 'MERN stack internship.', createdBy: admin._id },
      { company: 'Acme Systems', title: 'Embedded Engineer', location: 'Bengaluru', package: 8, minCgpa: 7.5, allowedDepartments: ['ECE', 'EEE'], deadline: next(15), description: 'Firmware and hardware roles.', createdBy: admin._id },
      { company: 'OpenDoor Consulting', title: 'Graduate Analyst', location: 'Chennai', package: 5, minCgpa: 6, allowedDepartments: [], deadline: next(30), description: 'Open to all departments.', createdBy: admin._id },
    ]);
    console.log('Sample drives created');
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
