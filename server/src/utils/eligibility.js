// Single source of truth for eligibility. Returns { eligible, reasons[] }
module.exports = (student, drive) => {
  const reasons = [];
  if (student.cgpa < drive.minCgpa) {
    reasons.push(`Minimum CGPA ${drive.minCgpa} required (yours: ${student.cgpa})`);
  }
  const depts = drive.allowedDepartments || [];
  const mine = (student.department || '').toLowerCase();
  if (depts.length && !depts.map((d) => d.toLowerCase()).includes(mine)) {
    reasons.push(`Open only to: ${depts.join(', ')}`);
  }
  return { eligible: reasons.length === 0, reasons };
};
