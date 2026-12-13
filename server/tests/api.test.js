process.env.JWT_SECRET = 'test_secret';
process.env.CLIENT_URL = 'http://localhost:5173';
jest.setTimeout(60000);

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');

let mongod, adminToken, studentToken, driveId, appId;
const student = { name: 'Asha', email: 'asha@test.com', password: 'secret1', department: 'CSE', cgpa: 6 };

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await User.create({ name: 'Admin', email: 'admin@test.com', password: 'admin123', role: 'admin' });
});
afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Auth', () => {
  test('registers a student (201) and forces role=student', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...student, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
    studentToken = res.body.token;
  });
  test('duplicate email -> 409', async () => {
    expect((await request(app).post('/api/auth/register').send(student)).status).toBe(409);
  });
  test('invalid input -> 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
  });
  test('wrong password -> 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: student.email, password: 'nope123' });
    expect(res.status).toBe(401);
  });
  test('admin login works', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
    expect(res.status).toBe(200);
    adminToken = res.body.token;
  });
  test('no token -> 401', async () => {
    expect((await request(app).get('/api/drives')).status).toBe(401);
  });
});

describe('Drives & RBAC', () => {
  const drive = { company: 'Frigga', title: 'Intern', minCgpa: 7, allowedDepartments: 'CSE, IT', deadline: new Date(Date.now() + 86400000 * 5).toISOString() };

  test('student cannot create drive -> 403', async () => {
    const res = await request(app).post('/api/drives').set('Authorization', `Bearer ${studentToken}`).send(drive);
    expect(res.status).toBe(403);
  });
  test('admin creates drive -> 201', async () => {
    const res = await request(app).post('/api/drives').set('Authorization', `Bearer ${adminToken}`).send(drive);
    expect(res.status).toBe(201);
    expect(res.body.drive.allowedDepartments).toEqual(['CSE', 'IT']);
    driveId = res.body.drive._id;
  });
  test('invalid drive -> 400', async () => {
    const res = await request(app).post('/api/drives').set('Authorization', `Bearer ${adminToken}`).send({ company: 'X' });
    expect(res.status).toBe(400);
  });
  test('search and filter', async () => {
    const h = { Authorization: `Bearer ${studentToken}` };
    expect((await request(app).get('/api/drives?q=frig').set(h)).body.count).toBe(1);
    expect((await request(app).get('/api/drives?q=zzz').set(h)).body.count).toBe(0);
    expect((await request(app).get('/api/drives?department=ECE').set(h)).body.count).toBe(0);
    expect((await request(app).get('/api/drives?eligible=true').set(h)).body.count).toBe(0); // cgpa 6 < 7
  });
});

describe('Applications', () => {
  const h = () => ({ Authorization: `Bearer ${studentToken}` });

  test('ineligible student (CGPA 6 < 7) -> 403', async () => {
    const res = await request(app).post('/api/applications').set(h()).send({ driveId });
    expect(res.status).toBe(403);
  });
  test('profile update makes student eligible', async () => {
    const res = await request(app).put('/api/students/profile').set(h()).send({ cgpa: 7, skills: 'React, Node' });
    expect(res.status).toBe(200);
    expect(res.body.user.skills).toEqual(['React', 'Node']);
  });
  test('eligible student applies -> 201', async () => {
    const res = await request(app).post('/api/applications').set(h()).send({ driveId });
    expect(res.status).toBe(201);
    appId = res.body.application._id;
  });
  test('duplicate apply -> 409', async () => {
    expect((await request(app).post('/api/applications').set(h()).send({ driveId })).status).toBe(409);
  });
  test('student sees application as "applied"', async () => {
    const res = await request(app).get('/api/applications/mine').set(h());
    expect(res.body.applications[0].status).toBe('applied');
  });
  test('student cannot change status -> 403; admin can -> 200', async () => {
    const body = { status: 'shortlisted' };
    expect((await request(app).patch(`/api/applications/${appId}/status`).set(h()).send(body)).status).toBe(403);
    const res = await request(app).patch(`/api/applications/${appId}/status`).set('Authorization', `Bearer ${adminToken}`).send(body);
    expect(res.status).toBe(200);
    expect(res.body.application.status).toBe('shortlisted');
  });
  test('invalid status -> 400', async () => {
    const res = await request(app).patch(`/api/applications/${appId}/status`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'hired' });
    expect(res.status).toBe(400);
  });
  test('deleting a drive -> 200 then 404', async () => {
    const a = { Authorization: `Bearer ${adminToken}` };
    expect((await request(app).delete(`/api/drives/${driveId}`).set(a)).status).toBe(200);
    expect((await request(app).get(`/api/drives/${driveId}`).set(a)).status).toBe(404);
  });
});
