const Drive = require('../models/Drive');
const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const checkEligibility = require('../utils/eligibility');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIELDS = ['company', 'title', 'description', 'location', 'package', 'minCgpa', 'allowedDepartments', 'deadline', 'status'];

const pickFields = (body) => {
  const data = {};
  FIELDS.forEach((f) => body[f] !== undefined && (data[f] = body[f]));
  if (data.allowedDepartments !== undefined) {
    data.allowedDepartments = (Array.isArray(data.allowedDepartments)
      ? data.allowedDepartments
      : String(data.allowedDepartments).split(','))
      .map((d) => d.trim())
      .filter(Boolean);
  }
  return data;
};

// GET /api/drives?q=&department=&status=&eligible=true
exports.list = asyncHandler(async (req, res) => {
  const { q, department, status, eligible } = req.query;
  const filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { title: rx }];
  }
  if (status) filter.status = status;
  if (department) {
    filter.$and = [
      { $or: [{ allowedDepartments: { $size: 0 } }, { allowedDepartments: new RegExp(`^${escapeRegex(department)}$`, 'i') }] },
    ];
  }

  let drives = await Drive.find(filter).sort({ createdAt: -1 }).lean();

  if (req.user.role === 'student') {
    const appliedIds = new Set((await Application.find({ student: req.user._id }).distinct('drive')).map(String));
    drives = drives.map((d) => ({
      ...d,
      eligibility: checkEligibility(req.user, d),
      applied: appliedIds.has(String(d._id)),
    }));
    if (eligible === 'true') drives = drives.filter((d) => d.eligibility.eligible);
  }
  res.json({ count: drives.length, drives });
});

// GET /api/drives/:id
exports.getOne = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).lean();
  if (!drive) return res.status(404).json({ message: 'Drive not found' });
  if (req.user.role === 'student') drive.eligibility = checkEligibility(req.user, drive);
  res.json({ drive });
});

// POST /api/drives  (admin)
exports.create = asyncHandler(async (req, res) => {
  const drive = await Drive.create({ ...pickFields(req.body), createdBy: req.user._id });
  res.status(201).json({ drive });
});

// PUT /api/drives/:id  (admin)
exports.update = asyncHandler(async (req, res) => {
  const drive = await Drive.findByIdAndUpdate(req.params.id, pickFields(req.body), { new: true, runValidators: true });
  if (!drive) return res.status(404).json({ message: 'Drive not found' });
  res.json({ drive });
});

// DELETE /api/drives/:id  (admin) – also removes its applications
exports.remove = asyncHandler(async (req, res) => {
  const drive = await Drive.findByIdAndDelete(req.params.id);
  if (!drive) return res.status(404).json({ message: 'Drive not found' });
  await Application.deleteMany({ drive: drive._id });
  res.json({ message: 'Drive deleted' });
});
