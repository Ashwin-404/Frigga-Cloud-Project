const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/studentController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/profile', authorize('student'), c.getProfile);
router.put(
  '/profile',
  authorize('student'),
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('department').optional().trim(),
    body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  ],
  validate,
  c.updateProfile
);
router.get('/', authorize('admin'), c.listStudents);

module.exports = router;
