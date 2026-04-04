const jwt = require('jsonwebtoken');
const User = require('../models/User');

function auth(required = true) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization;

       console.log("Authorization Header:", header);

      if (!header || typeof header !== 'string') {
        if (!required) return next();
        return res.status(401).json({ message: 'Authentication required' });
      }

      const parts = header.split(' ');
      if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
        if (!required) return next();
        return res.status(401).json({ message: 'Authentication required' });
      }

      const token = parts[1];

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (!payload || !payload.sub) {
        return res.status(401).json({ message: 'Invalid token payload' });
      }

      const user = await User.findById(payload.sub).select('-password');

      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }

      if (user.status !== 'active') {
        return res.status(403).json({ message: 'Account is inactive' });
      }

      req.user = user;
      req.tokenPayload = payload;

      return next();
    } catch (err) {

      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };
}

module.exports = { auth };