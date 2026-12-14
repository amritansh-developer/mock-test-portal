const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Question = require('../models/Question');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const subjects = [
  'dsa-python',
  'core-java',
  'professional-communication',
  'advanced-dbms',
  'advanced-software-engineering'
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to DB for seeding...');

    // Clear existing questions
    await Question.deleteMany({});
    console.log('Cleared existing questions.');

    // Loop through all subjects
    for (const subject of subjects) {
      const filePath = path.join(__dirname, `../../questions/${subject}.json`);
      
      if (fs.existsSync(filePath)) {
        const rawData = fs.readFileSync(filePath);
        const questions = JSON.parse(rawData);
        
        // Add subject field to every question
        const formattedQuestions = questions.map(q => ({ ...q, subject }));
        
        await Question.insertMany(formattedQuestions);
        console.log(`Seeded ${formattedQuestions.length} questions for ${subject}`);
      } else {
        console.log(`Warning: File not found for ${subject} at ${filePath}`);
      }
    }

    console.log('Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();