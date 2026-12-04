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
export function isFicct(office:Office){return String(office.properties.facultad)==='Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones'}
export function isContables(office:Office){return String(office.properties.facultad)==='Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas'}
export function officeRouteDestination(office:Office):LatLng|null{
 if(!office.geometry)return null;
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
 if(isContables(office)){
  const route=await walkingRoute(origin,contablesAccess[0]);
  let last=route.points.at(-1)!,extra=0;
  if(distanceKm(last,contablesAccess[0])>.05)throw Error('La ruta no alcanzó la vía al norte de Ciencias Contables. Elegí otro inicio e intentá de nuevo.');
  for(const point of contablesAccess){extra+=distanceKm(last,point);last=point}
  return {...route,points:[...route.points,...contablesAccess.map(point=>[...point] as LatLng)],distanceKm:route.distanceKm+extra,
   durationMinutes:Math.max(1,Math.round(route.durationMinutes+extra/4.8*60)),
   instructions:[...route.instructions,'Desde la vía al norte del módulo 213, seguí el acceso con giros señalado hacia Ciencias Contables. Tramo final aproximado según el dibujo del usuario.']};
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
