import {showFacultyMarker} from './faculty-presentation';
import {campusRoofsLayer,campusShadows,campusTreesLayer} from './campus-exteriors';
import {courtMarkings} from './court-markings';
import {indoorFacultyForName} from './indoor-registry';
import {pathStyle} from './path-style';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import './view3d.css';
import {loadLayers,loadOffices,type Office} from './api';
import {walkingRouteToOffice,isFicct,isContables,isJuridicas,isHabitat} from './office-routing';

maplibregl.setWorkerUrl(workerUrl);
const center:[number,number]=[-63.1958,-17.7757];
const maptilerKey=import.meta.env.VITE_MAPTILER_KEY?.trim();
const map=new maplibregl.Map({
  container:'map3d',
  style:'https://tiles.openfreemap.org/styles/bright',
  center,
  zoom:16.5,
  pitch:55,
  bearing:-20,
  maxPitch:75,
  canvasContextAttributes:{antialias:true}
});
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'bottom-right');
const infoPanel=document.querySelector<HTMLElement>('#info3d')!;
const info=document.querySelector<HTMLElement>('#info3d-body')!;
const backInfo=document.querySelector<HTMLButtonElement>('#back-info3d')!;
const toggleInfo=document.querySelector<HTMLButtonElement>('#toggle-info3d')!;
const facultySearch=document.querySelector<HTMLInputElement>('#faculty-search3d')!;
const facultyResults=document.querySelector<HTMLElement>('#faculty-results3d')!;
function revealInfo(){
  infoPanel.classList.remove('is-collapsed');
  toggleInfo.setAttribute('aria-expanded','true');toggleInfo.setAttribute('aria-label','Plegar ficha');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    info.getAnimations().forEach(animation=>animation.cancel());
    info.animate([{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.16,1,.3,1)'});
  }
}
function showIntro(){clearRoute();backInfo.hidden=true;infoPanel.classList.remove('is-selected');info.replaceChildren(text('h1','Encontrá una oficina'),text('p','Seleccioná un módulo azul para ver la decanatura y vicedecanatura de su facultad.'));revealInfo()}
backInfo.onclick=showIntro;
toggleInfo.onclick=()=>{const collapsed=infoPanel.classList.toggle('is-collapsed');toggleInfo.setAttribute('aria-expanded',String(!collapsed));toggleInfo.setAttribute('aria-label',collapsed?'Ampliar ficha':'Plegar ficha');if(!collapsed)revealInfo()};
const status=document.querySelector<HTMLElement>('#status3d')!;
const layerList=document.querySelector<HTMLElement>('#layer-list3d')!;
const basemapInputs=Array.from(document.querySelectorAll<HTMLInputElement>('input[name="basemap3d"]'));
const satelliteInput=basemapInputs.find(input=>input.value==='satellite')!;
satelliteInput.disabled=!maptilerKey;
(basemapInputs.find(input=>input.value===(maptilerKey?'satellite':'streets'))!).checked=true;
map.on('load',()=>{
  if(!maptilerKey)return;
  map.addSource('sig-satellite-basemap',{type:'raster',tiles:[`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${encodeURIComponent(maptilerKey)}`],tileSize:256,maxzoom:20,attribution:'© MapTiler · © OpenStreetMap contributors'});
  map.addLayer({id:'sig-satellite-basemap',type:'raster',source:'sig-satellite-basemap',layout:{visibility:'visible'}});
});
basemapInputs.forEach(input=>input.addEventListener('change',()=>{
  if(input.checked&&map.getLayer('sig-satellite-basemap'))map.setLayoutProperty('sig-satellite-basemap','visibility',input.value==='satellite'?'visible':'none');
}));
if(window.matchMedia('(max-width:700px)').matches)document.querySelector<HTMLDetailsElement>('#layers3d')!.open=false;
document.querySelector<HTMLButtonElement>('#reset3d')!.onclick=()=>map.easeTo({center,zoom:16.5,pitch:55,bearing:-20});
let routeRequest=0;
function clearRoute(){
  routeRequest++;
  if(map.getLayer('sig-walking-route'))map.removeLayer('sig-walking-route');
  if(map.getLayer('sig-walking-route-halo'))map.removeLayer('sig-walking-route-halo');
  if(map.getSource('sig-walking-route'))map.removeSource('sig-walking-route');
}

function text(tag:string,value:string):HTMLElement {
  const element=document.createElement(tag);
  element.textContent=value;
  return element;
}
const facultyLogos:Record<string,string>={
  'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones':'/faculty-logos/ficct.jpg',
  'Facultad de Ciencias Exactas y Tecnología':'/faculty-logos/fcet.png',
  'Facultad de Ciencias Veterinarias':'/faculty-logos/fcv.jpg',
  'Facultad Integral del Norte':'/faculty-logos/finor.jpg'
};
async function pinImage(faculty:string):Promise<ImageData>{
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=76;
  const ctx=canvas.getContext('2d')!;
  ctx.shadowColor='#091d39aa';ctx.shadowBlur=7;ctx.shadowOffsetY=4;
  ctx.beginPath();ctx.moveTo(32,71);ctx.bezierCurveTo(23,58,8,43,8,28);ctx.arc(32,28,24,Math.PI,0);ctx.bezierCurveTo(56,43,41,58,32,71);ctx.closePath();
  ctx.fillStyle='#143f7b';ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.beginPath();ctx.arc(32,28,18,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
  const logo=facultyLogos[faculty];
  const image=logo?await new Promise<HTMLImageElement|null>(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=logo}):null;
  if(image){ctx.save();ctx.beginPath();ctx.arc(32,28,17,0,Math.PI*2);ctx.clip();const ratio=Math.min(32/image.width,32/image.height);const width=image.width*ratio,height=image.height*ratio;ctx.drawImage(image,32-width/2,28-height/2,width,height);ctx.restore()}
  else{ctx.fillStyle='#143f7b';ctx.font=`bold ${facultyInitials(faculty).length>4?10:12}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(facultyInitials(faculty),32,29,34)}
  return ctx.getImageData(0,0,64,76);
}
const facultyPhotos:Record<string,{url:string;source?:string;description:string}>={
  'Facultad de Humanidades':{url:'https://estaticos-noticias.unitel.bo/binrepository/1765x695/346c65/1200d630/none/125450566/IXIS/321242979-1108836916455886-7522236787_101-7778328_20231215135048.jpg',source:'https://noticias.unitel.bo/sociedad/uagrm-identifica-123-titulos-profesionales-falsos-emitidos-desde-2018-JD10462964',description:'Edificio de Humanidades · foto: Unitel'},
  'Facultad de Ciencias de la Salud Humana':{url:'https://files.uagrm.edu.bo/entidad/122/image/portada_obras.png',source:'https://www.uagrm.edu.bo/unidades-administrativas/rpni/noticias?category=institucional&page=6',description:'Edificio de Ciencias de la Salud Humana · foto: UAGRM'},
  'Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales':{url:'https://www.noticiasfides.com/images/news/2017/07/c-universidad-379745-622A.jpg',source:'https://www.noticiasfides.com/nacional/seguridad/aprehenden-a-hombre-acusado-de-robar-proyectores-de-las-aulas-de-la-uagrm',description:'Edificio de Ciencias Jurídicas · foto: ANF'},
  'Facultad de Ciencias Económicas y Empresariales':{url:'https://pxcdn.reduno.com.bo/reduno/082022/1661207991395.jpg',source:'https://www.reduno.com.bo/noticias/la-uagrm-vuelve-a-las-clases-presenciales-desde-el-1-de-septiembre--2022822184740',description:'Patio y edificios de Ingeniería Comercial · foto: Red Uno'},
  'Facultad de Ciencias del Hábitat, Diseño y Arte':{url:'https://files.uagrm.edu.bo/entidad/50/image/facultad-ciencias-del-habitat-diseno-y-arte-uagrm-6879.jpg',source:'https://www.uagrm.edu.bo/facultades/fchda',description:'Edificio de la facultad · foto: UAGRM'},
  'Facultad Politécnica':{url:'https://files.uagrm.edu.bo/entidad/122/image/2a.jpg',source:'https://www.uagrm.edu.bo/noticias/-un-sueno-hecho-realidad-uagrm-inauguro-moderno-edificio-de-laboratorios-en-la-facultad-politecnica_d8e8aa',description:'Edificio de laboratorios de Politécnica · foto: UAGRM'}
  ,'Facultad Integral de Ichilo':{url:'https://files.uagrm.edu.bo/entidad/148/image/eventos/MODELO_ACADEMICO/FINI/20-06-23/IMG-20230620-WA0128.jpg',source:'https://www.uagrm.edu.bo/unidades-administrativas/dicaa/noticias/taller-modelo-acadmico-en-fini-uagrm-2023622',description:'Entrada de la Facultad Integral de Ichilo · foto: UAGRM'}
  ,'Facultad Integral Chiquitana':{url:'https://pxcdn.eldeber.com.bo/eldeber/216503/092025/1757233727120.webp?ch=675&cw=1200&extw=jpeg',source:'https://eldeber.com.bo/santa-cruz/facultad-chiquitana-de-la-uagrm-ofrece-ingreso-libre_216503/',description:'Edificio de la Facultad Integral Chiquitana · foto: El Deber'},
  'Facultad de Ciencias Veterinarias':{url:'/faculty-photos/veterinaria.webp',description:'Facultad de Ciencias Veterinarias · imagen aportada'},
  'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones':{url:'/faculty-photos/ficct.webp',description:'Edificio asignado a FICCT · imagen aportada'},
  'Facultad de Ciencias Agrícolas':{url:'/faculty-photos/agricolas.webp',description:'Facultad de Ciencias Agrícolas · imagen aportada'},
  'Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas':{url:'/faculty-photos/contables.webp',description:'Módulo 213 · imagen aportada como referencia de Ciencias Contables'},
  'Facultad de Ciencias Exactas y Tecnología':{url:'/indoor-references/fcet/fcet_original_01.webp',description:'Acceso de Tecnología / FCET · fotografía aportada por el equipo'},
  'Facultad de Ciencias Farmacéuticas y Bioquímicas':{url:'/faculty-photos/bioquimica.webp',description:'Edificio asignado a Ciencias Farmacéuticas y Bioquímicas · imagen aportada'},
  'Facultad Integral de los Valles Cruceños':{url:'/faculty-photos/valles-editada-ia.webp',description:'Imagen editada con IA a partir de la foto aportada; arquitectura reconstruida, no es registro exacto'},
  'Facultad Integral del Chaco':{url:'/faculty-photos/chaco-referencia.webp',description:'Imagen aportada como referencia del Chaco; el edificio visible indica unidad de posgrado'},
  'Facultad Integral del Noreste':{url:'/faculty-photos/noreste.webp',description:'Facultad Integral del Noreste · imagen aportada'},
  'Facultad Integral del Norte':{url:'/faculty-photos/norte-editada-ia.webp',description:'Imagen editada con IA a partir de la foto aportada; fachada reconstruida, no es registro exacto'}
};
function facultyInitials(name:string){
  const known:Record<string,string>={
    'Facultad de Humanidades':'FH','Facultad Politécnica':'FP',
    'Facultad de Ciencias Económicas y Empresariales':'FCEE',
    'Facultad de Ciencias Exactas y Tecnología':'FCET',
    'Facultad de Ciencias Veterinarias':'FCV',
    'Facultad de Ciencias Agrícolas':'FCA',
    'Facultad de Ciencias de la Salud Humana':'FCSH',
    'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones':'FICCT',
    'Facultad de Ciencias del Hábitat, Diseño y Arte':'FCHDA',
    'Facultad Integral del Norte':'FINOR',
    'Facultad Integral del Chaco':'FICH',
    'Facultad Integral de Ichilo':'FINI'
  };
  if(known[name])return known[name];
  return name.replace(/^Facultad (de |Integral )?/i,'').split(/\s+/).filter(word=>!['de','del','y','en','la','las','los'].includes(word.toLowerCase())).map(word=>word[0]).join('').slice(0,4).toUpperCase();
}
function buildingPreview(office:Office){
  const photo=facultyPhotos[String(office.properties.facultad)];
  const url=String(office.properties.foto_url||photo?.url||'');
  if(!/^(https:\/\/|\/(?:faculty|office)-photos\/)/.test(url)){const missing=text('p','Foto real del edificio pendiente de verificar.');missing.className='photo-pending3d';return missing}
  const figure=document.createElement('figure');figure.className='building-preview3d';
  const image=document.createElement('img');image.src=url;image.alt=photo?.description||`Fotografía de referencia de ${office.properties.facultad}`;image.loading='lazy';image.referrerPolicy='no-referrer';
  const caption=document.createElement('figcaption');caption.textContent=photo?.description||'Fotografía de referencia de la facultad.';
  figure.append(image,caption);
  image.onerror=()=>{figure.replaceWith(text('p','La fotografía no está disponible en este momento.'))};
  if(photo?.source){const link=document.createElement('a');link.href=photo.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Fuente';caption.append(' · ',link)}
  return figure;
}
function layerControl(label:string,count:number,color:string,ids:string[]){
  const row=document.createElement('label');row.className='layer-row3d';
  const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=true;
  const swatch=document.createElement('span');swatch.className='layer-swatch3d';swatch.style.backgroundColor=color;swatch.setAttribute('aria-hidden','true');
  const name=document.createElement('span');name.textContent=label;
  const total=document.createElement('small');total.textContent=String(count);
  row.append(checkbox,swatch,name,total);layerList.append(row);
  checkbox.addEventListener('change',()=>{for(const id of ids){if(map.getLayer(id))map.setLayoutProperty(id,'visibility',checkbox.checked?'visible':'none')}});
}
const facadeColors=['#c3aa91','#d3b399','#b4c3bb','#d1c5ac','#b6b9a5','#f1e7dc','#b27968','#d9d5cc'];
function addFacadePatterns(){
  facadeColors.forEach((base,index)=>{
    const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
    const context=canvas.getContext('2d')!;
    context.fillStyle=base;context.fillRect(0,0,64,64);
    const frame=index===5?'#c97882':index===6?'#e8d3bd':index===7?'#42668d':'#e8ddcd';
    const sill=index===5?'#e3b9b8':index===6?'#a75f4f':index===7?'#6984a3':'#d8c8ae';
    const columns=index===5||index===7?4:3;
    const spacing=64/columns;
    const width=index===5?9:index===7?10:12;
    context.fillStyle=sill;context.fillRect(0,30,64,3);context.fillRect(0,62,64,2);
    for(const y of [7,39])for(let column=0;column<columns;column++){
      const x=Math.round(column*spacing+(spacing-width)/2);
      context.fillStyle=frame;context.fillRect(x-2,y-2,width+4,22);
      context.fillStyle='#34556a';context.fillRect(x,y,width,16);
      context.fillStyle='#9bc4c4';context.fillRect(x+1,y+1,Math.max(2,Math.floor(width/3)),5);
      context.fillStyle='#466373';context.fillRect(x+Math.ceil(width/2),y+1,Math.max(2,Math.floor(width/3)),5);
      context.fillStyle=sill;context.fillRect(x-2,y+16,width+4,2);
    }
    map.addImage('facade-'+index,context.getImageData(0,0,64,64));
  });
}
function officeButton(office:Office):HTMLButtonElement {
  const button=document.createElement('button');
  button.textContent=office.properties.tipo==='DECANATURA'?'Decanatura':'Vicedecanatura';
  button.onclick=()=>{
    clearRoute();
    info.replaceChildren(buildingPreview(office),text('h1',String(office.properties.facultad)),text('h2',button.textContent!));
    backInfo.hidden=false;infoPanel.classList.add('is-selected');revealInfo();
    const p=office.properties;
    for(const [label,key] of [['Módulo','modulo_referencia'],['Piso','piso'],['Horario','horario'],['Responsable','responsable_publicado'],['Precisión','precision']]){
      const row=text('p',label+': '+String(p[key]||'Pendiente de confirmar'));
      info.append(row);
    }
    if(office.geometry){
      const [lng,lat]=office.geometry.coordinates;
      map.flyTo({center:[lng,lat],zoom:18,pitch:60});
      const routeButton=document.createElement('button');routeButton.textContent='Ruta desde mi ubicación';
      const chooseButton=document.createElement('button');chooseButton.textContent='Elegir inicio en mapa';
      const routeNote=isHabitat(office)?'Hábitat: llegada exterior desde Av. San Martín por la fachada opuesta a Manuel Güemes, hasta la oficina en PB. Acceso aproximado según el croquis.':isJuridicas(office)?'Acceso de Jurídicas desde el segundo anillo siguiendo el croquis. Oficinas en planta baja; tramo final aproximado.':isContables(office)?'Entrada de Ciencias Contables desde la vía al norte del módulo 213, con giros según el dibujo aportado. Tramo final aproximado.':isFicct(office)?'Llegada al frente de FICCT. El último tramo al acceso es una referencia indicada, pendiente de verificar en sitio.':'La ruta termina en la referencia de la facultad, no en la puerta exacta.';
      const routeStatus=text('p',routeNote);
      const steps=document.createElement('ol');steps.className='route-steps';
      info.append(routeButton,chooseButton,routeStatus,steps);
      const indoorFaculty=indoorFacultyForName(String(p.facultad));
      if(indoorFaculty){
        const indoorButton=document.createElement('button');indoorButton.textContent='Me encuentro en la facultad';
        info.insertBefore(indoorButton,routeStatus);
        indoorButton.onclick=async()=>{
          clearRoute();indoorButton.disabled=true;
          try{
            const {openIndoorTour}=await import('./indoor');
            if(!info.contains(indoorButton))return;
            await new Promise<void>(resolve=>{
              const finish=()=>{window.clearTimeout(timeout);map.off('moveend',finish);resolve()};
              const timeout=window.setTimeout(finish,1000);
              map.once('moveend',finish);
              map.flyTo({center:[lng,lat],zoom:19,pitch:65,duration:800});
            });
            if(info.contains(indoorButton))openIndoorTour(button.textContent!,indoorFaculty);
          }catch{routeStatus.textContent='No se pudo abrir el recorrido interior. Intentá de nuevo.'}
          finally{indoorButton.disabled=false}
        };
      }
      const draw=async(origin:[number,number])=>{
        const current=++routeRequest;routeStatus.textContent='Calculando ruta peatonal…';routeButton.disabled=true;chooseButton.disabled=true;
        try{
          const route=await walkingRouteToOffice(origin,office);
          if(current!==routeRequest||!info.contains(routeStatus))return;
          clearRoute();
          map.addSource('sig-walking-route',{type:'geojson',data:{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:route.points.map(([y,x])=>[x,y])}}});
          map.addLayer({id:'sig-walking-route-halo',type:'line',source:'sig-walking-route',paint:{'line-color':'#ffffff','line-width':10}});
          map.addLayer({id:'sig-walking-route',type:'line',source:'sig-walking-route',paint:{'line-color':'#2853db','line-width':6}});
          const bounds=new maplibregl.LngLatBounds();route.points.forEach(([y,x])=>bounds.extend([x,y]));
          map.fitBounds(bounds,{padding:100,maxZoom:17,duration:900});
          routeStatus.textContent=`${route.distanceKm.toLocaleString('es-BO',{maximumFractionDigits:2})} km · ${route.durationMinutes} min a pie · ${isFicct(office)?'acceso frontal de referencia.':'destino aproximado.'}`;
          steps.replaceChildren();for(const instruction of route.instructions)steps.append(text('li',instruction));
        }catch(error){routeStatus.textContent=(error as Error).message}
        finally{routeButton.disabled=false;chooseButton.disabled=false}
      };
      routeButton.onclick=()=>{
        if(!navigator.geolocation){routeStatus.textContent='El navegador no ofrece ubicación. Elegí el inicio en el mapa.';return}
        routeStatus.textContent='Solicitando ubicación…';routeButton.disabled=true;
        navigator.geolocation.getCurrentPosition(({coords})=>{routeButton.disabled=false;void draw([coords.latitude,coords.longitude])},()=>{routeButton.disabled=false;routeStatus.textContent='No se pudo obtener la ubicación. Elegí el inicio en el mapa.'},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
      };
      chooseButton.onclick=()=>{routeStatus.textContent='Hacé clic en el mapa para elegir el punto de partida.';map.once('click',event=>void draw([event.lngLat.lat,event.lngLat.lng]))};
    }
  };
  return button;
}
Promise.all([new Promise<void>(resolve=>map.once('load',()=>resolve())),loadLayers(),loadOffices(),fetch('/espacios-osm.geojson').then(response=>{if(!response.ok)throw Error('Espacios no disponibles');return response.json()})])
.then(async ([,layers,offices,spaces])=>{
  layerList.replaceChildren();
  addFacadePatterns();
  map.addImage('building-gray',{width:1,height:1,data:new Uint8Array([160,166,170,255])});
  const buildings=layers.find(layer=>layer.name==='edificios');
  const modules=layers.find(layer=>layer.name==='modulos');
  const paths=layers.find(layer=>layer.name==='senderos');
  const entrances=layers.find(layer=>layer.name==='entradas');
  const facultyEntrances=layers.find(layer=>layer.name==='accesos_facultades');
  const gardens=layers.find(layer=>layer.name==='jardines');
  const services=layers.find(layer=>layer.name==='servicios');
  const sites=layers.find(layer=>layer.name==='sedes');
  if(!buildings||!modules)throw Error('Faltan capas de edificios o módulos');
  const officesByModule=new Map<string,Office[]>();
  for(const office of offices){
    const key=String(office.properties.modulo_referencia||'');
    if(key&&showFacultyMarker(office.properties.facultad))officesByModule.set(key,[...(officesByModule.get(key)||[]),office]);
  }
  const features=buildings.features.map(feature=>{
    const p=feature.properties||{};
    const buildingName=String(p.name||p.nombre||'').toLowerCase();
    const measured=Number(p.height);
    const levels=Number(p['building:levels']);
    const contablesBuilding=String(p.modulo)==='213';
    const height=String(p.osm_id)==='250729604'?10.8:String(p.modulo)==='228'?9.9:String(p.modulo)==='272'?13.2:String(p.osm_id)==='411738470'?16.5:String(p.modulo)==='254'||['250729557','250729563'].includes(String(p.osm_id))?9.9:String(p.modulo)==='185'?13.2:String(p.osm_id)==='310183831'?6.6:contablesBuilding?6.6:Number.isFinite(measured)&&measured>0?measured:Number.isFinite(levels)&&levels>0?levels*3:9;
    const roof=String(p['roof:colour']||p['roof:color']||'').trim();
    const id=String(p.osm_id||p.codigo||'0');
    const grayBuilding=id==='576077708';
    const photoInspired=buildingName.includes('computación y telecomunicaciones')?5:buildingName.includes('veterinaria')?5:buildingName.includes('ciencias exactas')?6:buildingName.includes('humanidades')?7:buildingName.includes('contaduría')?7:buildingName.includes('salud humana')?5:buildingName.includes('jurídicas')?5:-1;
    const index=contablesBuilding?7:photoInspired>=0?photoInspired:[...id].reduce((sum,char)=>sum+char.charCodeAt(0),0)%facadeColors.length;
    const roofShape=String(p['roof:shape']||'flat');
    const color=grayBuilding?'#a0a6aa':/^#[0-9a-f]{6}$/i.test(roof)?roof:String(p.modulo)==='236'||buildingName.includes('computación y telecomunicaciones')?'#bd7761':roofShape==='gabled'||roofShape.includes('hipped')?['#b8755c','#bc8069','#b5b8b2'][index%3]:roofShape==='curved'?'#bdc4c5':'#c8c6b9';
    return {...feature,properties:{...p,altura_visual_m:height,color_visual:color,patron_visual:grayBuilding?'building-gray':'facade-'+index}};
  });
  map.addSource('sig-building-shadows',{type:'geojson',data:campusShadows(features)});
  map.addLayer({id:'sig-building-shadows',type:'fill',source:'sig-building-shadows',paint:{'fill-color':'#233a31','fill-opacity':.19,'fill-antialias':true}});
  map.addSource('sig-buildings',{type:'geojson',data:{type:'FeatureCollection',features}});
  map.addLayer({id:'sig-buildings-3d',type:'fill-extrusion',source:'sig-buildings',paint:{
    'fill-extrusion-pattern':['get','patron_visual'],
    'fill-extrusion-height':['-', ['get','altura_visual_m'],0.35],
    'fill-extrusion-opacity':0.96
  }});
  map.addLayer({id:'sig-building-roofs',type:'fill-extrusion',source:'sig-buildings',paint:{
    'fill-extrusion-color':['get','color_visual'],
    'fill-extrusion-base':['-', ['get','altura_visual_m'],0.35],
    'fill-extrusion-height':['get','altura_visual_m'],
    'fill-extrusion-opacity':0.98
  }});
  // El módulo 244 está publicado por UAGRM, pero falta en los contornos OSM.
  // Su altura de 9 m es solo una representación visual, no una medición.
  const module244=modules.features.filter(feature=>String(feature.properties?.modulo)==='244'&&officesByModule.has('244'));
  if(module244.length){
    map.addSource('sig-institutional-building',{type:'geojson',data:{type:'FeatureCollection',features:module244}});
    map.addLayer({id:'sig-institutional-building-3d',type:'fill-extrusion',source:'sig-institutional-building',paint:{
      'fill-extrusion-pattern':'facade-1',
      'fill-extrusion-height':8.65,
      'fill-extrusion-opacity':0.96
    }});
    map.addLayer({id:'sig-institutional-roof',type:'fill-extrusion',source:'sig-institutional-building',paint:{
      'fill-extrusion-color':'#cbb59b',
      'fill-extrusion-base':8.65,
      'fill-extrusion-height':9,
      'fill-extrusion-opacity':0.98
    }});
  }
  const exteriorFeatures=[...features,...module244.map(feature=>({...feature,properties:{...feature.properties,altura_visual_m:9,color_visual:'#b9bdb6'}}))];
  map.addLayer(campusRoofsLayer(exteriorFeatures));
  if(paths){
    map.addSource('sig-paths',{type:'geojson',data:{type:'FeatureCollection',features:paths.features}});
    for (const group of [
      {id:'service',label:'Vías de servicio',types:['service']},
      {id:'footway',label:'Senderos peatonales',types:['footway','path','pedestrian']},
      {id:'steps',label:'Escaleras',types:['steps']}
    ]) {
      const style=pathStyle(group.id);
      const id='sig-path-'+group.id;
      map.addLayer({id,type:'line',source:'sig-paths',filter:['in',['get','tipo'],['literal',group.types]],
        paint:{'line-color':style.color,'line-width':['interpolate',['linear'],['zoom'],14,1,18,style.weight+1],
          ...(style.dashArray?{'line-dasharray':style.dashArray.split(' ').map(Number).map(n=>n/style.weight)}:{})}});
      layerControl(group.label,paths.features.filter(f=>group.types.includes(String(f.properties?.tipo))).length,style.color,[id]);
    }
  }
  map.addSource('sig-spaces',{type:'geojson',data:spaces});
  map.addLayer({id:'sig-sports',type:'fill',source:'sig-spaces',filter:['==',['get','tipo'],'cancha'],paint:{'fill-color':['case',['==',['get','superficie'],'cemento'],'#969fa3','#37a963'],'fill-opacity':1,'fill-outline-color':'#e4ece5'}});
  map.addSource('sig-court-lines',{type:'geojson',data:{type:'FeatureCollection',features:courtMarkings(spaces)}});
  map.addLayer({id:'sig-court-lines',type:'line',source:'sig-court-lines',paint:{'line-color':'#f8fff1','line-width':['interpolate',['linear'],['zoom'],15,0.6,18,1.5,21,2.5],'line-opacity':1}});
  map.addLayer({id:'sig-water',type:'fill',source:'sig-spaces',filter:['==',['get','tipo'],'agua'],paint:{'fill-color':'#46bdd6','fill-opacity':0.95,'fill-outline-color':'#d1f6f9'}});
  void (async()=>{
    try{
      const crocodile=await new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('No se pudo cargar el detalle del lago'));image.src='/easter-eggs/cocodrilo.webp'});
      map.addImage('sig-crocodile',crocodile);
      map.addSource('sig-lake-surprise',{type:'geojson',data:{type:'Feature',properties:{},geometry:{type:'Point',coordinates:[-63.1963313,-17.77520325]}}});
      map.addLayer({id:'sig-lake-surprise',type:'symbol',source:'sig-lake-surprise',minzoom:17.3,layout:{'icon-image':'sig-crocodile','icon-size':['interpolate',['linear'],['zoom'],17.3,0.14,19,0.24,21,0.36],'icon-allow-overlap':true,'icon-ignore-placement':true}});
    }catch{/* El detalle ilustrativo no impide usar el mapa. */}
  })();
  layerControl('Canchas',spaces.features.filter((f:GeoJSON.Feature)=>f.properties?.tipo==='cancha').length,'#37a963',['sig-sports','sig-court-lines']);
  layerControl('Agua',spaces.features.filter((f:GeoJSON.Feature)=>f.properties?.tipo==='agua').length,'#46bdd6',['sig-water','sig-lake-surprise']);
  if(gardens){
    map.addSource('sig-gardens',{type:'geojson',data:gardens});
    map.addLayer({id:'sig-gardens-fill',type:'fill',source:'sig-gardens',paint:{'fill-color':'#6cae55','fill-opacity':0.62,'fill-outline-color':'#d9f1c8'}});
    map.addLayer({id:'sig-gardens-outline',type:'line',source:'sig-gardens',paint:{'line-color':'#326b34','line-width':1.2}});
    map.addLayer({id:'sig-garden-points',type:'circle',source:'sig-gardens',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':7,'circle-color':'#e6f5d9','circle-stroke-color':'#39723a','circle-stroke-width':2.5}});
    map.addLayer(campusTreesLayer(gardens.features,exteriorFeatures,spaces.features,paths?.features||[]));
    layerControl('Jardines y jardineras',gardens.features.length,'#6cae55',['sig-gardens-fill','sig-gardens-outline','sig-garden-points','sig-campus-trees']);
    for(const id of ['sig-gardens-fill','sig-garden-points'])map.on('click',id,event=>{const feature=event.features?.[0];if(feature)new maplibregl.Popup().setLngLat(event.lngLat).setHTML(`<b>${String(feature.properties?.nombre||'Área verde')}</b><p>${String(feature.properties?.alcance||feature.properties?.precision||'Uso y límites sujetos a verificación de campo.')}</p>`).addTo(map)});
  }
  if(sites){
    map.addSource('sig-sites',{type:'geojson',data:sites});
    map.addLayer({id:'sig-site-glow-outer',type:'line',source:'sig-sites',paint:{'line-color':'#f6c960','line-width':17,'line-blur':11,'line-opacity':0.55}});
    map.addLayer({id:'sig-site-glow-inner',type:'line',source:'sig-sites',paint:{'line-color':'#ffe39a','line-width':7,'line-blur':4,'line-opacity':0.85}});
    map.addLayer({id:'sig-site-boundary',type:'line',source:'sig-sites',paint:{'line-color':'#fff1bb','line-width':2,'line-dasharray':[2,2],'line-opacity':1}});
    layerControl('Límite de sede',sites.features.length,'#f6c960',['sig-site-glow-outer','sig-site-glow-inner','sig-site-boundary']);
  }
  if(entrances){
    map.addSource('sig-entrances',{type:'geojson',data:entrances});
    map.addLayer({id:'sig-entrance-points',type:'circle',source:'sig-entrances',paint:{'circle-radius':5,'circle-color':'#ffffff','circle-stroke-color':'#bf2840','circle-stroke-width':2.5}});
    layerControl('Entradas',entrances.features.length,'#bf2840',['sig-entrance-points']);
  }
  if(facultyEntrances){
    map.addSource('sig-faculty-entrances',{type:'geojson',data:facultyEntrances});
    map.addLayer({id:'sig-faculty-entrance-points',type:'circle',source:'sig-faculty-entrances',layout:{visibility:'none'},paint:{'circle-radius':6,'circle-color':'#fff4e5','circle-stroke-color':'#9a4c12','circle-stroke-width':2.5}});
    layerControl('Accesos facultativos por verificar',facultyEntrances.features.length,'#9a4c12',['sig-faculty-entrance-points']);
    const accessCheck=layerList.lastElementChild?.querySelector('input');if(accessCheck)accessCheck.checked=false;
    map.on('click','sig-faculty-entrance-points',event=>{const feature=event.features?.[0];if(feature)new maplibregl.Popup().setLngLat(event.lngLat).setHTML(`<b>${String(feature.properties?.nombre||'Acceso de referencia')}</b><p>La puerta exacta debe levantarse en campo.</p>`).addTo(map)});
  }
  if(services){
    map.addSource('sig-services',{type:'geojson',data:services});
    map.addLayer({id:'sig-toilets',type:'circle',source:'sig-services',filter:['==',['get','tipo'],'bano'],paint:{'circle-radius':7,'circle-color':'#eee9ff','circle-stroke-color':'#5636a5','circle-stroke-width':2.5}});
    map.addLayer({id:'sig-libraries',type:'circle',source:'sig-services',filter:['==',['get','tipo'],'biblioteca'],paint:{'circle-radius':7,'circle-color':'#e1f3ef','circle-stroke-color':'#176d61','circle-stroke-width':2.5}});
    map.addLayer({id:'sig-service-modules',type:'circle',source:'sig-services',filter:['==',['get','tipo'],'modulo_servicios'],paint:{'circle-radius':7,'circle-color':'#e8eef8','circle-stroke-color':'#244f87','circle-stroke-width':2.5}});
    layerControl('🚻 Baños',services.features.filter(feature=>feature.properties?.tipo==='bano').length,'#7252bd',['sig-toilets']);
    layerControl('Bibliotecas y lectura',services.features.filter(feature=>feature.properties?.tipo==='biblioteca').length,'#2b8a78',['sig-libraries']);
    layerControl('Módulos de servicios',services.features.filter(feature=>feature.properties?.tipo==='modulo_servicios').length,'#244f87',['sig-service-modules']);
    for(const id of ['sig-toilets','sig-libraries','sig-service-modules'])map.on('click',id,event=>{const feature=event.features?.[0];if(feature)new maplibregl.Popup().setLngLat(event.lngLat).setHTML(`<b>${String(feature.properties?.nombre||'Servicio')}</b><p>${feature.properties?.piso?`Piso: ${String(feature.properties.piso)}. `:''}${String(feature.properties?.observaciones||feature.properties?.precision||'Funcionamiento y accesibilidad deben confirmarse en campo.')}</p>`).addTo(map)});
  }
  const highlighted=modules.features.filter(feature=>officesByModule.has(String(feature.properties?.modulo)));
  map.addSource('sig-modules',{type:'geojson',data:{type:'FeatureCollection',features:highlighted}});
  map.addLayer({id:'sig-module-target',type:'fill',source:'sig-modules',paint:{'fill-color':'#3778c3','fill-opacity':0.22}});
  map.addLayer({id:'sig-module-outline',type:'line',source:'sig-modules',paint:{'line-color':'#78aef3','line-width':2.5}});
  const officeBuildings=buildings.features.filter(feature=>offices.some(office=>String(office.properties.edificio_referencia||'')===String(feature.properties?.codigo)));
  map.addSource('sig-office-buildings',{type:'geojson',data:{type:'FeatureCollection',features:officeBuildings}});
  map.addLayer({id:'sig-office-building-target',type:'fill',source:'sig-office-buildings',paint:{'fill-color':'#3778c3','fill-opacity':.22}});
  map.addLayer({id:'sig-office-building-outline',type:'line',source:'sig-office-buildings',paint:{'line-color':'#78aef3','line-width':2.5}});
  const facultyPoints=new Map<string,GeoJSON.Feature>();
  for(const office of offices){
    const faculty=String(office.properties.facultad||'');
    const independentVice=faculty==='Facultad de Ciencias Económicas y Empresariales'&&String(office.properties.tipo)==='VICEDECANATURA';
    const key=independentVice?faculty+':VICE':faculty;
    if(!office.geometry||facultyPoints.has(key)||!showFacultyMarker(faculty))continue;
    const short=faculty.replace(/^Facultad (de |Integral )?/i,'').replace(/^Ciencias /i,'Cs. ');
    facultyPoints.set(key,{type:'Feature',geometry:office.geometry,properties:{nombre:independentVice?'Vicedecanato · '+short:short,facultad:faculty,codigo_oficina:independentVice?String(office.properties.codigo_provisional):''}});
  }
  const pins=Array.from(facultyPoints.values());
  const pinImages=await Promise.all(pins.map(feature=>pinImage(String(feature.properties!.facultad))));
  pins.forEach((feature,index)=>{const icon=`sig-pin-${index}`;map.addImage(icon,pinImages[index],{pixelRatio:2});feature.properties!.pin_icon=icon});
  map.addSource('sig-faculties',{type:'geojson',data:{type:'FeatureCollection',features:[...facultyPoints.values()]}});
  map.addLayer({id:'sig-faculty-points',type:'circle',source:'sig-faculties',minzoom:14,paint:{'circle-radius':5,'circle-color':'#1f559c','circle-stroke-color':'#ffffff','circle-stroke-width':2}});
  map.addLayer({id:'sig-faculty-pins',type:'symbol',source:'sig-faculties',minzoom:14,layout:{'icon-image':['get','pin_icon'],'icon-anchor':'bottom','icon-offset':[0,0],'icon-allow-overlap':true,'icon-ignore-placement':true}});
  map.addLayer({id:'sig-faculty-labels',type:'symbol',source:'sig-faculties',minzoom:14,layout:{'text-field':['get','nombre'],'text-size':13,'text-font':['Open Sans Bold'],'text-max-width':12,'text-anchor':'bottom','text-offset':[0,-3.6],'text-allow-overlap':false},paint:{'text-color':'#ffffff','text-halo-color':'#143353','text-halo-width':2.3}});
  layerControl('Edificios 3D',features.length,'#c3aa91',['sig-buildings-3d','sig-building-roofs','sig-roof-details','sig-building-shadows',...(module244.length?['sig-institutional-building-3d','sig-institutional-roof']:[])]);
  layerControl('Facultades y oficinas',facultyPoints.size,'#3778c3',['sig-module-target','sig-module-outline','sig-office-building-target','sig-office-building-outline','sig-faculty-points','sig-faculty-pins','sig-faculty-labels']);
  const fireIcon=new Image(32,32);fireIcon.src='/extintor.svg';await fireIcon.decode();
  map.addImage('extintor',fireIcon);
  const firePoints=await fetch('/extintores.geojson').then(response=>response.json());
  map.addSource('extintores',{type:'geojson',data:firePoints});
  map.addLayer({id:'extintores',type:'symbol',source:'extintores',layout:{'icon-image':'extintor','icon-size':0.65,'icon-allow-overlap':true,'visibility':'none'}});
  layerControl('Extintores por verificar',firePoints.features.length,'#a02a13',['extintores']);
  const fireCheck=layerList.lastElementChild?.querySelector('input');
  if(fireCheck)fireCheck.checked=false;
  map.on('click','extintores',event=>{
    const f=event.features?.[0];
    if(f)new maplibregl.Popup().setLngLat(event.lngLat).setText(String(f.properties.nombre||f.properties.edificio)+(f.properties.piso?` · ${String(f.properties.piso)}`:'')+' · '+String(f.properties.observaciones||'Presencia, cantidad, piso y posición exacta pendientes de verificación.')).addTo(map);
  });
  function showFaculty(faculty:string,matching:Office[],module?:string){
    backInfo.hidden=false;infoPanel.classList.add('is-selected');
    const faculties=[...new Set(matching.map(office=>String(office.properties.facultad)))];
    if(faculties.length>1){
      info.replaceChildren(text('h1',`Módulo ${module||''} · facultades`));
      info.append(text('p','Este módulo tiene referencias de varias facultades. Elegí la oficina correspondiente.'));
      for(const name of faculties){
        const group=matching.filter(office=>String(office.properties.facultad)===name);
        info.append(text('h2',name),buildingPreview(group[0]));
        for(const office of group)info.append(officeButton(office));
      }
      revealInfo();return;
    }
    info.replaceChildren(text('h1',faculty));
    if(module)info.append(text('p',`Módulo ${module} · ubicación de referencia`));
    if(matching[0])info.append(buildingPreview(matching[0]));
    for(const office of matching)info.append(officeButton(office));
    revealInfo();
  }
  const searchable=[...new Set(offices.map(office=>String(office.properties.facultad)))].sort((a,b)=>a.localeCompare(b,'es'));
  const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const chooseFaculty=(faculty:string)=>{
    const matching=offices.filter(office=>String(office.properties.facultad)===faculty);
    showFaculty(faculty,matching);
    const location=matching.find(office=>office.geometry)?.geometry;
    if(location)map.flyTo({center:location.coordinates,zoom:18,pitch:55,duration:850});
    facultySearch.value='';facultyResults.hidden=true;facultyResults.replaceChildren();facultySearch.blur();
  };
  const updateFacultyResults=()=>{
    const query=normalize(facultySearch.value.trim());facultyResults.replaceChildren();
    if(!query){facultyResults.hidden=true;return}
    const results=searchable.filter(name=>normalize(name).includes(query)).slice(0,8);
    for(const name of results){const item=document.createElement('button');item.type='button';item.textContent=name;item.onclick=()=>chooseFaculty(name);facultyResults.append(item)}
    if(!results.length)facultyResults.append(text('p','No encontramos esa facultad.'));
    facultyResults.hidden=false;
  };
  facultySearch.addEventListener('input',updateFacultyResults);
  if(facultySearch.value.trim())updateFacultyResults();
  facultySearch.addEventListener('keydown',event=>{if(event.key==='Escape'){facultySearch.value='';facultyResults.hidden=true}if(event.key==='Enter'){event.preventDefault();const first=facultyResults.querySelector<HTMLButtonElement>('button');first?.click()}});
  map.on('click','sig-faculty-pins',event=>{const p=event.features?.[0]?.properties;const faculty=String(p?.facultad||''),code=String(p?.codigo_oficina||'');if(faculty)showFaculty(faculty,offices.filter(office=>String(office.properties.facultad)===faculty&&(!code||String(office.properties.codigo_provisional)===code)))});
  map.on('mouseenter','sig-faculty-pins',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','sig-faculty-pins',()=>map.getCanvas().style.cursor='');
  map.on('click','sig-module-target',event=>{
    const module=String(event.features?.[0]?.properties?.modulo||'');
    const matching=officesByModule.get(module)||[];
    if(matching.length)showFaculty(String(matching[0].properties.facultad),matching,module);
  });
  map.on('click','sig-office-building-target',event=>{const code=String(event.features?.[0]?.properties?.codigo||'');const matching=offices.filter(o=>String(o.properties.edificio_referencia||'')===code);if(matching.length)showFaculty(String(matching[0].properties.facultad),matching)});
  map.on('mouseenter','sig-office-building-target',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','sig-office-building-target',()=>map.getCanvas().style.cursor='');
  map.on('mouseenter','sig-module-target',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','sig-module-target',()=>map.getCanvas().style.cursor='');
  layerList.parentElement?.classList.add('layers-ready');
  status.hidden=true;
}).catch(error=>{status.hidden=false;status.textContent='No se pudo cargar la vista 3D. '+(error as Error).message});
