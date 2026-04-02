const Record = require('../models/Record');

async function summary(req, res) {
  const [row] = await Record.aggregate([
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        totalExpense: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalIncome: 1,
        totalExpense: 1,
        netBalance: { $subtract: ['$totalIncome', '$totalExpense'] },
      },
    },
  ]);

  res.json(
    row || {
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
    }
  );
}

async function byCategory(req, res) {
  const rows = await Record.aggregate([
    {
      $group: {
        _id: '$category',
        income: {
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        category: '$_id',
        income: 1,
        expense: 1,
        net: { $subtract: ['$income', '$expense'] },
      },
    },
  ]);
  res.json(rows);
}

async function recent(req, res) {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const rows = await Record.aggregate([
    { $sort: { date: -1, createdAt: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdByUser',
        pipeline: [{ $project: { name: 1, email: 1 } }],
      },
    },
    {
      $set: {
        createdBy: { $arrayElemAt: ['$createdByUser', 0] },
      },
    },
    { $project: { createdByUser: 0 } },
  ]);
  res.json(rows);
}

async function trends(req, res) {
  const rows = await Record.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
        },
        income: {
          $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        period: {
          $concat: [
            { $toString: '$_id.year' },
            '-',
            {
              $cond: [
                { $lt: ['$_id.month', 10] },
                { $concat: ['0', { $toString: '$_id.month' }] },
                { $toString: '$_id.month' },
              ],
            },
          ],
        },
        income: 1,
        expense: 1,
        net: { $subtract: ['$income', '$expense'] },
      },
    },
  ]);
  res.json(rows);
}

module.exports = {
  summary,
  byCategory,
  recent,
  trends,
};
