// Uses only a new, disposable LOCAL database, never the configured team database.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
const dbName = `phase5_test_${randomUUID().replaceAll('-', '')}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/${dbName}`;
process.env.JWT_SECRET = randomUUID();
const { app } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { Building } = await import('../src/models/Building.js');
const { Report } = await import('../src/models/Report.js');
const { Notification } = await import('../src/models/Notification.js');
let server, base, count = 0;
async function check(path, status, token, method = 'GET', body) {
  const res = await fetch(`${base}${path}`, {
    method, headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body !== undefined && { 'Content-Type': 'application/json' }) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  assert.equal(res.status, status, `${method} ${path}: ${JSON.stringify(data)}`);
  count++;
  return data;
}
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const password = 'TestOnly123';
  const passwordHash = await bcrypt.hash(password, 4);
  await User.create(['Administrator','Reporter','Technician','Technician'].map((role,i) => ({
    _id: `test-${i}`, firstName: 'Test', lastName: `User${i}`, email: `test${i}@example.test`, role, passwordHash,
  })));
  await Promise.all([User.init(), Building.init(), Report.init(), Notification.init()]);
  server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  base = `http://127.0.0.1:${server.address().port}/api`;
  await check('/health', 200);
  await check('/auth/login', 400, null, 'POST', {});
  await check('/auth/login', 400, null, 'POST', { email: {}, password });
  await check('/auth/login', 401, null, 'POST', { email: 'test0@example.test', password: 'wrong' });
  const logins = await Promise.all([0,1,2,3].map(i => check('/auth/login', 200, null, 'POST', { email: `TEST${i}@example.test`, password })));
  for (const login of logins) assert.equal(login.user.passwordHash, undefined);
  const [admin, reporter, tech, otherTech] = logins.map(l => l.token);
  assert.equal((await check('/auth/me', 200, tech)).id, 'test-2');
  await check('/auth/me', 401, 'invalid');
  await check('/auth/me', 401, jwt.sign({ sub:'test-2' }, process.env.JWT_SECRET, { expiresIn: -1 }));
  await check('/users', 403, tech);
  await check('/users', 200, admin);
  await check('/users', 400, admin, 'POST', { firstName: {} });
  const extra = await check('/users', 201, admin, 'POST', {firstName:'Extra',lastName:'User',email:'extra@example.test',role:'Reporter',password});
  await check(`/users/${extra.id}`, 200, admin);
  await check(`/users/${extra.id}`, 400, admin, 'PUT', {email: []});
  await check(`/users/${extra.id}`, 200, admin, 'PUT', {status:'Inactive'});
  await check('/auth/login', 403, null, 'POST', {email:'extra@example.test',password});
  await check(`/users/${extra.id}`, 204, admin, 'DELETE');
  await check('/users/test-0', 400, admin, 'DELETE');
  await check('/users/test-0', 400, admin, 'PUT', {role:'Reporter'});
  await check('/buildings', 403, tech, 'POST', {});
  await check('/buildings', 400, admin, 'POST', {name:{},number:'B-1',category:'Community'});
  const building = await check('/buildings', 201, admin, 'POST', {name:'Test Hall',number:'B-900',category:'Community'});
  await check('/buildings', 409, admin, 'POST', {name:'Other Hall',number:'B-0900',category:'Community'});
  await check(`/buildings/${building.id}`, 200, reporter);
  await check(`/buildings/${building.id}`, 200, admin, 'PUT', {name:'Test Hall Updated',number:'B-900',category:'Community'});
  const create = () => check('/reports',201,reporter,'POST',{title:'Broken test light',description:'Light does not work.',category:'Electrical',priority:'Low',buildingId:building.id});
  const report = await create();
  const path = `/reports/${report.id}`;
  await check(`/buildings/${building.id}`,409,admin,'DELETE');
  await check('/users/test-1',409,admin,'DELETE');
  await check(path,403,tech,'PUT',{priority:'High'});
  await check(path,400,admin,'PUT',{technicianId:{}});
  await check(`${path}/accept`,403,reporter,'POST');
  await check(`${path}/decline`,200,tech,'POST');
  assert.equal((await check(path,200,tech)).status,'New');
  // Exactly one technician may accept a report, even when requests overlap.
  const raced = await Promise.all([tech,otherTech].map(token => fetch(`${base}${path}/accept`, {method:'POST',headers:{Authorization:`Bearer ${token}`}})));
  assert.deepEqual(raced.map(r=>r.status).sort(),[200,409]);
  const current = await check(path,200,tech);
  const owner = current.technicianId === 'test-2' ? tech : otherTech;
  const outsider = owner === tech ? otherTech : tech;
  assert.equal(current.activity.filter(a=>a.text.startsWith('Accepted')).length,1);
  await check(`${path}/status`,403,outsider,'POST',{status:'Resolved'});
  await check(`${path}/decline`,409,owner,'POST');
  await check(`${path}/status`,409,owner,'POST',{status:'New'});
  await check(`${path}/status`,200,owner,'POST',{status:'In progress'});
  await check(`${path}/status`,409,owner,'POST',{status:'In progress'});
  await check(`${path}/status`,200,owner,'POST',{status:'Resolved'});
  assert.ok((await Report.findById(report.id)).resolvedAt);
  const assigned = await check('/reports?assigned=me',200,owner);
  assert.ok(assigned.every(r=>r.technicianId === current.technicianId));
  await check(`${path}/rate`,200,reporter,'POST',{score:0,comment:'Test rating'});
  await check(`${path}/rate`,409,reporter,'POST',{score:5});
  const second = await create();
  const assignedByAdmin = await check(`/reports/${second.id}`,200,admin,'PUT',{technicianId:'test-2',priority:'High'});
  assert.equal(assignedByAdmin.report.status,'Assigned');
  await check(`/reports/${second.id}/accept`,409,otherTech,'POST');
  await User.updateOne({_id:'test-2'},{$set:{status:'Inactive'}});
  await check('/auth/me',401,tech);
  await check(`/reports/${second.id}`,400,admin,'PUT',{status:'In progress'});
  await User.updateOne({_id:'test-2'},{$set:{status:'Active'}});
  // Notification failure does not turn a successfully saved report into a failed action.
  const originalInsert = Notification.insertMany;
  try {
    Notification.insertMany = async () => { throw new Error('Simulated notification outage'); };
    await check(`/reports/${second.id}/status`,200,tech,'POST',{status:'In progress'});
  } finally { Notification.insertMany = originalInsert; }
  const month = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit'}).format(new Date()).slice(0,7);
  await check(`/statistics?month=${month}`,200,admin);
  await check(`/statistics?month=${month}`,403,tech);
  await check('/statistics?month=bad',400,admin);
  await check('/missing',404,admin);
  await check('/buildings',400,admin,'POST',[]);
  await check(path,204,admin,'DELETE');
  await check(`/reports/${second.id}`,204,admin,'DELETE');
  await check(`/buildings/${building.id}`,204,admin,'DELETE');
  // Delete this test DB before testing the disconnected service response.
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await check('/health',503);
  await check('/reports',503,tech);
  console.log(`PASS: ${count} HTTP checks plus concurrency, permissions and database assertions`);
} finally {
  if (server) await new Promise(resolve=>server.close(resolve));
  if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
