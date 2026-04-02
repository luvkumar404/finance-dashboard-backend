const express = require('express');
const { login } = require('../controllers/authController');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');
const schemas = require('../validators/schemas');

const router = express.Router();

router.post('/login', validate(schemas.login), asyncHandler(login));

module.exports = router;
