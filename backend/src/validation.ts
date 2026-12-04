import type {Office} from './repositories/offices.js';
const fields=['facultad','tipo','localidad','responsable_publicado','direccion_referencia','modulo_referencia','piso','horario','telefono_referencia','correo_referencia','precision','fuente','fuente_coordenada','maps','nota_fuente','referencia','servicios','foto_url'];
export function validateOffice(value:unknown,current:Office):Office {
 if(!value||typeof value!=='object')throw Error('Ficha inválida');const raw=value as Record<string,unknown>;const props=raw.properties;if(!props||typeof props!=='object'||Array.isArray(props))throw Error('Faltan los datos de la oficina');
 for(const key of ['codigo_provisional','tipo','grupo_id']){const incoming=(props as Record<string,unknown>)[key];if(incoming!==undefined&&incoming!==current.properties[key])throw Error(`No se puede cambiar ${key} desde el editor`)}
 const output={...current.properties};for(const key of fields){const v=(props as Record<string,unknown>)[key];if(v===undefined)continue;if(typeof v!=='string'||v.length>2000)throw Error(`Campo inválido: ${key}`);output[key]=v.trim()}
 if(!String(output.facultad).trim()||!['DECANATURA','VICEDECANATURA'].includes(String(output.tipo)))throw Error('Facultad y tipo de oficina son obligatorios');
 for(const key of ['fuente','fuente_coordenada','maps','foto_url']){if(output[key]){try{if(new URL(String(output[key])).protocol!=='https:')throw Error()}catch{throw Error(`Usa una URL https válida en ${key}`)}}}
 let geometry:Office['geometry']=null;if(raw.geometry!==null){const g=raw.geometry as {type?:string;coordinates?:unknown[]};if(!g||g.type!=='Point'||!Array.isArray(g.coordinates)||g.coordinates.length!==2||g.coordinates.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Coordenadas inválidas');const [lng,lat]=g.coordinates as [number,number];if(lng< -180||lng>180||lat< -90||lat>90)throw Error('Coordenadas fuera de rango');geometry={type:'Point',coordinates:[lng,lat]}}
 const state=(props as Record<string,unknown>).estado_ubicacion;
 const allowed=['estimacion_sede_general','estimado_edificio','simulado','verificado_fuente','verificado_campo'];
 if(geometry&&!allowed.includes(String(state)))throw Error('Selecciona el estado de la ubicación');
 output.estado_ubicacion=geometry?String(state):'pendiente_georreferenciar';output.latitud=geometry?geometry.coordinates[1]:'';output.longitud=geometry?geometry.coordinates[0]:'';output.actualizado_en=new Date().toISOString();
 return {type:'Feature',geometry,properties:output};
}
