const express = require('express');
const {
  summary,
  byCategory,
  recent,
  trends,
} = require('../controllers/dashboardController');
const { auth } = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');
const schemas = require('../validators/schemas');

const router = express.Router();

const allRoles = allowRoles('viewer', 'analyst', 'admin');

router.use(auth(true), allRoles);

router.get('/summary', asyncHandler(summary));
router.get('/category', asyncHandler(byCategory));
router.get(
  '/recent',
  validate(schemas.dashboardRecent, 'query'),
  asyncHandler(recent)
);
router.get('/trends', asyncHandler(trends));

module.exports = router;
