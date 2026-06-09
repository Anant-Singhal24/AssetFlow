const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const c = require('../controllers/auditController');

router.use(protect, adminOnly);
router.get('/', c.list);

module.exports = router;
