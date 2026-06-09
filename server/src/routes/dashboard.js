const router = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/dashboardController');

router.use(protect);
router.get('/stats', c.stats);

module.exports = router;
