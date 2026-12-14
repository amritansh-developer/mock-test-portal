const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Student = require('./models/Student');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mockmaster')
  .then(async () => {
    console.log('Connected to DB. Creating admin...');
    const existingAdmin = await Student.findOne({ rollNumber: 'admin' });
    if (existingAdmin) {
      console.log('Admin already exists! Roll: admin, Pass: admin123');
      process.exit(0);
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    const admin = new Student({
      name: 'Amritansh Shrivastva',
      rollNumber: 'admin',
      password: hashedPassword,
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin created! Login: admin / admin123');
    process.exit(0);
  })
  .catch(err => { console.error(err); process.exit(1); });