// middleware/auth.js
const jwt = require('jsonwebtoken');

exports.authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return res.status(401).json({ error: 'Missing authorization header' });
    }

    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    if (!token) {
      return res.status(401).json({ error: 'Token missing' });
    }

    // ตรวจสอบ Token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        console.error('❌ Invalid token:', err.message);
        return res.status(403).json({ error: 'Invalid or expired token' });
      }

      // decoded จะมีรูปแบบ:
      // { userId, email, role, iat, exp }
      req.user = decoded;

      next();
    });

  } catch (error) {
    console.error('❌ AUTH ERROR:', error);
    return res.status(500).json({ error: 'Internal authentication error' });
  }
};
