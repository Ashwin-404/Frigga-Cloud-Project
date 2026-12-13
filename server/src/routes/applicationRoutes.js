const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/applicationController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('student'), [body('driveId').isMongoId().withMessage('Valid driveId is required')], validate, c.apply);
router.get('/mine', authorize('student'), c.mine);
router.get('/stats', authorize('admin'), c.stats);
router.get('/drive/:driveId', authorize('admin'), [param('driveId').isMongoId().withMessage('Invalid drive ID')], validate, c.byDrive);
router.patch(
  '/:id/status',
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid application ID'),
    body('status').isIn(['applied', 'shortlisted', 'rejected', 'selected']).withMessage('Invalid status'),
  ],
  validate,
  c.updateStatus
);

module.exports = router;
