import {fileURLToPath} from 'node:url';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
export interface Office {type:'Feature';geometry:{type:'Point';coordinates:[number,number]}|null;properties:Record<string,string|number>}
export interface OfficeCollection {type:'FeatureCollection';features:Office[]}
export interface OfficeRepository {list():Promise<OfficeCollection>;update?(id:string,office:Office,actor?:string):Promise<Office|null>;layers?():Promise<unknown[]>}
export class FileOfficeRepository implements OfficeRepository {
 private queue:Promise<unknown>=Promise.resolve();
 constructor(private readonly storagePath=resolve(process.env.DATA_DIR||fileURLToPath(new URL('../../storage',import.meta.url)),'oficinas.geojson')){}
 async list():Promise<OfficeCollection>{try{return JSON.parse(await readFile(this.storagePath,'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;return JSON.parse(await readFile(new URL('../../data/oficinas.geojson',import.meta.url),'utf8'))}}
 async update(id:string,office:Office):Promise<Office|null>{const operation=this.queue.then(async()=>{const data=await this.list();const index=data.features.findIndex(f=>f.properties.codigo_provisional===id);if(index<0)return null;data.features[index]=office;await mkdir(dirname(this.storagePath),{recursive:true});const temp=this.storagePath+'.tmp';await writeFile(temp,JSON.stringify(data,null,2),'utf8');await rename(temp,this.storagePath);return office});this.queue=operation.catch(()=>{});return operation}
}
