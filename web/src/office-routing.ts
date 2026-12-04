import type {Office} from './api';
import {walkingRoute,type WalkingRoute} from './routing';

type LatLng=[number,number];
// Llegada frontal indicada por el usuario. No modifica el punto del inventario.
// Aproximación sobre el vía OSM-W163977007, al norte del módulo 236.
const ficctApproach:LatLng=[-17.7758969,-63.1949882];
const ficctEntrance:LatLng=[-17.7760263,-63.1949882];
// Tramo final interpretado de la captura anotada por el usuario, módulo 213.
const contablesAccess:LatLng[]=[
 [-17.7760079,-63.1941212],
 [-17.77616,-63.194126],
 [-17.77617,-63.19424],
 [-17.776245,-63.19429],
 [-17.77636,-63.19429],
 [-17.776414,-63.19415]
];
// Acceso aproximado interpretado de la captura del segundo anillo; no es GPS de puerta.
const juridicasAccess:LatLng[]=[
 [-17.7785216,-63.1932072],[-17.77863,-63.19307],[-17.77881,-63.19311],
 [-17.77886,-63.19291],[-17.77896,-63.19293],[-17.779015,-63.192945]
];
// Aproximación gráfica desde Av. San Martín por la fachada lateral de Hábitat.
const habitatAccess:LatLng[]=[[-17.77026,-63.19208],[-17.77013,-63.19220],[-17.76988,-63.19196]];
export function isHabitat(office:Office){return String(office.properties.facultad)==='Facultad de Ciencias del Hábitat, Diseño y Arte'}
export function isJuridicas(office:Office){return String(office.properties.facultad)==='Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales'}
export function isFicct(office:Office){return String(office.properties.facultad)==='Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones'}
export function isContables(office:Office){return String(office.properties.facultad)==='Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas'}
export function officeRouteDestination(office:Office):LatLng|null{
 if(!office.geometry)return null;
 if(isHabitat(office))return String(office.properties.tipo)==='VICEDECANATURA'?[-17.769930,-63.191898]:[-17.769900,-63.191859];
 if(isJuridicas(office))return [...juridicasAccess.at(-1)!];
 if(isContables(office))return [...contablesAccess.at(-1)!];
 return isFicct(office)?[...ficctEntrance]:[office.geometry.coordinates[1],office.geometry.coordinates[0]];
}
function distanceKm(a:LatLng,b:LatLng){
 const rad=Math.PI/180,dlat=(b[0]-a[0])*rad,dlng=(b[1]-a[1])*rad;
 return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin(dlat/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dlng/2)**2)));
}
export async function walkingRouteToOffice(origin:LatLng,office:Office):Promise<WalkingRoute>{
 const destination=officeRouteDestination(office);
 if(!destination)throw Error('La oficina no tiene ubicación registrada');
 if(isContables(office)||isJuridicas(office)||isHabitat(office)){
  const juridicas=isJuridicas(office),habitat=isHabitat(office),access=habitat?[...habitatAccess,destination]:juridicas?juridicasAccess:contablesAccess;
  const route=await walkingRoute(origin,access[0]);
  let last=route.points.at(-1)!,extra=0;
  if(!last||distanceKm(last,access[0])>.05)throw Error(habitat?'La ruta no alcanzó el acceso de Hábitat desde Av. San Martín. Elegí otro inicio e intentá de nuevo.':juridicas?'La ruta no alcanzó el acceso de Jurídicas desde el segundo anillo. Elegí otro inicio e intentá de nuevo.':'La ruta no alcanzó la vía al norte de Ciencias Contables. Elegí otro inicio e intentá de nuevo.');
  for(const point of access){extra+=distanceKm(last,point);last=point}
  return {...route,points:[...route.points,...access.map(point=>[...point] as LatLng)],distanceKm:route.distanceKm+extra,
   durationMinutes:Math.max(1,Math.round(route.durationMinutes+extra/4.8*60)),
   instructions:[...route.instructions,habitat?'Desde Av. San Martín, rodeá el extremo del edificio y seguí por la fachada opuesta a Manuel Güemes hasta la puerta de la oficina en PB. Acceso aproximado según el croquis, pendiente de verificación.':juridicas?'Desde el segundo anillo, seguí el acceso con giros señalado al bloque de Jurídicas. Decanatura y vicedecanatura están en planta baja; tramo final aproximado según el croquis.':'Desde la vía al norte del módulo 213, seguí el acceso con giros señalado hacia Ciencias Contables. Tramo final aproximado según el dibujo del usuario.']};
 }
 if(!isFicct(office))return walkingRoute(origin,destination);
 const route=await walkingRoute(origin,ficctApproach);
 const last=route.points.at(-1)!;
 // Evita dibujar una conexión larga si el proveedor no llega al sendero frontal.
 if(distanceKm(last,ficctApproach)>.05)throw Error('La ruta no alcanzó el sendero frente a FICCT. Elegí otro punto de inicio e intentá de nuevo.');
 const extra=distanceKm(last,ficctApproach)+distanceKm(ficctApproach,destination);
 return {...route,points:[...route.points,[...ficctApproach],destination],distanceKm:route.distanceKm+extra,
  durationMinutes:Math.max(1,Math.round(route.durationMinutes+extra/4.8*60)),
  instructions:[...route.instructions,'Desde el sendero frente a FICCT, avanzá hacia el acceso frontal señalado. Este último tramo es una referencia indicada por el usuario.']};
}
