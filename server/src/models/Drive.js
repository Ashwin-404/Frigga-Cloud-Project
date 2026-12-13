const mongoose = require('mongoose');

const driveSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    location: { type: String, default: '' },
    package: { type: Number, min: 0, default: 0 }, // LPA
    minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    allowedDepartments: { type: [String], default: [] }, // empty = all departments
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Drive', driveSchema);
