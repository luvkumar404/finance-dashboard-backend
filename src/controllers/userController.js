const User = require('../models/User');
const { AppError } = require('../utils/AppError');

async function listUsers(req, res) {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users.map((u) => u.toSafeJSON()));
}

async function createUser(req, res) {
  const { name, email, password, role } = req.body;
  const user = new User({ name, email, password, role, status: 'active' });
  await user.save();
  res.status(201).json(user.toSafeJSON());
}

async function updateUserRole(req, res) {
  const { id } = req.params;
  const { role } = req.body;
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', 404);
  user.role = role;
  await user.save();
  res.json(user.toSafeJSON());
}

async function updateUserStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', 404);
  user.status = status;
  await user.save();
  res.json(user.toSafeJSON());
}

module.exports = {
  listUsers,
  createUser,
  updateUserRole,
  updateUserStatus,
};
