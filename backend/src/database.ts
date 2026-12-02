import {Pool} from 'pg';
export function createPool(){if(!process.env.DATABASE_URL)throw Error('Falta DATABASE_URL');return new Pool({connectionString:process.env.DATABASE_URL,max:10,connectionTimeoutMillis:10000,ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:true}:undefined})}
