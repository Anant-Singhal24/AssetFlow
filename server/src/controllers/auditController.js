const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (_req, res) => {
  const logs = await AuditLog.find().populate('actor', 'name email role').sort({ createdAt: -1 }).limit(300);
  res.json({ logs });
});
