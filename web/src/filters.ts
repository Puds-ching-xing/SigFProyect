import type {Office} from './api';
export interface Filters {query:string; types:string[]; locality:string; location:string}
const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function filterOffices(offices:Office[],filters:Filters):Office[]{return offices.filter(o=>normalize(String(o.properties.facultad)).includes(normalize(filters.query))&&filters.types.includes(String(o.properties.tipo))&&(!filters.locality||o.properties.localidad===filters.locality)&&(!filters.location||(filters.location==='estimated'?o.geometry!==null:o.geometry===null)));}
