const Record = require('../models/Record');
const { AppError } = require('../utils/AppError');

function buildRecordFilter(query) {
  const filter = {};
  if (query.type) filter.type = query.type;
  if (query.category) filter.category = new RegExp(`^${escapeRegex(query.category)}$`, 'i');
  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) filter.date.$gte = new Date(query.startDate);
    if (query.endDate) filter.date.$lte = new Date(query.endDate);
  }
  return filter;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createRecord(req, res) {
  const record = await Record.create({
    ...req.body,
    createdBy: req.user._id,
  });
  await record.populate('createdBy', 'name email');
  res.status(201).json(record);
}

async function listRecords(req, res) {
  const filter = buildRecordFilter(req.query);
  const records = await Record.find(filter)
    .populate('createdBy', 'name email')
    .sort({ date: -1, createdAt: -1 });
  res.json(records);
}

async function updateRecord(req, res) {
  const record = await Record.findById(req.params.id);
  if (!record) throw new AppError('Record not found', 404);
  Object.assign(record, req.body);
  await record.save();
  await record.populate('createdBy', 'name email');
  res.json(record);
}

async function deleteRecord(req, res) {
  const record = await Record.findByIdAndDelete(req.params.id);
  if (!record) throw new AppError('Record not found', 404);
  res.status(204).send();
}

module.exports = {
  createRecord,
  listRecords,
  updateRecord,
  deleteRecord,
};
