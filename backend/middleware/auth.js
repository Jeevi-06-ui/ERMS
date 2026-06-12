const { getAuth } = require('firebase-admin/auth');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const decodedToken = await getAuth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    
    // Fallback for development if keys are not provided yet
    if (!process.env.FIREBASE_PRIVATE_KEY) {
      console.warn('Development mode: Bypassing real verification because FIREBASE_PRIVATE_KEY is missing.');
      req.user = { uid: "dev-placeholder-uid", email: "dev@example.com" };
      return next();
    }
    
    return res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
};

module.exports = { verifyToken };
