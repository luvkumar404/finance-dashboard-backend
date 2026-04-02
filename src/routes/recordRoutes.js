const express = require('express');
const {
  createRecord,
  listRecords,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { auth } = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');
const schemas = require('../validators/schemas');

const router = express.Router();

const readRoles = allowRoles('viewer', 'analyst', 'admin');
const writeRoles = allowRoles('analyst', 'admin');

router.use(auth(true));

router.get('/', validate(schemas.recordQuery, 'query'), readRoles, asyncHandler(listRecords));
router.post('/', writeRoles, validate(schemas.recordBody), asyncHandler(createRecord));
router.put(
  '/:id',
  writeRoles,
  validate(schemas.mongoId, 'params'),
  validate(schemas.recordUpdate),
  asyncHandler(updateRecord)
);
router.delete(
  '/:id',
  allowRoles('admin'),
  validate(schemas.mongoId, 'params'),
  asyncHandler(deleteRecord)
);

module.exports = router;
