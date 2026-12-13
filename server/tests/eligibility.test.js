const check = require('../src/utils/eligibility');

const drive = { minCgpa: 7, allowedDepartments: ['CSE', 'IT'] };

test('exactly at cutoff is eligible', () => {
  expect(check({ cgpa: 7, department: 'CSE' }, drive).eligible).toBe(true);
});
test('just below cutoff is not eligible', () => {
  const r = check({ cgpa: 6.99, department: 'CSE' }, drive);
  expect(r.eligible).toBe(false);
  expect(r.reasons).toHaveLength(1);
});
test('wrong department is not eligible; match is case-insensitive', () => {
  expect(check({ cgpa: 9, department: 'ECE' }, drive).eligible).toBe(false);
  expect(check({ cgpa: 9, department: 'cse' }, drive).eligible).toBe(true);
});
test('empty allowedDepartments means all departments', () => {
  expect(check({ cgpa: 9, department: 'MECH' }, { minCgpa: 0, allowedDepartments: [] }).eligible).toBe(true);
});
test('both failures are reported', () => {
  expect(check({ cgpa: 5, department: 'ECE' }, drive).reasons).toHaveLength(2);
});
