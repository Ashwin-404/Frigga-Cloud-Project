module.exports = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  department: u.department,
  cgpa: u.cgpa,
  skills: u.skills,
});
