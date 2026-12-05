import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../src/app.js';
import {FileOfficeRepository} from '../src/repositories/offices.js';
import {FileUserStore,hashPassword} from '../src/user-store.js';

test('login, permisos, gestión y revocación de editores',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'sig-auth-'));const users=new FileUserStore(join(dir,'users.json'));const offices=new FileOfficeRepository(join(dir,'offices.geojson'));await users.create('dylan',await hashPassword('clave-segura-123'));
 const server=createApp(offices,['http://localhost:5173'],{users}).listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
 try{const addr=server.address();assert.ok(addr&&typeof addr!=='string');const base=`http://127.0.0.1:${addr.port}`;const post=(path:string,body:unknown,token='')=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:5173',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(body)});
  const office=(await offices.list()).features[0];const url=`${base}/api/v1/offices/${office.properties.codigo_provisional}`;const put=(data:unknown,token='')=>fetch(url,{method:'PUT',headers:{'Content-Type':'application/json',Origin:'http://localhost:5173',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(data)});
  assert.equal((await fetch(base+'/api/v1/offices')).status,200);
  const registered=await post('/api/v1/auth/register',{username:'alumno',password:'clave-visitante-123'});assert.equal(registered.status,201);assert.equal((await registered.json()).user.role,'visitor');
  const visitorLogin=await post('/api/v1/auth/login',{username:'alumno',password:'clave-visitante-123'});assert.equal(visitorLogin.status,200);const {token:visitorToken}=await visitorLogin.json();
  assert.equal((await fetch(base+'/api/v1/auth/me',{headers:{Authorization:`Bearer ${visitorToken}`}})).status,200);
  assert.equal((await put(office,visitorToken)).status,401);
  assert.equal((await post('/api/v1/users',{username:'intruso',password:'clave-visitante-123'},visitorToken)).status,403);
  assert.equal((await put(office)).status,401);
  assert.equal((await post('/api/v1/auth/login',{username:'dylan',password:'equivocada-123'})).status,401);
  const login=await post('/api/v1/auth/login',{username:'dylan',password:'clave-segura-123'});assert.equal(login.status,200);const {token}=await login.json();assert.ok(token);
  assert.equal((await put({...office,properties:{...office.properties,tipo:'VICEDECANATURA'}},token)).status,400);
  assert.equal((await put({...office,properties:{...office.properties,piso:'2'}},token)).status,200);
  const created=await post('/api/v1/users',{username:'felipe',password:'otra-clave-segura-123'},token);assert.equal(created.status,201);const {user}=await created.json();
  assert.equal(user.role,'editor');
  const editorLogin=await post('/api/v1/auth/login',{username:'felipe',password:'otra-clave-segura-123'});assert.equal(editorLogin.status,200);const {token:editorToken}=await editorLogin.json();
  assert.equal((await put({...office,properties:{...office.properties,piso:'3'}},editorToken)).status,200);
  assert.equal((await fetch(base+'/api/v1/users',{headers:{Authorization:`Bearer ${editorToken}`}})).status,200);
  const deactivate=await fetch(base+`/api/v1/users/${user.id}`,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,Origin:'http://localhost:5173'},body:JSON.stringify({active:false})});assert.equal(deactivate.status,200);
  const self=(await users.find('dylan'))!;assert.equal((await fetch(base+`/api/v1/users/${self.id}`,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,Origin:'http://localhost:5173'},body:JSON.stringify({active:false})})).status,409);
  assert.equal((await post('/api/v1/auth/logout',{},token)).status,204);assert.equal((await put(office,token)).status,401);
  assert.equal((await new FileUserStore(join(dir,'users.json')).list()).length,3);
 }finally{await new Promise<void>(r=>server.close(()=>r()));await rm(dir,{recursive:true,force:true})}
});
