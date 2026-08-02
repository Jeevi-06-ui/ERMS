const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined
};

initializeApp({
  credential: cert(serviceAccount)
});

const email = 'admin@jeevix.com';
const password = 'Admin@12345';

async function createAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    let userRecord;
    try {
      console.log('Checking if user exists in Firebase...');
      userRecord = await getAuth().getUserByEmail(email);
      console.log('User already exists in Firebase with UID:', userRecord.uid);
      
      // Update password just in case
      await getAuth().updateUser(userRecord.uid, { password });
      console.log('Password updated in Firebase.');
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        console.log('Creating user in Firebase...');
        userRecord = await getAuth().createUser({
          email,
          password,
          displayName: 'Admin User',
        });
        console.log('Successfully created new user in Firebase:', userRecord.uid);
      } else {
        throw error;
      }
    }

    console.log('Ensuring user exists in MongoDB...');
    const existingMongoUser = await User.findOne({ email });
    if (existingMongoUser) {
      existingMongoUser.firebaseUid = userRecord.uid;
      existingMongoUser.role = 'super_admin';
      await existingMongoUser.save();
      console.log('Updated existing MongoDB user with firebaseUid');
    } else {
      await User.create({
        firebaseUid: userRecord.uid,
        name: 'Admin User',
        email: email,
        role: 'super_admin'
      });
      console.log('Created new user in MongoDB');
    }

    console.log('Done! You can now log in with:');
    console.log('Email:', email);
    console.log('Password:', password);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.disconnect();
    process.exit();
  }
}

createAdmin();
