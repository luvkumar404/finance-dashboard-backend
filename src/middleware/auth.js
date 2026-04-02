const jwt = require('jsonwebtoken');
const User = require('../models/User');

function auth(required = true) {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      if (!required) return next();
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = header.slice(7);
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub);
      if (!user) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      }
      if (user.status !== 'active') {
        return res.status(403).json({ message: 'Account is inactive' });
      }
      req.user = user;
      req.tokenPayload = payload;
      next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };
}

module.exports = { auth };
