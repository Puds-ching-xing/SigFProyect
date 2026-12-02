import {readFile} from 'node:fs/promises';import {createPool} from './database.js';
const pool=createPool();try{await pool.query(await readFile(new URL('../migrations/001_sig.sql',import.meta.url),'utf8'));console.log('Migración aplicada')}finally{await pool.end()}
