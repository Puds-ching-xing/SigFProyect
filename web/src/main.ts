import {showFacultyMarker} from './faculty-presentation';
import {pathStyle} from './path-style';
import {addExplorerControls} from './explorer-controls';
import {navigationPanel} from './navigation';
import {openEditor} from './editor';
import {setupMapPrint} from './print-map';
import {initAuth,isEditor} from './auth';
import {addFavoriteAction,filteringFavorites,initFavorites,isFavorite,syncFavorites} from './favorites';
import {filterOffices} from './filters';import {downloadOffices} from './export';import {renderTable} from './table';
import L from 'leaflet';import 'leaflet/dist/leaflet.css';import './style.css';import {loadOffices,loadConfig,loadLayers,type Office} from './api';
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<header><div class="brand"><span class="brand-mark" aria-hidden="true">F</span><span class="brand-copy"><strong>FICCT</strong><small>Atlas de decanaturas / UAGRM</small></span></div><nav class="top-actions" aria-label="Vistas y acciones"><a class="view3d-link" href="/3d.html">Vista 3D</a><button id="print">Imprimir</button></nav></header>
<div id="notice" role="status" hidden></div>
<main>
  <aside>
    <div class="directory-intro"><p class="directory-kicker">Ciudad Universitaria · Santa Cruz</p><h1>Encontrá tu<br>facultad.</h1><p class="directory-description">Ubicá decanaturas y vicedecanaturas, explorá el campus y consultá cómo llegar.</p></div>
    <label>Buscar facultad<input id="search" type="search" placeholder="Ej. Humanidades"></label>
    <details class="settings"><summary>Filtros de búsqueda</summary>
      <fieldset id="office-types"><legend>Tipo de oficina</legend>
        <label><input type="checkbox" value="DECANATURA" checked> Decanatura</label>
        <label><input type="checkbox" value="VICEDECANATURA" checked> Vicedecanatura</label>
      </fieldset>
      <label>Localidad<select id="locality"><option value="">Todas las localidades</option></select></label>
      <label>Ubicación<select id="location"><option value="">Todos los registros</option><option value="estimated">Con coordenadas</option><option value="pending">Sin coordenadas</option></select></label>
      <button id="reset">Restablecer filtros</button>
    </details>
    <p id="status" role="status">Cargando oficinas…</p><div id="list"></div>
  </aside>
  <section class="map-area" aria-label="Mapa de oficinas"><div id="map"></div>
    <details class="atlas-layers"><summary>Capas y leyenda</summary>
      <div id="basemap-switcher" aria-label="Mapa de fondo"></div>
      <fieldset id="infrastructure"><legend>Infraestructura</legend><p>Cargando capas…</p></fieldset>
      <div class="legend"><b>Precisión de las oficinas</b><span>● Referencia de módulo o facultad</span><span class="verified">● Ubicación verificada</span><span class="simulated">● Dato simulado</span><small>El número del marcador indica cuántas oficinas comparten esa referencia.</small></div>
      <button id="extent">Ver ubicaciones</button>
    </details>
    <div class="atlas-tools"><button id="table-toggle" aria-expanded="false" aria-controls="inventory">Ver tabla</button><button id="export">Exportar GeoJSON</button></div>
  </section>
  <section id="detail" hidden aria-label="Ficha de oficina"></section>
</main>
<section id="inventory" hidden aria-label="Tabla de infraestructura"><h2>Tabla de infraestructura</h2><div id="table"></div></section>`;
const map=L.map('map').setView([-17.7757,-63.1958],17);
const streets=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const maptilerKey=import.meta.env.VITE_MAPTILER_KEY;
let baseMapControl:L.Control.Layers;
if(maptilerKey){
 const satellite=L.tileLayer(`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${encodeURIComponent(maptilerKey)}`,{maxZoom:22,maxNativeZoom:20,attribution:'© MapTiler · © OpenStreetMap contributors'});
 baseMapControl=L.control.layers({'Mapa de calles':streets,'Imagen satelital':satellite},undefined,{position:'topright',collapsed:false}).addTo(map);
}else baseMapControl=L.control.layers({'Mapa de calles':streets},undefined,{position:'topright',collapsed:false}).addTo(map);
document.querySelector('#basemap-switcher')!.append(baseMapControl.getContainer()!);
addExplorerControls(map);
const markers=L.layerGroup().addTo(map);let offices:Office[]=[];let visible:Office[]=[];let config={editing:false,localEditing:false};let selectedId="";let moduleFeatures:GeoJSON.Feature[]=[];const highlight=L.geoJSON(undefined,{style:{color:"#c55120",weight:4,fillColor:"#e9b742",fillOpacity:.25}}).addTo(map);L.control.scale({imperial:false}).addTo(map);

function safePhotoUrl(value:unknown){
 const raw=String(value||'');
 if(/^\/(?:office|location|faculty)-photos\/[a-z0-9._-]+$/i.test(raw))return raw;
 try{const url=new URL(raw);return url.protocol==='https:'?url.href:null}catch{return null}
}
function photoUrls(properties:Record<string,unknown>){
 const values=Array.isArray(properties.foto_urls)?properties.foto_urls:[properties.foto_url];
 return [...new Set(values.map(safePhotoUrl).filter((value):value is string=>Boolean(value)))];
}
function appendPhotoGallery(container:Element,properties:Record<string,unknown>,subject:string){
 const urls=photoUrls(properties);if(!urls.length)return;
 const gallery=document.createElement('section');gallery.className='photo-gallery';gallery.setAttribute('aria-label',`Fotografías de ${subject}`);
 const heading=document.createElement('h3');heading.textContent=urls.length>1?'Fotografías aportadas':'Fotografía aportada';
 const grid=document.createElement('div');grid.className='photo-gallery__grid';
 urls.forEach((url,index)=>{const figure=document.createElement('figure');const image=document.createElement('img');image.src=url;image.alt=`${subject} · vista ${index+1}`;image.loading='lazy';if(url.startsWith('https://'))image.referrerPolicy='no-referrer';image.onerror=()=>figure.remove();const caption=document.createElement('figcaption');caption.textContent=String(properties.foto_descripcion||`${subject} · registro aportado por el equipo.`);figure.append(image,caption);grid.append(figure)});
 gallery.append(heading,grid);container.append(gallery);
}

function select(office:Office){selectedId=String(office.properties.codigo_provisional);const p=office.properties;const detail=document.querySelector('#detail')!;detail.removeAttribute('hidden');document.querySelector('aside')!.inert=true;detail.replaceChildren();
 const back=document.createElement('button');back.className='back-directory';back.textContent='Volver al directorio';back.onclick=()=>{detail.setAttribute('hidden','');selectedId='';document.querySelector('aside')!.inert=false;highlight.clearLayers();render();document.querySelector<HTMLInputElement>('#search')!.focus()};detail.append(back);back.focus({preventScroll:true});
 const kind=document.createElement('p');kind.className='office-kind';kind.textContent=p.tipo==='DECANATURA'?'Decanatura':'Vicedecanatura';detail.append(kind);const title=document.createElement('h2');title.textContent=String(p.facultad);detail.append(title);addFavoriteAction(detail,selectedId);detail.append(navigationPanel(office,map));
 for(const [label,key] of [['Localidad','localidad'],['Oficina','tipo'],['Clasificación','categoria_ambiente'],['Responsable publicado','responsable_publicado'],['Dirección de referencia','direccion_referencia'],['Módulo de referencia','modulo_referencia'],['Piso','piso'],['Cómo llegar a la oficina','referencia'],['Servicios','servicios'],['Horario','horario'],['Teléfono de referencia','telefono_referencia'],['Correo de referencia','correo_referencia'],['Referencia cartográfica','etiqueta_mapa'],['Precisión','precision'],['Registro de campo','fuente_registro'],['Fecha de consulta','fecha_consulta'],['Observaciones de la fuente','nota_fuente']]){if(!p[key] || key==='tipo')continue;const row=document.createElement('p');const b=document.createElement('b');b.textContent=label;row.append(b,document.createElement('br'),String(p[key]||'Pendiente de confirmar'));detail.append(row)}
 for(const [label,key] of [['Fuente institucional','fuente'],['Fuente de ubicación','fuente_coordenada'],['Documento sobre la oficina','fuente_oficina'],['Buscar en Google Maps','maps']]){try{const url=new URL(String(p[key]));if(url.protocol!=='https:')continue;const a=document.createElement('a');a.href=url.href;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';detail.append(a,document.createElement('br'))}catch{}}
 const badge=document.createElement('p');badge.className='quality';badge.textContent=String(p.estado_ubicacion).replaceAll('_',' ');title.after(badge);highlight.clearLayers();const module=moduleFeatures.find(f=>String(f.properties?.modulo)===String(p.modulo_referencia));if(module){highlight.addData(module);highlight.bringToFront();const info=document.createElement('p');info.className='module-measure';const area=module.properties?.area_m2;info.textContent=typeof area==='number'?`Superficie del polígono del módulo: ${area.toLocaleString('es-BO',{maximumFractionDigits:2})} m². No representa el área interior de esta oficina.`:'Este polígono requiere revisión geométrica antes de calcular su superficie.';detail.append(info)}(detail as HTMLElement).scrollTop=0;
 appendPhotoGallery(detail,p,String(p.facultad));
 if(config.editing&&isEditor()){const edit=document.createElement('button');edit.className='primary';edit.textContent='Editar datos y ubicación';edit.onclick=()=>openEditor(office,false,saved=>{offices=offices.map(o=>o.properties.codigo_provisional===saved.properties.codigo_provisional?saved:o);populateLocalities();render();select(saved);showNotice('Cambios guardados en el servidor.')},callback=>{showNotice('Haz clic en el mapa para elegir la ubicación aproximada. Pulsa Escape para cancelar.');document.querySelector('dialog')?.close();map.getContainer().classList.add('picking');const finish=()=>{map.getContainer().classList.remove('picking');document.querySelector<HTMLElement>('#notice')!.hidden=true;document.removeEventListener('keydown',cancel)};const click=(e:L.LeafletMouseEvent)=>{finish();callback(e.latlng.lat,e.latlng.lng)};const cancel=(e:KeyboardEvent)=>{if(e.key==='Escape'){map.off('click',click);finish();document.querySelector<HTMLDialogElement>('dialog')?.showModal()}};document.addEventListener('keydown',cancel);map.once('click',click)});detail.append(edit)}
 if(office.geometry){const [lng,lat]=office.geometry.coordinates;map.invalidateSize();map.setView([lat,lng],18,{animate:false})}
 document.querySelectorAll<HTMLButtonElement>('.office').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===selectedId)));

}
function render(){const query=(document.querySelector<HTMLInputElement>('#search')!).value;const types=Array.from(document.querySelectorAll<HTMLInputElement>('#office-types input:checked')).map(x=>x.value);const filtered=filterOffices(offices,{query,types,locality:document.querySelector<HTMLSelectElement>('#locality')!.value,location:document.querySelector<HTMLSelectElement>('#location')!.value}).filter(o=>!filteringFavorites()||isFavorite(String(o.properties.codigo_provisional))).sort((a,b)=>{const mainCampus=(o:Office)=>String(o.properties.localidad).toLowerCase().includes('santa cruz de la sierra')?0:1;return mainCampus(a)-mainCampus(b)||String(a.properties.facultad).localeCompare(String(b.properties.facultad),'es')});visible=filtered;renderTable(document.querySelector<HTMLElement>('#table')!,filtered,select);const list=document.querySelector('#list')!;list.replaceChildren();markers.clearLayers();
 document.querySelector('#status')!.textContent=`${filtered.length} oficinas · ${new Set(filtered.map(o=>o.properties.facultad)).size} facultades`;
 const faculties=new Map<string,HTMLElement>();
 for(const office of filtered){
   const p=office.properties;
   const faculty=String(p.facultad);
   let group=faculties.get(faculty);
   if(!group){
     group=document.createElement('section');group.className='faculty';
     const heading=document.createElement('h2');heading.textContent=faculty;
     const locality=document.createElement('p');locality.textContent=String(p.localidad);
     group.append(heading,locality);list.append(group);faculties.set(faculty,group);
   }
   const button=document.createElement('button');button.className='office';
   button.dataset.id=String(p.codigo_provisional);
   button.textContent=p.tipo==='DECANATURA'?'Decanatura':'Vicedecanatura';
   button.setAttribute('aria-label',button.textContent+' · '+faculty);
   button.setAttribute('aria-pressed',String(button.dataset.id===selectedId));
   button.onclick=()=>select(office);group.append(button);
 }
 const groups=new Map<string,Office[]>();for(const o of filtered){if(o.geometry&&showFacultyMarker(o.properties.facultad)){const key=o.geometry.coordinates.join(',');groups.set(key,[...(groups.get(key)||[]),o])}}
 for(const group of groups.values()){const [lng,lat]=group[0].geometry!.coordinates;const marker=L.marker([lat,lng],{title:`${group.length} oficinas: ${group.map(o=>o.properties.facultad).filter((v,i,a)=>a.indexOf(v)===i).join('; ')}`,icon:L.divIcon({className:'office-pin',html:`<span style="background:${colorFor(group[0])}">${group.length}</span>`,iconSize:[27,27],iconAnchor:[13,13]})}).addTo(markers);marker.bindTooltip(group.length>1?`${group.length} oficinas comparten esta coordenada; revisa su precisión`:String(group[0].properties.facultad));marker.on('click',()=>{const popup=document.createElement('div');const title=document.createElement('b');title.textContent=group.length>1?'Oficinas en esta referencia':'Oficina';popup.append(title);for(const office of group){const button=document.createElement('button');button.className='popup-office';button.textContent=`${office.properties.facultad} — ${office.properties.tipo==='DECANATURA'?'Decanatura':'Vicedecanatura'}`;button.onclick=()=>{select(office);map.closePopup()};popup.append(button)}marker.bindPopup(popup).openPopup()})}
 if(!filtered.length)list.textContent=filteringFavorites()?'Todavía no guardaste oficinas favoritas. Abrí una ficha y elegí “Guardar en favoritos”.':'No hay oficinas que coincidan. Cambia la búsqueda o activa una capa.';
}
document.querySelector('#search')!.addEventListener('input',render);document.querySelector('#office-types')!.addEventListener('change',render);
document.querySelector('#locality')!.addEventListener('change',()=>{render();const coords=visible.filter(o=>o.geometry).map(o=>L.latLng(o.geometry!.coordinates[1],o.geometry!.coordinates[0]));if(coords.length)map.fitBounds(L.latLngBounds(coords),{padding:[35,35],maxZoom:17})});document.querySelector('#location')!.addEventListener('change',render);
document.querySelector('#export')!.addEventListener('click',()=>downloadOffices(visible));
document.querySelector('#reset')!.addEventListener('click',()=>{document.querySelector<HTMLInputElement>('#search')!.value='';for(const id of ['locality','location'])document.querySelector<HTMLSelectElement>('#'+id)!.value='';document.querySelectorAll<HTMLInputElement>('#office-types input').forEach(i=>i.checked=true);render()});
document.querySelector('#table-toggle')!.addEventListener('click',()=>{const panel=document.querySelector<HTMLElement>('#inventory')!;panel.hidden=!panel.hidden;const button=document.querySelector<HTMLButtonElement>('#table-toggle')!;button.setAttribute('aria-expanded',String(!panel.hidden));button.textContent=panel.hidden?'Ver tabla':'Ocultar tabla';if(!panel.hidden)panel.scrollIntoView({behavior:'auto'})});
function colorFor(office:Office){const state=String(office.properties.estado_ubicacion);return state==='simulado'?'#8a52ad':state.startsWith('verificado')?'#187658':'#ad7c13'}
function showNotice(text:string){const notice=document.querySelector<HTMLElement>('#notice')!;notice.textContent=text;notice.hidden=false}
function populateLocalities(){const element=document.querySelector<HTMLSelectElement>('#locality')!;const previous=element.value;element.replaceChildren(new Option('Todas las localidades',''));for(const locality of [...new Set(offices.map(o=>String(o.properties.localidad||'Por confirmar')))].sort())element.append(new Option(locality,locality));element.value=previous}
function infrastructureIcon(type:string){
 const paths:Record<string,string>={
  acceso_facultad:'<path d="M7 21V4h10v17M10 21V8h7M13.5 14h.01"/>',
  biblioteca:'<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v17H7.5A3.5 3.5 0 0 0 4 22zM20 5.5A3.5 3.5 0 0 0 16.5 2H13v17h3.5A3.5 3.5 0 0 1 20 22z"/>',
  modulo_servicios:'<path d="M4 21V7l8-4 8 4v14M8 10h2m4 0h2M8 14h2m4 0h2M10 21v-3h4v3"/>'
 };
 if(type==='bano')return L.divIcon({className:'infra-icon',html:'<span class="infra-icon__surface infra-icon__surface--bano"><span class="infra-icon__emoji" aria-hidden="true">🚻</span></span>',iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-15]});
 const key=paths[type]?type:'biblioteca';
 return L.divIcon({className:'infra-icon',html:`<span class="infra-icon__surface infra-icon__surface--${key}"><svg aria-hidden="true" viewBox="0 0 24 24">${paths[key]}</svg></span>`,iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-15]});
}
function infrastructureStyle(name:string){
 if(name==='jardines')return {color:'#39723a',weight:1.5,fillColor:'#6cae55',fillOpacity:.46};
 if(name==='modulos')return {color:'#216aa5',weight:1.5,fillOpacity:.13};
 if(name==='sedes')return {color:'#3c895d',weight:2,fillOpacity:0,dashArray:'5,5'};
 return {color:'#6b8595',weight:1.5,fillOpacity:.13};
}
setupMapPrint(map,()=>({offices:visible,layers:Array.from(document.querySelectorAll<HTMLInputElement>('#infrastructure label input:checked')).map(input=>({key:input.dataset.layer||'',label:input.parentElement?.textContent?.trim()||''})).filter(layer=>layer.label)}));
document.querySelector('#extent')!.addEventListener('click',()=>{const coords=visible.filter(o=>o.geometry).map(o=>{const [lng,lat]=o.geometry!.coordinates;return L.latLng(lat,lng)});if(coords.length)map.fitBounds(L.latLngBounds(coords),{padding:[30,30],maxZoom:16});else showNotice('Los registros filtrados todavía no tienen coordenadas.')});
Promise.all([loadOffices(),loadConfig()]).then(([data,settings])=>{offices=data;config=settings;populateLocalities();render()}).catch(()=>{document.querySelector('#status')!.textContent='No se pudo conectar con la API. Comprueba que el backend esté iniciado y vuelve a cargar.'});
initFavorites(render);
initAuth(()=>{void syncFavorites();if(selectedId){const selected=offices.find(o=>String(o.properties.codigo_provisional)===selectedId);if(selected)select(selected)}});

loadLayers().then(layers=>{
 const group=document.querySelector('#infrastructure')!;group.replaceChildren();const legend=document.createElement('legend');legend.textContent='Infraestructura y módulos';group.append(legend);
 const labels:Record<string,string>={modulos:'Módulos oficiales UAGRM',sedes:'Límites de sedes UAGRM',edificios:'Edificios cartografiados OSM',entradas:'Entradas al campus',senderos:'Caminos OSM (verde: peatonal, naranja: escaleras, rojo: servicio)',jardines:'Jardines y jardineras (OSM + equipo)',servicios:'🚻 Baños y servicios (OSM + equipo)',accesos_facultades:'Accesos facultativos por verificar'};
 for(const data of layers){
  const tooltips:L.Tooltip[]=[];
  if(data.name==='modulos')moduleFeatures=data.features;
  const layer=L.geoJSON(data,{style:feature=>data.name==='senderos'?pathStyle(String(feature?.properties?.tipo)):infrastructureStyle(data.name),pointToLayer:(feature,latlng)=>['servicios','accesos_facultades'].includes(data.name)?L.marker(latlng,{icon:infrastructureIcon(String(feature.properties?.tipo))}):L.circleMarker(latlng,{radius:4,color:'#187658'}),onEachFeature:(feature,shape)=>{
   const props=feature.properties||{};
   if(data.name==='modulos'&&props.modulo){const text=document.createElement('span');text.textContent=String(props.modulo);shape.bindTooltip(text,{permanent:true,direction:'center',className:'module-label'});const tip=shape.getTooltip();if(tip)tooltips.push(tip)}else shape.bindTooltip(String(props.nombre||data.name));
   shape.on('click',()=>{const popup=document.createElement('div');const title=document.createElement('b');title.textContent=String(props.nombre||data.name);popup.append(title);const details=[props.piso&&`Piso: ${props.piso}`,props.uso&&`Uso: ${props.uso}`,props.alcance&&String(props.alcance),props.observaciones&&String(props.observaciones)].filter(Boolean);if(details.length){const reported=document.createElement('p');reported.textContent=details.join(' · ');popup.append(reported)}const description=document.createElement('p');description.textContent=data.name==='modulos'?'Polígono publicado por UAGRM. Identifica el módulo; las puertas de oficinas requieren confirmación.':String(props.precision||'Geometría publicada; consultar fuente y actualidad.');popup.append(description);const measurements=document.createElement('p');const area=props.area_m2;const length=props.longitud_m;measurements.textContent=typeof area==='number'?`Superficie del polígono: ${area.toLocaleString('es-BO')} m² · perímetro: ${Number(props.perimetro_m).toLocaleString('es-BO')} m`:typeof length==='number'?`Longitud: ${length.toLocaleString('es-BO')} m`:data.name==='jardines'&&typeof props.perimetro_m==='number'?`Perímetro aproximado: ${Number(props.perimetro_m).toLocaleString('es-BO')} m`:String(props.estado||'Medición pendiente o geometría por revisar').replaceAll('_',' ');popup.append(measurements);if(props.reparacion_geometrica){const repair=document.createElement('small');repair.textContent='Geometría corregida topológicamente; original conservado.';popup.append(repair)}appendPhotoGallery(popup,props,String(props.nombre||data.name));for(const office of offices.filter(o=>props.modulo&&String(o.properties.modulo_referencia)===String(props.modulo))){const button=document.createElement('button');button.className='popup-office';button.textContent=`${office.properties.facultad} — ${office.properties.tipo}`;button.onclick=()=>{select(office);map.closePopup()};popup.append(button)}try{const url=new URL(String(props.fuente));if(url.protocol==='https:'){const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ver ubicación aportada';popup.append(link)}}catch{}shape.bindPopup(popup).openPopup()});
  }});
  const label=document.createElement('label');const check=document.createElement('input');check.type='checkbox';check.dataset.layer=data.name;check.disabled=data.features.length===0;check.checked=['modulos','sedes','senderos','jardines','servicios'].includes(data.name);if(check.checked)layer.addTo(map);check.addEventListener('change',()=>{if(check.checked)layer.addTo(map);else map.removeLayer(layer)});label.append(check,` ${labels[data.name]||data.name} (${data.features.length})`);group.append(label);
  if(data.name==='modulos'){const updateLabels=()=>tooltips.forEach(t=>{const el=t.getElement();if(el)el.style.display=map.getZoom()>=17?'':'none'});map.on('zoomend',updateLabels);layer.on('add',updateLabels);updateLabels()}
 }
 const checkFire=document.createElement('input');checkFire.type='checkbox';
 checkFire.dataset.layer='extintores';const fireLabel=document.createElement('label');fireLabel.append(checkFire,' Extintores (referencias y reportados)');group.append(fireLabel);
 fetch('/extintores.geojson').then(r=>r.json()).then(data=>{
   const icon=L.icon({iconUrl:'/extintor.svg',iconSize:[20,20]});
   const markers=L.geoJSON(data,{pointToLayer:(f,ll)=>{
     const content=document.createElement('div');
     const title=document.createElement('b');title.textContent=String(f.properties.nombre||f.properties.edificio);const note=document.createElement('p');note.textContent=String(f.properties.observaciones||f.properties.precision||'Presencia y ubicación pendientes de verificar.');content.append(title,note);appendPhotoGallery(content,f.properties,String(f.properties.nombre||f.properties.edificio));
     return L.marker(ll,{icon}).bindPopup(content);
   }});
   fireLabel.append(` (${data.features.length})`);
   checkFire.onchange=()=>checkFire.checked?markers.addTo(map):map.removeLayer(markers);
   if(checkFire.checked)markers.addTo(map);
 }).catch(()=>{checkFire.disabled=true;fireLabel.append(' (sin datos)')});
 const note=document.createElement('small');note.textContent='UAGRM: módulos y referencias facultativas. OSM: áreas verdes, baños y servicios (ODbL). Accesos y extintores requieren verificación de campo.';group.append(note);
}).catch(()=>{document.querySelector('#infrastructure')!.textContent='No se pudieron cargar las capas. Recarga la página.'});
