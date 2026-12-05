import {identify,type EditorAccount} from './accounts.js';
import type {UserStore} from './user-store.js';
import {createAuthContext,registerAuthRoutes} from './auth-routes.js';
import {readFile} from 'node:fs/promises';
import express from 'express';import cors from 'cors';import helmet from 'helmet';import {timingSafeEqual} from 'node:crypto';import type {OfficeRepository} from './repositories/offices.js';import {validateOffice} from './validation.js';
const normalize=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
interface Options {accounts?:EditorAccount[];adminToken?:string;localEditing?:boolean;users?:UserStore}
export function createApp(repository:OfficeRepository,origins:string[],options:Options={}) {
 const app=express();app.disable('x-powered-by');app.use(helmet());app.use(cors({origin:origins}));app.use(express.json({limit:'128kb'}));
 const auth=createAuthContext(options.users,origins);const {bearer,editor}=auth;
 app.get('/health',async(_req,res)=>{try{await repository.list();res.json({status:'ok'})}catch{res.status(503).json({error:'Datos no disponibles'})}});
 app.get('/api/v1/config',(_req,res)=>res.json({editing:!!repository.update&&(!!options.users||!!options.adminToken||!!options.accounts?.some(a=>a.rol==='editor')||!!options.localEditing),localEditing:!!options.localEditing&&!options.users}));
 registerAuthRoutes(app,options.users,auth,repository);
 app.get('/api/v1/layers',async(_req,res,next)=>{try{const layers=repository.layers?await repository.layers():await Promise.all(['modulos','sedes','edificios','entradas','senderos','jardines','servicios','accesos_facultades'].map(async name=>({name,...JSON.parse(await readFile(new URL(`../data/layers/${name}.geojson`,import.meta.url),'utf8'))})));res.json({layers})}catch(e){next(e)}});
 app.get('/api/v1/offices',async(req,res,next)=>{try{const data=await repository.list();const q=typeof req.query.q==='string'?normalize(req.query.q):'';const type=typeof req.query.type==='string'?req.query.type:'';res.set('Cache-Control','no-store').json({...data,features:data.features.filter(f=>(!q||normalize(String(f.properties.facultad)).includes(q))&&(!type||f.properties.tipo===type))})}catch(e){next(e)}});
 app.put('/api/v1/offices/:id',async(req,res,next)=>{try{
 const origin=req.get('origin');if(origin&&!origins.includes(origin)){res.status(403).json({error:'Origen no autorizado'});return}
 const token=bearer(req);const expected=options.users?'':options.adminToken||'';const match=!!expected&&Buffer.byteLength(token)===Buffer.byteLength(expected)&&timingSafeEqual(Buffer.from(token),Buffer.from(expected));
 const local=!options.users&&options.localEditing&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress||'')&&req.get('x-sig-editor')==='local';
 const account=options.users?undefined:identify(options.accounts||[],token);const sessionUser=await editor(req);
 if(account?.rol==='lector'){res.status(403).json({error:'Esta cuenta solo puede consultar'});return}
 if(!sessionUser&&account?.rol!=='editor'&&!match&&!local){res.status(401).json({error:'Se requiere sesión de editor'});return}if(!repository.update){res.status(503).json({error:'EdiciÃ³n no disponible'});return}
 const data=await repository.list();const current=data.features.find(f=>f.properties.codigo_provisional===req.params.id);if(!current){res.status(404).json({error:'Oficina no encontrada'});return}
 let office;try{office=validateOffice(req.body,current)}catch(e){res.status(400).json({error:(e as Error).message});return}
 res.json(await repository.update(String(req.params.id),office,sessionUser?.username||account?.usuario||(match?'administrador':'local')));
 }catch(e){next(e)}});
 app.use((_req,res)=>res.status(404).json({error:'Recurso no encontrado'}));app.use((error:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{const status=(error as {status?:number}).status;console.error(error);res.status(status===400||status===413?status:500).json({error:status===413?'La ficha es demasiado grande':status===400?'JSON invÃ¡lido':'No se pudieron procesar los datos'})});return app;
}
