import L from 'leaflet';
import type {Office} from './api';

type PrintState={offices:Office[];layers:string[]};

function make(tag:string,className:string,text=''){
 const element=document.createElement(tag);element.className=className;element.textContent=text;return element;
}

export function setupMapPrint(map:L.Map,getState:()=>PrintState){
 const area=document.querySelector<HTMLElement>('.map-area')!;
 const title=make('div','print-map-title');
 const summary=make('div','print-map-summary');
 const footer=make('div','print-map-footer');
 area.prepend(title);area.append(summary,footer);

 const button=document.querySelector<HTMLButtonElement>('#print')!;
 button.textContent='Crear PDF';button.title='Imprimir la vista actual del mapa con sus capas activas';
 button.addEventListener('click',()=>{
  const state=getState();const bounds=map.getBounds();
  const inView=state.offices.filter(office=>office.geometry&&bounds.contains(L.latLng(office.geometry.coordinates[1],office.geometry.coordinates[0])));
  const dialog=document.createElement('dialog');dialog.className='map-print-dialog';
  const heading=make('h2','','Preparar mapa para PDF');
  const intro=make('p','','Se imprimirá el encuadre que estás viendo en 2D, con el mapa de fondo, los marcadores y las capas activas.');
  const details=make('div','map-print-dialog__details');
  const officeCount=make('strong','',`${inView.length} oficinas visibles en este encuadre`);
  const layerList=make('p','',state.layers.length?`Capas: ${state.layers.join(' · ')}`:'Sin capas de infraestructura activas');
  const hint=make('p','map-print-dialog__hint','En la ventana de impresión elegí “Guardar como PDF”. Para incluir otra zona, mové o acercá el mapa antes de crear el PDF.');
  const actions=make('div','map-print-dialog__actions');
  const cancel=document.createElement('button');cancel.textContent='Volver al mapa';cancel.type='button';cancel.onclick=()=>dialog.close();
  const print=document.createElement('button');print.className='map-print-dialog__primary';print.textContent='Abrir impresión';print.type='button';
  actions.append(cancel,print);details.append(officeCount,layerList);dialog.append(heading,intro,details,hint,actions);document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
  print.onclick=async()=>{
   print.disabled=true;
   const center=map.getCenter(),zoom=map.getZoom(),originalBounds=map.getBounds();
   title.textContent='Atlas SIG · vista actual del mapa';
   summary.textContent=`${inView.length} oficinas en el encuadre · ${state.layers.length?state.layers.join(' · '):'Sin capas adicionales'}`;
   const attribution=map.attributionControl?.getContainer()?.textContent?.trim()||'© OpenStreetMap contributors';
   footer.textContent=`UAGRM · ${new Date().toLocaleDateString('es-BO')} · Datos de oficina sujetos a verificación de campo · Cartografía: ${attribution}`;
   document.body.classList.add('printing-map');
   dialog.close();
   const restore=()=>{document.body.classList.remove('printing-map');map.invalidateSize({pan:false});map.setView(center,zoom,{animate:false})};
   window.addEventListener('afterprint',restore,{once:true});
   map.invalidateSize({pan:false});map.fitBounds(originalBounds,{animate:false});
   await Promise.race([new Promise<void>(resolve=>{const layers:L.TileLayer[]=[];map.eachLayer(layer=>{if(layer instanceof L.TileLayer&&map.hasLayer(layer))layers.push(layer)});if(!layers.length){resolve();return}let pending=layers.length;for(const layer of layers){if(!layer.isLoading()){if(!--pending)resolve()}else layer.once('load',()=>{if(!--pending)resolve()})}}),new Promise<void>(resolve=>setTimeout(resolve,2500))]);
   window.print();
  };
 });
}
