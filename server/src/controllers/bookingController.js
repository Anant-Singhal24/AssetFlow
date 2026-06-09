const Booking = require('../models/Booking');
const Asset = require('../models/Asset');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { notify, notifyAdmins } = require('../services/notificationService');

const OVERDUE_RATE = 100; // ₹100 per day

exports.myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('asset', 'name category sku image')
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

exports.allBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const q = {};
  if (status) q.status = status;
  const bookings = await Booking.find(q)
    .populate('asset', 'name category sku image')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

exports.create = asyncHandler(async (req, res) => {
  const { assetId, quantity, startDate, endDate, notes } = req.body;
  const asset = await Asset.findById(assetId);
  if (!asset) throw new ApiError(404, 'Asset not found');
  if (quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');
  if (quantity > asset.availableQuantity) {
    throw new ApiError(400, `Only ${asset.availableQuantity} available`);
  }
  const s = new Date(startDate), e = new Date(endDate);
  if (isNaN(s) || isNaN(e) || e <= s) throw new ApiError(400, 'Invalid date range');

  const booking = await Booking.create({
    user: req.user._id,
    asset: asset._id,
    quantity,
    startDate: s,
    endDate: e,
    notes,
    status: 'pending',
  });
  await notifyAdmins({
    type: 'new_request',
    title: 'New Booking Request',
    message: `${req.user.name} requested ${quantity}x ${asset.name}. Review in All Bookings.`,
    link: '/admin/bookings',
  });
  await AuditLog.create({
    actor: req.user._id,
    action: 'booking.create',
    entityType: 'Booking',
    entityId: booking._id,
    metadata: { asset: asset.name, quantity },
  });
  res.status(201).json({ booking });
});

exports.approve = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('asset');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (booking.status !== 'pending') throw new ApiError(400, 'Only pending bookings can be approved');
  const asset = await Asset.findById(booking.asset._id);
  if (booking.quantity > asset.availableQuantity) {
    throw new ApiError(400, `Only ${asset.availableQuantity} available now`);
  }
  asset.availableQuantity -= booking.quantity;
  await asset.save();
  booking.status = 'approved';
  booking.approvedBy = req.user._id;
  await booking.save();

  await notify(booking.user, {
    type: 'approval',
    title: 'Booking Approved',
    message: `Your booking for ${asset.name} (qty ${booking.quantity}) has been approved.`,
    link: '/bookings',
  });
  await AuditLog.create({
    actor: req.user._id,
    action: 'booking.approve',
    entityType: 'Booking',
    entityId: booking._id,
    metadata: { asset: asset.name },
  });
  res.json({ booking });
});

exports.reject = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const booking = await Booking.findById(req.params.id).populate('asset');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (booking.status !== 'pending') throw new ApiError(400, 'Only pending bookings can be rejected');
  booking.status = 'rejected';
  booking.rejectionReason = reason || 'No reason provided';
  booking.approvedBy = req.user._id;
  await booking.save();

  await notify(booking.user, {
    type: 'rejection',
    title: 'Booking Rejected',
    message: `Your booking for ${booking.asset.name} was rejected. Reason: ${booking.rejectionReason}`,
    link: '/bookings',
  });
  await AuditLog.create({
    actor: req.user._id,
    action: 'booking.reject',
    entityType: 'Booking',
    entityId: booking._id,
    metadata: { reason: booking.rejectionReason },
  });
  res.json({ booking });
});

// Admin marks as returned (also used internally)
exports.markReturned = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('asset');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!['approved', 'overdue'].includes(booking.status)) {
    throw new ApiError(400, 'Only approved or overdue bookings can be returned');
  }
  const asset = await Asset.findById(booking.asset._id);
  asset.availableQuantity = Math.min(asset.totalQuantity, asset.availableQuantity + booking.quantity);
  await asset.save();

  const now = new Date();
  let overdueDays = 0;
  let overduePenalty = 0;
  if (booking.status === 'overdue') {
    overdueDays = Math.max(1, Math.ceil((now - booking.endDate) / (1000 * 60 * 60 * 24)));
    overduePenalty = overdueDays * OVERDUE_RATE;
  }

  booking.status = 'returned';
  booking.returnedAt = now;
  booking.overdueDays = overdueDays;
  booking.overduePenalty = overduePenalty;
  await booking.save();

  const penaltyMsg = overduePenalty > 0
    ? ` You were ${overdueDays} day(s) late — a penalty of ₹${overduePenalty} applies.`
    : '';

  await notify(booking.user, {
    type: 'return',
    title: 'Asset Returned',
    message: `Your return of ${asset.name} has been recorded. Thank you!${penaltyMsg}`,
    link: '/bookings',
  });
  await AuditLog.create({
    actor: req.user._id,
    action: 'booking.return',
    entityType: 'Booking',
    entityId: booking._id,
    metadata: { asset: asset.name, overdueDays, overduePenalty },
  });
  res.json({ booking });
});

// User self-initiates return request (marks as returned directly if approved/overdue)
exports.selfReturn = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('asset');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (String(booking.user) !== String(req.user._id)) throw new ApiError(403, 'Not your booking');
  if (!['approved', 'overdue'].includes(booking.status)) {
    throw new ApiError(400, 'Only approved or overdue bookings can be returned');
  }

  const asset = await Asset.findById(booking.asset._id);
  asset.availableQuantity = Math.min(asset.totalQuantity, asset.availableQuantity + booking.quantity);
  await asset.save();

  const now = new Date();
  let overdueDays = 0;
  let overduePenalty = 0;
  if (booking.status === 'overdue') {
    overdueDays = Math.max(1, Math.ceil((now - booking.endDate) / (1000 * 60 * 60 * 24)));
    overduePenalty = overdueDays * OVERDUE_RATE;
  }

  booking.status = 'returned';
  booking.returnedAt = now;
  booking.overdueDays = overdueDays;
  booking.overduePenalty = overduePenalty;
  await booking.save();

  // Notify admins that the asset was returned
  await notifyAdmins({
    type: 'return',
    title: 'Asset Returned by User',
    message: `${req.user.name} returned ${booking.quantity}x ${asset.name}.${overduePenalty > 0 ? ` Overdue ${overdueDays} day(s) — ₹${overduePenalty} penalty.` : ''}`,
    link: '/admin/bookings',
  });

  await AuditLog.create({
    actor: req.user._id,
    action: 'booking.self_return',
    entityType: 'Booking',
    entityId: booking._id,
    metadata: { asset: asset.name, overdueDays, overduePenalty },
  });
  res.json({ booking });
});

exports.cancel = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (String(booking.user) !== String(req.user._id)) throw new ApiError(403, 'Not your booking');
  if (booking.status !== 'pending') throw new ApiError(400, 'Only pending bookings can be cancelled');
  booking.status = 'rejected';
  booking.rejectionReason = 'Cancelled by user';
  await booking.save();
  res.json({ booking });
});
