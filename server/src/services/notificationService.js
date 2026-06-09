const Notification = require('../models/Notification');
const Booking = require('../models/Booking');
const Asset = require('../models/Asset');
const User = require('../models/User');

async function notify(userId, { type, title, message, link }) {
  return Notification.create({ user: userId, type, title, message, link });
}

async function notifyAdmins({ type, title, message, link }) {
  const admins = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(
    admins.map((a) => Notification.create({ user: a._id, type, title, message, link }))
  );
}

async function checkOverdueBookings() {
  const now = new Date();
  const overdueBookings = await Booking.find({
    status: 'approved',
    endDate: { $lt: now },
  });
  for (const b of overdueBookings) {
    b.status = 'overdue';
    await b.save();
    await notify(b.user, {
      type: 'overdue',
      title: 'Asset Overdue',
      message: `Your booked asset is overdue. Please return it as soon as possible.`,
      link: '/bookings',
    });
  }
  // Notify users about upcoming deadlines (within 24h)
  const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const upcoming = await Booking.find({
    status: 'approved',
    endDate: { $gte: now, $lte: soon },
  });
  for (const b of upcoming) {
    const exists = await Notification.findOne({
      user: b.user,
      type: 'deadline',
      link: `/bookings`,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      message: { $regex: b._id.toString() },
    });
    if (!exists) {
      await notify(b.user, {
        type: 'deadline',
        title: 'Return Deadline Approaching',
        message: `Booking ${b._id} is due by ${b.endDate.toLocaleString()}.`,
        link: '/bookings',
      });
    }
  }
}

module.exports = { notify, notifyAdmins, checkOverdueBookings };
