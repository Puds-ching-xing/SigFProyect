import {loadAccounts} from './accounts.js';
import {FileUserStore,PostgresUserStore,hashPassword,verifyPassword} from './user-store.js';
import {createPool} from './database.js';import {PostgresOfficeRepository} from './repositories/postgres.js';
import {createApp} from './app.js';
import {FileOfficeRepository} from './repositories/offices.js';
const port=Number(process.env.PORT||3001);
const origins=(process.env.CORS_ORIGINS||'http://localhost:5173,http://127.0.0.1:5173').split(',').map(s=>s.trim()).filter(Boolean);
const pool=process.env.DATABASE_URL?createPool():null;
const repository=pool?new PostgresOfficeRepository(pool):new FileOfficeRepository();
await repository.list();
const users=pool?new PostgresUserStore(pool):new FileUserStore();
if(process.env.SIG_BOOTSTRAP_USER&&process.env.SIG_BOOTSTRAP_PASSWORD){
 const username=process.env.SIG_BOOTSTRAP_USER,password=process.env.SIG_BOOTSTRAP_PASSWORD;
 if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username)||password.length<12||password.length>128)throw Error('Credenciales iniciales inválidas');
 if(!(await users.list()).some(account=>account.role==='admin')){
  const existing=await users.find(username);
  if(existing){if(!await verifyPassword(password,existing.passwordHash))throw Error('El usuario inicial existe con otra contraseña');await users.promoteAdmin(existing.id)}
  else await users.create(username,await hashPassword(password),'admin');
 }
}
const server=createApp(repository,origins,{users}).listen(port,process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1',()=>console.log(`API escuchando en ${port}`));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(async()=>{await pool?.end();process.exit(0)}));
