// Run only against a LOCAL MongoDB instance. Uses its own randomly named database.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const dbName = `reporter_test_${randomUUID().replaceAll('-', '')}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/${dbName}`;
process.env.JWT_SECRET = randomUUID();
const { app } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { Building } = await import('../src/models/Building.js');
const { Report } = await import('../src/models/Report.js');
const { Notification } = await import('../src/models/Notification.js');
let server;
let count = 0;
async function check(path, status, token, method = 'GET', body) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && {'Content-Type':'application/json'}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  assert.equal(response.status, status, `${method} ${path}`);
  count++;
  return response.status === 204 ? null : response.json();
}
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const password = 'TestOnly123';
  const passwordHash = await bcrypt.hash(password, 4);
  await User.create(['Reporter','Reporter','Technician'].map((role,i)=>({ _id:`test-${i}`, firstName:'Test', lastName:`User${i}`, email:`test${i}@example.test`, role, passwordHash })));
  await Building.create({_id:'test-building',name:'Test Building',number:'B-999',category:'Community'});
  server = await new Promise(resolve => { const s=app.listen(0,'127.0.0.1',()=>resolve(s)); });
  const login = async i => (await check('/auth/login',200,null,'POST',{email:`test${i}@example.test`,password})).token;
  const [owner, other, tech] = await Promise.all([login(0),login(1),login(2)]);
  await check('/reports',401);
  assert.equal((await check('/buildings',200,owner))[0].id,'test-building');
  const body={title:'Test electrical fault',category:'Electrical',priority:'Low',buildingId:'test-building',photo:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xf2cAAAAASUVORK5CYII=',photoName:'test.png'};
  await check('/reports',400,owner,'POST',{...body,category:undefined});
  await check('/reports',400,owner,'POST',{...body,buildingId:'missing'});
  await check('/reports',403,tech,'POST',body);
  const created=await check('/reports',201,owner,'POST',body);
  const path=`/reports/${created.id}`;
  assert.equal((await check(path,200,owner)).photo,body.photo);
  assert.ok((await check('/reports?withPhotos=true',200,owner)).some(r=>r.id===created.id));
  assert.equal((await check('/reports',200,other)).length,0);
  await check(path,404,other);
  await check(`${path}/rate`,409,owner,'POST',{score:7});
  await check(`${path}/accept`,200,tech,'POST');
  await check(`${path}/status`,200,tech,'POST',{status:'Resolved'});
  const notes=await check('/notifications',200,owner);
  assert.ok(notes.some(n=>n.reportId===created.id));
  await check(`/notifications/${notes[0].id}/read`,404,other,'POST');
  assert.equal((await check(`/notifications/${notes[0].id}/read`,200,owner,'POST')).read,true);
  await check('/notifications/read-all',204,owner,'POST');
  assert.ok((await check('/notifications',200,owner)).every(n=>n.read));
  await check(`${path}/rate`,404,other,'POST',{score:5});
  await check(`${path}/rate`,400,owner,'POST',{score:true});
  await check(`${path}/rate`,400,owner,'POST',{score:11});
  const results=await Promise.all([0,10].map(score=>fetch(`http://127.0.0.1:${server.address().port}/api${path}/rate`,{method:'POST',headers:{Authorization:`Bearer ${owner}`,'Content-Type':'application/json'},body:JSON.stringify({score})})));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await Report.findById(created.id)).activity.filter(a=>a.text.startsWith('Rated')).length,1);
  assert.equal(await Notification.countDocuments({userId:'test-2',reportId:created.id}),1);
  assert.ok([0,10].includes((await check(path,200,owner)).rating.score));
  console.log(`PASS: ${count} HTTP checks plus concurrent rating and database assertions`);
} finally {
  if(server) await new Promise(resolve=>server.close(resolve));
  if(mongoose.connection.readyState===1 && mongoose.connection.name===dbName) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
