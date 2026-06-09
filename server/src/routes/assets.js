const router = require('express').Router();
const { body } = require('express-validator');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controllers/assetController');

router.use(protect);

router.get('/', c.list);
router.get('/categories', c.categories);
router.get('/:id', c.get);

router.post(
  '/',
  adminOnly,
  [
    body('name').isString().notEmpty(),
    body('category').isString().notEmpty(),
    body('totalQuantity').isInt({ min: 0 }),
  ],
  validate,
  c.create
);

router.patch('/:id', adminOnly, c.update);
router.delete('/:id', adminOnly, c.remove);

module.exports = router;
