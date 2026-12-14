const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Student = require('./models/Student');

// ⚠️ CHANGE THIS PASSWORD
const NEW_ADMIN_PASSWORD = 'Amritansh$15o989';

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to DB...');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(NEW_ADMIN_PASSWORD, salt);

    let admin = await Student.findOne({ rollNumber: 'admin' });

    if (admin) {
      admin.password = hashedPassword;
      admin.role = 'admin'; // ensure role stays admin
      await admin.save();
      console.log('✅ Admin password UPDATED');
    } else {
      admin = new Student({
        name: 'Amritansh Shrivastva',
        rollNumber: 'admin',
        password: hashedPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin CREATED');
    }

    console.log('Login: admin / ' + NEW_ADMIN_PASSWORD);
    process.exit(0);
  })
  .catch(err => { console.error(err); process.exit(1); });