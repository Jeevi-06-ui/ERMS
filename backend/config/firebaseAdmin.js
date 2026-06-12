const { initializeApp, cert } = require('firebase-admin/app');

// In production, use the FIREBASE_PRIVATE_KEY from .env
// For local development placeholders, we mock the initialization if keys are missing
if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Replace literal \n with actual newlines for the private key
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
  console.log('Firebase Admin Initialized');
} else {
  console.warn('Firebase Admin keys missing in .env. Auth verification will be mocked or fail.');
  // Initialize with a mock or default app just so the object exists
  initializeApp({ projectId: "placeholder-project" });
}

module.exports = {}; // Initialization is global in v14
