const express = require('express');
const {
  listUsers,
  createUser,
  updateUserRole,
  updateUserStatus,
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.use(auth(true), allowRoles('admin'));

router.get('/', asyncHandler(listUsers));
router.post('/', validate(schemas.createUser), asyncHandler(createUser));
router.patch(
  '/:id/role',
  validate(schemas.mongoId, 'params'),
  validate(schemas.updateUserRole),
  asyncHandler(updateUserRole)
);
router.patch(
  '/:id/status',
  validate(schemas.mongoId, 'params'),
  validate(schemas.updateUserStatus),
  asyncHandler(updateUserStatus)
);

module.exports = router;
