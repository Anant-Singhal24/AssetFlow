const Asset = require('../models/Asset');
const Booking = require('../models/Booking');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

exports.stats = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const filter = isAdmin ? {} : { user: req.user._id };

  const [totalAssets, totalUnits, available, pending, approved, overdue, returned, rejected, recent] =
    await Promise.all([
      isAdmin ? Asset.countDocuments() : null,
      isAdmin ? Asset.aggregate([{ $group: { _id: null, t: { $sum: '$totalQuantity' } } }]) : null,
      isAdmin ? Asset.aggregate([{ $group: { _id: null, t: { $sum: '$availableQuantity' } } }]) : null,
      Booking.countDocuments({ ...filter, status: 'pending' }),
      Booking.countDocuments({ ...filter, status: 'approved' }),
      Booking.countDocuments({ ...filter, status: 'overdue' }),
      Booking.countDocuments({ ...filter, status: 'returned' }),
      Booking.countDocuments({ ...filter, status: 'rejected' }),
      Booking.find(filter)
        .populate('asset', 'name category')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

  const byCategory = isAdmin
    ? await Asset.aggregate([
        { $group: { _id: '$category', total: { $sum: '$totalQuantity' }, available: { $sum: '$availableQuantity' } } },
        { $sort: { total: -1 } },
      ])
    : [];

  const totalUsers = isAdmin ? await User.countDocuments() : null;

  res.json({
    role: req.user.role,
    totals: {
      assets: totalAssets,
      units: totalUnits?.[0]?.t || 0,
      available: available?.[0]?.t || 0,
      users: totalUsers,
    },
    bookings: { pending, approved, overdue, returned, rejected },
    byCategory,
    recent,
  });
});
