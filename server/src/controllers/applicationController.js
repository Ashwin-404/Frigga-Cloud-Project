const Application = require('../models/Application');
const Drive = require('../models/Drive');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const checkEligibility = require('../utils/eligibility');

// POST /api/applications  { driveId }   (student)
exports.apply = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.body.driveId);
  if (!drive) return res.status(404).json({ message: 'Drive not found' });
  if (drive.status !== 'open' || drive.deadline < new Date()) {
    return res.status(400).json({ message: 'Applications are closed for this drive' });
  }
  const { eligible, reasons } = checkEligibility(req.user, drive);
  if (!eligible) return res.status(403).json({ message: 'Not eligible: ' + reasons.join('; ') });

  if (await Application.findOne({ student: req.user._id, drive: drive._id })) {
    return res.status(409).json({ message: 'You have already applied to this drive' });
  }
  const application = await Application.create({ student: req.user._id, drive: drive._id });
  res.status(201).json({ application });
});

// GET /api/applications/mine  (student)
exports.mine = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate('drive', 'company title package location deadline')
    .sort({ createdAt: -1 });
  res.json({ applications });
});

// GET /api/applications/drive/:driveId  (admin)
exports.byDrive = asyncHandler(async (req, res) => {
  const applications = await Application.find({ drive: req.params.driveId })
    .populate('student', 'name email department cgpa skills')
    .sort({ createdAt: -1 });
  res.json({ applications });
});

// PATCH /api/applications/:id/status  (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json({ application });
});

// GET /api/applications/stats  (admin)
exports.stats = asyncHandler(async (req, res) => {
  const [students, drives, applications, selected] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Drive.countDocuments(),
    Application.countDocuments(),
    Application.countDocuments({ status: 'selected' }),
  ]);
  res.json({ students, drives, applications, selected });
});
