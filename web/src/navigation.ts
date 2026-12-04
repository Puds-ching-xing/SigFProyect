import L from 'leaflet';
import type {Office} from './api';
import {walkingRouteToOffice,officeRouteDestination,isFicct,isContables,isJuridicas,isHabitat} from './office-routing';

let activeRouteLayer:L.LayerGroup|undefined;
export function navigationPanel(office:Office,map:L.Map):HTMLElement {
 activeRouteLayer?.remove();activeRouteLayer=undefined;
 const panel=document.createElement('section');panel.className='navigation-panel';panel.setAttribute('aria-label','Cómo llegar');
 const heading=document.createElement('h3');heading.textContent='Cómo llegar a pie';panel.append(heading);
 const note=document.createElement('p');note.textContent=office.properties.nivel_geografico==='oficina_exacta'?'Destino: ubicación registrada de la oficina.':'Destino: referencia del módulo o facultad; aún no representa la puerta exacta.';panel.append(note);
 if(!office.geometry){panel.append('Primero hay que registrar la ubicación del destino.');return panel}
 const destination=officeRouteDestination(office)!;
 if(isFicct(office))note.textContent='Destino: acceso frontal de FICCT indicado por el usuario; el último tramo es de referencia, pendiente de verificar en sitio.';
 if(isContables(office))note.textContent='Destino: Ciencias Contables, módulo 213. Entrada desde la vía al norte y giros según el dibujo aportado; tramo final aproximado.';
 if(isJuridicas(office))note.textContent='Destino: entrada de Jurídicas desde el segundo anillo, con giros según el croquis. Ambas oficinas en planta baja; acceso aproximado.';
 if(isHabitat(office))note.textContent='Destino: acceso exterior de Hábitat desde Av. San Martín por la fachada opuesta a Manuel Güemes. Ambas oficinas en PB; tramo final aproximado según el dibujo.';
 const locationButton=document.createElement('button');locationButton.type='button';locationButton.textContent='Ruta desde mi ubicación';locationButton.className='location-button';
 const chooseButton=document.createElement('button');chooseButton.type='button';chooseButton.textContent='Elegir inicio en el mapa';
 const clearButton=document.createElement('button');clearButton.type='button';clearButton.textContent='Quitar ruta';clearButton.hidden=true;
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Tu ubicación se usa para calcular la ruta y no se guarda en nuestra base.';
 const steps=document.createElement('ol');steps.className='route-steps';
 panel.append(locationButton,chooseButton,clearButton,status,steps);
 let routeLayer:L.LayerGroup|undefined;
 let choosing=false,requestId=0;
 const clear=()=>{requestId++;routeLayer?.remove();routeLayer=undefined;steps.replaceChildren();clearButton.hidden=true};
 const show=async(origin:[number,number],accuracy?:number)=>{
  const current=++requestId;status.textContent='Calculando ruta peatonal…';locationButton.disabled=true;chooseButton.disabled=true;
  try{
   const route=await walkingRouteToOffice(origin,office);
   if(current!==requestId||!panel.isConnected)return;
   routeLayer?.remove();
   routeLayer=L.layerGroup([
    L.polyline(route.points,{color:'#fff',weight:9,opacity:.96,interactive:false}),
    L.polyline(route.points,{color:'#2853db',weight:5,opacity:.96,interactive:false}),
    L.circleMarker(origin,{radius:7,color:'#fff',weight:3,fillColor:'#2853db',fillOpacity:1}).bindTooltip('Inicio'),
    L.circleMarker(destination,{radius:7,color:'#fff',weight:3,fillColor:'#d63f3f',fillOpacity:1}).bindTooltip('Destino aproximado')
   ]).addTo(map);
   activeRouteLayer=routeLayer;
   map.fitBounds(L.latLngBounds(route.points),{padding:[45,45],maxZoom:18});
   status.textContent=`${route.distanceKm.toLocaleString('es-BO',{maximumFractionDigits:2})} km · ${route.durationMinutes} min a pie${accuracy?` · GPS ±${Math.round(accuracy)} m`:''}. La ruta termina en la referencia cartográfica.`;
   steps.replaceChildren();for(const instruction of route.instructions){const item=document.createElement('li');item.textContent=instruction;steps.append(item)}
   clearButton.hidden=false;
  }catch(error){if(current===requestId)status.textContent=(error as Error).message}
  finally{if(current===requestId){locationButton.disabled=false;chooseButton.disabled=false}}
 };
 locationButton.onclick=()=>{
  if(!navigator.geolocation){status.textContent='Este navegador no ofrece ubicación. Elegí un punto inicial en el mapa.';return}
  locationButton.disabled=true;status.textContent='Solicitando tu ubicación…';
  navigator.geolocation.getCurrentPosition(({coords})=>{locationButton.disabled=false;void show([coords.latitude,coords.longitude],coords.accuracy)},error=>{locationButton.disabled=false;status.textContent=error.code===1?'Permiso de ubicación denegado. Elegí un punto inicial en el mapa.':'No se pudo obtener la ubicación. Intentá de nuevo o elegí un punto inicial en el mapa.'},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
 };
 const finishChoosing=()=>{choosing=false;map.getContainer().classList.remove('picking-route');map.off('click',onMapClick);document.removeEventListener('keydown',onKeyDown)};
 const onMapClick=(event:L.LeafletMouseEvent)=>{if(!choosing)return;finishChoosing();void show([event.latlng.lat,event.latlng.lng])};
 const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape'){finishChoosing();status.textContent='Selección de origen cancelada.'}};
 chooseButton.onclick=()=>{choosing=true;status.textContent='Hacé clic en el mapa para elegir el punto de partida. Escape cancela.';map.getContainer().classList.add('picking-route');map.once('click',onMapClick);document.addEventListener('keydown',onKeyDown)};
 clearButton.onclick=()=>{clear();status.textContent='Ruta retirada del mapa.'};
 return panel;
}
