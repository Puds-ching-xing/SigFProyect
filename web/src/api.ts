export interface Office {geometry:{type:'Point';coordinates:[number,number]}|null;properties:Record<string,string|number>}
export const apiBase=(import.meta.env.VITE_API_URL||(import.meta.env.DEV?'':'http://localhost:3001')).replace(/\/$/,'');
const base=apiBase;
export async function loadOffices():Promise<Office[]>{const response=await fetch(`${base}/api/v1/offices`);if(!response.ok)throw Error('La API no estÃ¡ disponible');return (await response.json()).features}
export async function loadConfig():Promise<{editing:boolean;localEditing:boolean}>{const response=await fetch(`${base}/api/v1/config`);if(!response.ok)throw Error('ConfiguraciÃ³n no disponible');return response.json()}
export async function saveOffice(office:Office):Promise<Office>{const token=sessionStorage.getItem('sig_editor_session')||'';const response=await fetch(`${base}/api/v1/offices/${encodeURIComponent(String(office.properties.codigo_provisional))}`,{method:'PUT',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(office)});const result=await response.json();if(!response.ok)throw Error(result.error||'No se pudo guardar');return result}

export async function loadLayers():Promise<Array<{name:string;type:'FeatureCollection';features:GeoJSON.Feature[]}>>{const response=await fetch(`${base}/api/v1/layers`);if(!response.ok)throw Error('Capas no disponibles');return (await response.json()).layers}
