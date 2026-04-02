const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/AppError');

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }
  if (user.status !== 'active') {
    throw new AppError('Account is inactive', 403);
  }
  const ok = await user.comparePassword(password);
  if (!ok) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.json({
    token,
    user: user.toSafeJSON(),
  });
}

module.exports = { login };
