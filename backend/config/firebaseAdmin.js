const { initializeApp, cert } = require('firebase-admin/app');

let isInitialized = false;

if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY) {
  try {
    let privateKey = process.env.FIREBASE_PRIVATE_KEY.trim();
    // Remove surrounding double or single quotes if present
    if ((privateKey.startsWith('"') && privateKey.endsWith('"')) || (privateKey.startsWith("'") && privateKey.endsWith("'"))) {
      privateKey = privateKey.slice(1, -1);
    }
    // Convert literal \n strings to actual newlines
    privateKey = privateKey.replace(/\\n/g, '\n');

    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
    });
    console.log('Firebase Admin Initialized successfully');
    isInitialized = true;
  } catch (err) {
    console.error('Failed to initialize Firebase Admin with provided private key:', err.message);
  }
}

if (!isInitialized) {
  console.warn('Firebase Admin keys missing or invalid. Falling back to default app initialization.');
  try {
    initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || "erms-5000f" });
  } catch (e) {
    // App already initialized
  }
}

module.exports = {};

