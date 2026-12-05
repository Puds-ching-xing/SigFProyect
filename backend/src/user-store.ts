import {randomBytes,createHash,scrypt as scryptCallback,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Pool} from 'pg';

const scrypt=promisify(scryptCallback);
export type Role='visitor'|'editor'|'admin';
export interface User {id:string;username:string;passwordHash:string;role:Role;active:boolean;createdAt:string}
export interface Session {hash:string;userId:string;expiresAt:string}
export interface PublicUser {id:string;username:string;role:Role;active:boolean;createdAt:string}
export interface UserStore {
 list():Promise<User[]>;
 find(username:string):Promise<User|undefined>;
 findById(id:string):Promise<User|undefined>;
 create(username:string,passwordHash:string,role?:Role):Promise<User>;
 setRole(id:string,role:'visitor'|'editor'):Promise<User|undefined>;
 setUsername(id:string,username:string):Promise<User|undefined>;
 promoteAdmin(id:string):Promise<User>;
 delete(id:string):Promise<boolean>;
 setActive(id:string,active:boolean):Promise<User|undefined>;
 setPassword(id:string,passwordHash:string):Promise<User|undefined>;
 saveSession(session:Session):Promise<void>;
 getSession(hash:string):Promise<Session|undefined>;
 deleteSession(hash:string):Promise<void>;
 listFavorites(userId:string):Promise<string[]>;
 setFavorite(userId:string,code:string,saved:boolean):Promise<void>;
}
export const publicUser=(user:User):PublicUser=>({id:user.id,username:user.username,role:user.role,active:user.active,createdAt:user.createdAt});
export const tokenHash=(value:string)=>createHash('sha256').update(value).digest('hex');
export const newToken=()=>randomBytes(32).toString('base64url');
export async function hashPassword(password:string){const salt=randomBytes(16).toString('hex');const key=await scrypt(password,salt,64) as Buffer;return `scrypt:${salt}:${key.toString('hex')}`}
export async function verifyPassword(password:string,stored:string){const parts=stored.split(':');if(parts.length!==3||parts[0]!=='scrypt')return false;const expected=Buffer.from(parts[2],'hex');if(expected.length!==64)return false;const actual=await scrypt(password,parts[1],64) as Buffer;return timingSafeEqual(actual,expected)}

interface State {users:User[];sessions:Session[];favorites?:Record<string,string[]>}
export class FileUserStore implements UserStore {
 private queue:Promise<unknown>=Promise.resolve();
 constructor(private readonly path=resolve(process.env.DATA_DIR||fileURLToPath(new URL('../storage',import.meta.url)),'usuarios.json')){}
 private async read():Promise<State>{try{return JSON.parse(await readFile(this.path,'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return {users:[],sessions:[]};throw e}}
 private async change<T>(fn:(state:State)=>T):Promise<T>{const action=this.queue.then(async()=>{const state=await this.read();const result=fn(state);await mkdir(dirname(this.path),{recursive:true});const temp=this.path+'.tmp';await writeFile(temp,JSON.stringify(state,null,2),'utf8');await rename(temp,this.path);return result});this.queue=action.catch(()=>{});return action}
 async list(){return (await this.read()).users}
 async find(username:string){return (await this.list()).find(u=>u.username.toLowerCase()===username.toLowerCase())}
 async findById(id:string){return (await this.list()).find(u=>u.id===id)}
 async create(username:string,passwordHash:string,role:Role='visitor'){return this.change(state=>{if(state.users.some(u=>u.username.toLowerCase()===username.toLowerCase()))throw Error('Usuario duplicado');if(role==='admin'&&state.users.some(u=>u.role==='admin'))throw Error('Ya existe un administrador');const user={id:randomBytes(16).toString('hex'),username,passwordHash,role,active:true,createdAt:new Date().toISOString()};state.users.push(user);return user})}
 async setRole(id:string,role:'visitor'|'editor'){return this.change(state=>{const user=state.users.find(u=>u.id===id);if(!user)return undefined;if(user.role==='admin')throw Error('El administrador único no puede cambiar de rol');user.role=role;state.sessions=state.sessions.filter(s=>s.userId!==id);return user})}
 async setUsername(id:string,username:string){return this.change(state=>{const user=state.users.find(u=>u.id===id);if(!user)return undefined;if(state.users.some(u=>u.id!==id&&u.username.toLowerCase()===username.toLowerCase()))throw Error('Nombre de usuario ocupado');user.username=username;return user})}
 async promoteAdmin(id:string){return this.change(state=>{if(state.users.some(u=>u.role==='admin'))throw Error('Ya existe un administrador');const user=state.users.find(u=>u.id===id);if(!user)throw Error('Usuario no encontrado');user.role='admin';user.active=true;state.sessions=state.sessions.filter(s=>s.userId!==id);return user})}
 async delete(id:string){return this.change(state=>{const index=state.users.findIndex(u=>u.id===id);if(index<0)return false;if(state.users[index].role==='admin')throw Error('El administrador único no puede eliminarse');state.users.splice(index,1);state.sessions=state.sessions.filter(s=>s.userId!==id);delete state.favorites?.[id];return true})}
 async setActive(id:string,active:boolean){return this.change(state=>{const user=state.users.find(u=>u.id===id);if(!user)return undefined;if(user.role==='admin'&&!active)throw Error('El administrador único no puede desactivarse');user.active=active;if(!active)state.sessions=state.sessions.filter(s=>s.userId!==id);return user})}
 async setPassword(id:string,passwordHash:string){return this.change(state=>{const user=state.users.find(u=>u.id===id);if(!user)return undefined;user.passwordHash=passwordHash;state.sessions=state.sessions.filter(s=>s.userId!==id);return user})}
 async saveSession(session:Session){await this.change(state=>{state.sessions=state.sessions.filter(s=>Date.parse(s.expiresAt)>Date.now());state.sessions.push(session)})}
 async getSession(hash:string){return (await this.read()).sessions.find(s=>s.hash===hash&&Date.parse(s.expiresAt)>Date.now())}
 async deleteSession(hash:string){await this.change(state=>{state.sessions=state.sessions.filter(s=>s.hash!==hash)})}
 async listFavorites(userId:string){return (await this.read()).favorites?.[userId]||[]}
 async setFavorite(userId:string,code:string,saved:boolean){await this.change(state=>{state.favorites??={};const items=new Set(state.favorites[userId]||[]);if(saved)items.add(code);else items.delete(code);state.favorites[userId]=[...items]})}
}

const fromRow=(r:Record<string,unknown>):User=>({id:String(r.id),username:String(r.username),passwordHash:String(r.password_hash),role:r.role==='admin'?'admin':r.role==='editor'?'editor':'visitor',active:Boolean(r.active),createdAt:new Date(String(r.created_at)).toISOString()});
export class PostgresUserStore implements UserStore {
 constructor(private readonly pool:Pool){}
 async list(){return (await this.pool.query('SELECT * FROM sig_usuario ORDER BY username')).rows.map(fromRow)}
 async find(username:string){const r=await this.pool.query('SELECT * FROM sig_usuario WHERE lower(username)=lower($1)',[username]);return r.rows[0]?fromRow(r.rows[0]):undefined}
 async findById(id:string){const r=await this.pool.query('SELECT * FROM sig_usuario WHERE id=$1',[id]);return r.rows[0]?fromRow(r.rows[0]):undefined}
 async create(username:string,passwordHash:string,role:Role='visitor'){const r=await this.pool.query('INSERT INTO sig_usuario(username,password_hash,role) VALUES($1,$2,$3) RETURNING *',[username,passwordHash,role]);return fromRow(r.rows[0])}
 async setRole(id:string,role:'visitor'|'editor'){const r=await this.pool.query("UPDATE sig_usuario SET role=$2 WHERE id=$1 AND role<>'admin' RETURNING *",[id,role]);if(r.rows[0])await this.pool.query('DELETE FROM sig_sesion WHERE usuario_id=$1',[id]);return r.rows[0]?fromRow(r.rows[0]):undefined}
 async setUsername(id:string,username:string){const r=await this.pool.query('UPDATE sig_usuario SET username=$2 WHERE id=$1 RETURNING *',[id,username]);return r.rows[0]?fromRow(r.rows[0]):undefined}
 async promoteAdmin(id:string){const r=await this.pool.query("UPDATE sig_usuario SET role='admin',active=true WHERE id=$1 AND NOT EXISTS(SELECT 1 FROM sig_usuario WHERE role='admin') RETURNING *",[id]);if(!r.rows[0])throw Error('Ya existe un administrador o no se encontró el usuario');await this.pool.query('DELETE FROM sig_sesion WHERE usuario_id=$1',[id]);return fromRow(r.rows[0])}
 async delete(id:string){const r=await this.pool.query("DELETE FROM sig_usuario WHERE id=$1 AND role<>'admin' RETURNING id",[id]);return !!r.rows[0]}
 async setActive(id:string,active:boolean){const client=await this.pool.connect();try{await client.query('BEGIN');const r=await client.query('SELECT * FROM sig_usuario WHERE id=$1 FOR UPDATE',[id]);if(!r.rows[0]){await client.query('ROLLBACK');return undefined}if(!active&&r.rows[0].role==='admin')throw Error('El administrador único no puede desactivarse');const updated=await client.query('UPDATE sig_usuario SET active=$2 WHERE id=$1 RETURNING *',[id,active]);if(!active)await client.query('DELETE FROM sig_sesion WHERE usuario_id=$1',[id]);await client.query('COMMIT');return fromRow(updated.rows[0])}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
 async setPassword(id:string,passwordHash:string){const client=await this.pool.connect();try{await client.query('BEGIN');const r=await client.query('UPDATE sig_usuario SET password_hash=$2 WHERE id=$1 RETURNING *',[id,passwordHash]);await client.query('DELETE FROM sig_sesion WHERE usuario_id=$1',[id]);await client.query('COMMIT');return r.rows[0]?fromRow(r.rows[0]):undefined}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
 async saveSession(session:Session){await this.pool.query('INSERT INTO sig_sesion(token_hash,usuario_id,expires_at) VALUES($1,$2,$3)',[session.hash,session.userId,session.expiresAt])}
 async getSession(hash:string){const r=await this.pool.query('SELECT token_hash,usuario_id,expires_at FROM sig_sesion WHERE token_hash=$1 AND expires_at>now()',[hash]);return r.rows[0]?{hash:String(r.rows[0].token_hash),userId:String(r.rows[0].usuario_id),expiresAt:new Date(r.rows[0].expires_at).toISOString()}:undefined}
 async deleteSession(hash:string){await this.pool.query('DELETE FROM sig_sesion WHERE token_hash=$1',[hash])}
 async listFavorites(userId:string){const r=await this.pool.query('SELECT codigo FROM sig_favorito WHERE usuario_id=$1 ORDER BY creado_en DESC',[userId]);return r.rows.map(row=>String(row.codigo))}
 async setFavorite(userId:string,code:string,saved:boolean){if(saved)await this.pool.query('INSERT INTO sig_favorito(usuario_id,codigo) VALUES($1,$2) ON CONFLICT DO NOTHING',[userId,code]);else await this.pool.query('DELETE FROM sig_favorito WHERE usuario_id=$1 AND codigo=$2',[userId,code])}
}
