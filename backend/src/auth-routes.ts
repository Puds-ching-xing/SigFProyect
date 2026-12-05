import type express from 'express';
import {hashPassword, newToken, publicUser, tokenHash, verifyPassword, type User, type UserStore} from './user-store.js';
import type {OfficeRepository} from './repositories/offices.js';

export function createAuthContext(users: UserStore | undefined, origins: string[]) {
  const bearer = (req: express.Request) => req.get('authorization')?.replace(/^Bearer /, '') || '';
  const allowedOrigin = (req: express.Request) => !req.get('origin') || origins.includes(req.get('origin')!);
  const user = async (req: express.Request) => {
    if (!users) return undefined;
    const token = bearer(req);
    if (!token) return undefined;
    const session = await users.getSession(tokenHash(token));
    if (!session) return undefined;
    const user = await users.findById(session.userId);
    return user?.active ? user : undefined;
  };
  const editor = async (req:express.Request) => {const account=await user(req);return account?.role==='editor'||account?.role==='admin'?account:undefined};
  const admin = async (req:express.Request) => {const account=await user(req);return account?.role==='admin'?account:undefined};
  return {bearer, allowedOrigin, editor, admin, user};
}

type AuthContext = ReturnType<typeof createAuthContext>;
const credentials = (value: unknown) => {
  const input = value as Record<string, unknown> | null;
  const username = typeof input?.username === 'string' ? input.username.trim() : '';
  const password = typeof input?.password === 'string' ? input.password : '';
  const valid = /^[a-zA-Z0-9._-]{3,40}$/.test(username) && password.length >= 12 && password.length <= 128;
  return {username, password, valid};
};

export function registerAuthRoutes(app: express.Express, users: UserStore | undefined, auth: AuthContext, repository:OfficeRepository) {
  const {bearer, allowedOrigin, admin, user} = auth;
  const loginFailures = new Map<string, {count: number; until: number}>();
  const registrations = new Map<string, {count: number; until: number}>();

  app.post('/api/v1/auth/register', async (req, res, next) => {
    try {
      if (!users) { res.status(503).json({error: 'Registro no disponible'}); return; }
      if (!allowedOrigin(req)) { res.status(403).json({error: 'Origen no autorizado'}); return; }
      const ip=req.ip||req.socket.remoteAddress||'unknown';
      const recent=registrations.get(ip);
      if(recent && recent.until>Date.now() && recent.count>=3){res.status(429).json({error:'Esperá 15 minutos antes de crear otra cuenta'});return}
      const {username,password,valid}=credentials(req.body);
      if (!valid) { res.status(400).json({error: 'Usuario de 3 a 40 caracteres y contraseña de al menos 12'}); return; }
      if (await users.find(username)) { res.status(409).json({error: 'Nombre de usuario ocupado'}); return; }
      const user=await users.create(username,await hashPassword(password),'visitor');
      registrations.set(ip,{count:(recent?.until && recent.until>Date.now()?recent.count:0)+1,until:Date.now()+15*60*1000});
      res.status(201).json({user:publicUser(user)});
    } catch (error) { next(error); }
  });

  app.post('/api/v1/auth/login', async (req, res, next) => {
    try {
      if (!users) { res.status(503).json({error: 'Acceso no configurado'}); return; }
      if (!allowedOrigin(req)) { res.status(403).json({error: 'Origen no autorizado'}); return; }
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const attempt = loginFailures.get(ip);
      if (attempt && attempt.count >= 5 && attempt.until > Date.now()) {
        res.status(429).json({error: 'Demasiados intentos. Espera 15 minutos.'}); return;
      }
      const {username, password, valid} = credentials(req.body);
      const user = valid ? await users.find(username) : undefined;
      if (!user || !user.active || !await verifyPassword(password, user.passwordHash)) {
        loginFailures.set(ip, {count: (attempt?.until && attempt.until > Date.now() ? attempt.count : 0) + 1, until: Date.now() + 15 * 60 * 1000});
        res.status(401).json({error: 'Credenciales inválidas'}); return;
      }
      loginFailures.delete(ip);
      const token = newToken();
      await users.saveSession({hash: tokenHash(token), userId: user.id, expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()});
      res.json({token, user: publicUser(user)});
    } catch (error) { next(error); }
  });

  app.get('/api/v1/auth/me', async (req, res, next) => {
    try {
      const token = bearer(req);
      const session = users && token ? await users.getSession(tokenHash(token)) : undefined;
      const user = session ? await users?.findById(session.userId) : undefined;
      if (!user?.active) { res.status(401).json({error: 'Sesión no válida'}); return; }
      res.json({user: publicUser(user)});
    } catch (error) { next(error); }
  });

  app.post('/api/v1/auth/logout', async (req, res, next) => {
    try {
      if (!allowedOrigin(req)) { res.status(403).json({error: 'Origen no autorizado'}); return; }
      const token = bearer(req);
      if (users && token) await users.deleteSession(tokenHash(token));
      res.status(204).end();
    } catch (error) { next(error); }
  });

  app.get('/api/v1/favorites',async(req,res,next)=>{try{const account=await user(req);if(!account||!users){res.status(401).json({error:'Ingresá para ver tus favoritos'});return}res.json({codes:await users.listFavorites(account.id)})}catch(error){next(error)}});
  app.put('/api/v1/favorites/:code',async(req,res,next)=>{try{
    if(!allowedOrigin(req)){res.status(403).json({error:'Origen no autorizado'});return}
    const account=await user(req);if(!account||!users){res.status(401).json({error:'Ingresá para guardar favoritos'});return}
    const code=String(req.params.code);if(code.length>100||!(await repository.list()).features.some(f=>f.properties.codigo_provisional===code)){res.status(404).json({error:'Oficina no encontrada'});return}
    await users.setFavorite(account.id,code,true);res.status(204).end();
  }catch(error){next(error)}});
  app.delete('/api/v1/favorites/:code',async(req,res,next)=>{try{if(!allowedOrigin(req)){res.status(403).json({error:'Origen no autorizado'});return}const account=await user(req);if(!account||!users){res.status(401).json({error:'Ingresá para cambiar favoritos'});return}await users.setFavorite(account.id,String(req.params.code),false);res.status(204).end()}catch(error){next(error)}});

  app.get('/api/v1/users', async (req, res, next) => {
    try {
      if (!users || !await admin(req)) { res.status(403).json({error: 'Se requiere administrador'}); return; }
      res.json({users: (await users.list()).map(publicUser)});
    } catch (error) { next(error); }
  });

  app.post('/api/v1/users', async (req, res, next) => {
    try {
      if (!allowedOrigin(req)) { res.status(403).json({error: 'Origen no autorizado'}); return; }
      if (!users || !await admin(req)) { res.status(403).json({error: 'Se requiere administrador'}); return; }
      const {username, password, valid} = credentials(req.body);
      if (!valid) { res.status(400).json({error: 'Usuario inválido o contraseña menor a 12 caracteres'}); return; }
      if (await users.find(username)) { res.status(409).json({error: 'Usuario duplicado'}); return; }
      const role=req.body?.role;
      if(role!=='visitor'&&role!=='editor'){res.status(400).json({error:'Elegí visitante o editor'});return}
      res.status(201).json({user: publicUser(await users.create(username, await hashPassword(password), role))});
    } catch (error) { next(error); }
  });

  app.patch('/api/v1/users/:id', async (req, res, next) => {
    try {
      if (!allowedOrigin(req)) { res.status(403).json({error: 'Origen no autorizado'}); return; }
      if (!users || !await admin(req)) { res.status(403).json({error: 'Se requiere administrador'}); return; }
      const {active, password, role, username} = req.body || {};
      if (typeof active !== 'boolean' && typeof password !== 'string' && role===undefined && username===undefined) { res.status(400).json({error: 'Cambio inválido'}); return; }
      if(role!==undefined&&role!=='visitor'&&role!=='editor'){res.status(400).json({error:'Rol inválido'});return}
      if(username!==undefined&&(typeof username!=='string'||!/^[a-zA-Z0-9._-]{3,40}$/.test(username))){res.status(400).json({error:'Nombre de usuario inválido'});return}
      if (typeof password === 'string' && (password.length < 12 || password.length > 128)) { res.status(400).json({error: 'Contraseña inválida'}); return; }
      const target=await users.findById(String(req.params.id));
      if(!target){res.status(404).json({error:'Usuario no encontrado'});return}
      if(target.role==='admin'){res.status(409).json({error:'La cuenta del administrador único está protegida'});return}
      if(username!==undefined){const duplicate=await users.find(username);if(duplicate&&duplicate.id!==target.id){res.status(409).json({error:'Nombre de usuario ocupado'});return}}
      let user:User|undefined=target;
      if(username!==undefined)user=await users.setUsername(target.id,username);
      if(role!==undefined)user=(await users.setRole(target.id,role))!;
      if (typeof active === 'boolean') user = await users.setActive(String(req.params.id), active);
      if (typeof password === 'string') user = await users.setPassword(String(req.params.id), await hashPassword(password));
      if(!user){res.status(404).json({error:'Usuario no encontrado'});return}
      res.json({user: publicUser(user)});
    } catch (error) {
      if ((error as Error).message.includes('ocupado')||(error as Error).message.includes('administrador único')) res.status(409).json({error: (error as Error).message});
      else next(error);
    }
  });
  app.delete('/api/v1/users/:id',async(req,res,next)=>{try{
    if(!allowedOrigin(req)){res.status(403).json({error:'Origen no autorizado'});return}
    if(!users||!await admin(req)){res.status(403).json({error:'Se requiere administrador'});return}
    const target=await users.findById(String(req.params.id));
    if(!target){res.status(404).json({error:'Usuario no encontrado'});return}
    if(target.role==='admin'){res.status(409).json({error:'El administrador único no puede eliminarse'});return}
    await users.delete(target.id);res.status(204).end();
  }catch(error){next(error)}});
}
