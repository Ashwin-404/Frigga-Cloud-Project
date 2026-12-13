const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/driveController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const driveRules = (required) => {
  const opt = (chain) => (required ? chain : chain.optional());
  return [
    opt(body('company').trim().notEmpty().withMessage('Company is required')),
    opt(body('title').trim().notEmpty().withMessage('Title is required')),
    opt(body('deadline').isISO8601().withMessage('Valid deadline date is required')),
    body('package').optional().isFloat({ min: 0 }).withMessage('Package must be a positive number'),
    body('minCgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('Min CGPA must be between 0 and 10'),
    body('status').optional().isIn(['open', 'closed']).withMessage('Status must be open or closed'),
  ];
};
const idRule = param('id').isMongoId().withMessage('Invalid drive ID');

router.use(protect);
router.get('/', c.list);
router.get('/:id', idRule, validate, c.getOne);
router.post('/', authorize('admin'), driveRules(true), validate, c.create);
router.put('/:id', authorize('admin'), idRule, driveRules(false), validate, c.update);
router.delete('/:id', authorize('admin'), idRule, validate, c.remove);

module.exports = router;
