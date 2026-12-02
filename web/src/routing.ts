export interface WalkingRoute { points:[number,number][]; distanceKm:number; durationMinutes:number; instructions:string[] }

function decodePolyline6(encoded:string):[number,number][] {
 const points:[number,number][]=[];let index=0,lat=0,lng=0;
 while(index<encoded.length){
  const values:number[]=[];
  for(let axis=0;axis<2;axis++){
   let shift=0,value=0,byte:number;
   do{if(index>=encoded.length)throw Error('Geometría de ruta incompleta');byte=encoded.charCodeAt(index++)-63;value|=(byte&31)<<shift;shift+=5}while(byte>=32);
   values.push(value&1?~(value>>1):value>>1);
  }
  lat+=values[0];lng+=values[1];points.push([lat/1e6,lng/1e6]);
 }
 return points;
}

export async function walkingRoute(origin:[number,number],destination:[number,number]):Promise<WalkingRoute>{
 const key=import.meta.env.VITE_MAPTILER_KEY?.trim();if(!key)throw Error('Falta configurar la clave de MapTiler');
 const response=await fetch(`https://api.maptiler.com/routing/v1/directions?key=${encodeURIComponent(key)}`,{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({profile:'pedestrian',locations:[{lon:origin[1],lat:origin[0]},{lon:destination[1],lat:destination[0]}],response:{language:'es'}})
 });
 if(!response.ok)throw Error(response.status===403?'La clave no permite calcular rutas':'No se pudo calcular la ruta peatonal');
 const data=await response.json();const legs=data.route?.legs;
 if(!Array.isArray(legs)||!legs.length)throw Error('No hay una ruta peatonal disponible entre esos puntos');
 const points=legs.flatMap((leg:{geometry:string})=>decodePolyline6(leg.geometry));
 if(points.length<2)throw Error('La ruta no contiene un recorrido válido');
 return {points,distanceKm:Number(data.route.summary.totalLength),durationMinutes:Math.max(1,Math.round(Number(data.route.summary.totalTime)/60)),instructions:legs.flatMap((leg:{steps?:Array<{maneuver?:{instruction?:string}}>})=>leg.steps||[]).map((step:{maneuver?:{instruction?:string}})=>step.maneuver?.instruction||'').filter(Boolean)};
}
