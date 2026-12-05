import {readFile} from 'node:fs/promises';import {createPool} from './database.js';
const pool=createPool();try{for(const name of ['001_sig.sql','002_users.sql','003_admin.sql'])await pool.query(await readFile(new URL(`../migrations/${name}`,import.meta.url),'utf8'));console.log('Migraciones aplicadas')}finally{await pool.end()}
