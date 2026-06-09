const router = require('express').Router();
const { body } = require('express-validator');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/bookingController');

router.use(protect);

router.get('/', c.myBookings);
router.get('/all', adminOnly, c.allBookings);

router.post(
  '/',
  [
    body('assetId').isString().notEmpty(),
    body('quantity').isInt({ min: 1 }),
    body('startDate').isISO8601(),
    body('endDate').isISO8601(),
  ],
  validate,
  c.create
);

router.patch('/:id/approve', adminOnly, c.approve);
router.patch('/:id/reject', adminOnly, c.reject);
router.patch('/:id/return', adminOnly, c.markReturned);
router.patch('/:id/self-return', c.selfReturn);
router.patch('/:id/cancel', c.cancel);

module.exports = router;
