import L from 'leaflet';

export function addExplorerControls(map: L.Map) {
  const surface = map.getContainer();
  const control = new L.Control({position:'topleft'});
  const group = document.createElement('div');
  group.className = 'explorer-controls leaflet-bar';
  L.DomEvent.disableClickPropagation(group);
  control.onAdd = () => group;
  control.addTo(map);

  function button(label: string, icon: string) {
    const item = document.createElement('button');
    item.type = 'button';
    item.title = label;
    item.setAttribute('aria-label', label);
    item.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24">'+icon+'</svg>';
    group.append(item);
    return item;
  }

  const locate = button('Centrar en mi ubicación','<g stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="7"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></g><circle cx="12" cy="12" r="3" fill="currentColor"/>');
  const peg = button('Arrastrar para explorar con Street View','<g stroke="#885c12" stroke-linejoin="round" fill="#ffbd30"><circle cx="12" cy="4" r="3"/><path d="M9 8h6l3 6-2 1-2-4v5l1 6h-2l-1-5-1 5H9l1-6v-5l-2 4-2-1z"/></g>');
  const status = document.createElement('div');
  status.className = 'explorer-status';
  status.setAttribute('role','status');
  group.append(status);
  let position: L.LayerGroup | undefined;
  locate.onclick = () => {
    if (!navigator.geolocation) {status.textContent='La ubicación requiere un navegador compatible y una conexión segura.'; return;}
    locate.disabled=true;
    status.textContent='Buscando tu ubicación…';
    navigator.geolocation.getCurrentPosition(({coords})=>{
      locate.disabled=false;
      position?.remove();
      const point = L.latLng(coords.latitude,coords.longitude);
      position=L.layerGroup([
        L.circle(point,{radius:coords.accuracy,color:'#3673bc',weight:1,fillOpacity:.12,interactive:false}),
        L.circleMarker(point,{radius:7,weight:3,color:'white',fillColor:'#2163bc',fillOpacity:1}).bindTooltip('Tu ubicación')
      ]).addTo(map);
      map.setView(point,17);
      status.textContent='Ubicación aproximada · ±'+Math.round(coords.accuracy)+' m';
    },error=>{
      locate.disabled=false;
      status.textContent=error.code===1?'Permití el acceso a la ubicación en tu navegador.':'No se pudo ubicar tu dispositivo. Volvé a intentarlo.';
    },{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
  };

  let choosing=false;
  let ghost: SVGElement | undefined;
  function cancel() {
    choosing=false;
    surface.classList.remove('choose-panorama');
    peg.setAttribute('aria-pressed','false');
    ghost?.remove();
    ghost=undefined;
    status.textContent='';
  }
  function panorama(point: L.LatLng) {
    cancel();
    const url=new URL('https://www.google.com/maps/@');
    url.search=new URLSearchParams({api:'1',map_action:'pano',viewpoint:point.lat+','+point.lng}).toString();
    const link=document.createElement('a');
    link.href=url.href;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='Abrir Street View en este punto';
    const panel=document.createElement('dialog');
    panel.className='street-view-panel';
    panel.setAttribute('aria-label','Street View');
    const close=document.createElement('button');
    close.textContent='Volver al mapa';
    close.onclick=()=>panel.close();
    const bar=document.createElement('div');
    bar.append(close,link);
    panel.append(bar);
    const key=import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY?.trim();
    if(key){
      const frame=document.createElement('iframe');
      const embed=new URL('https://www.google.com/maps/embed/v1/streetview');
      embed.search=new URLSearchParams({key,location:point.lat+','+point.lng,language:'es'}).toString();
      frame.title='Panorama interactivo de la ubicación elegida';
      frame.allowFullscreen=true;
      frame.referrerPolicy='strict-origin-when-cross-origin';
      frame.src=embed.href;
      panel.append(frame);
    }else{
      const message=document.createElement('p');
      message.textContent='La vista integrada necesita una clave de Google Maps del proyecto. Por ahora podés explorar este punto con el enlace a Google.';
      panel.append(message);
    }
    panel.onclose=()=>{panel.remove();peg.focus();};
    document.body.append(panel);
    panel.showModal();
  }
  function choose() {
    choosing=true;
    peg.setAttribute('aria-pressed','true');
    surface.classList.add('choose-panorama');
    status.textContent='Elegí una calle. Enter usa el centro del mapa. Escape cancela.';
    surface.focus();
  }
  peg.setAttribute('aria-pressed','false');
  let start: {x:number;y:number;id:number}|undefined;
  peg.onpointerdown=e=>{
    if(e.button!==0)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    peg.setPointerCapture(e.pointerId);
  };
  peg.onpointermove=e=>{
    if(start?.id!==e.pointerId)return;
    if(!ghost && Math.hypot(e.clientX-start.x,e.clientY-start.y)>5){
      ghost=peg.querySelector('svg')!.cloneNode(true) as SVGElement;
      ghost.classList.add('panorama-ghost');
      document.body.append(ghost);
    }
    if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}
  };
  peg.onpointerup=e=>{
    if(start?.id!==e.pointerId)return;
    start=undefined;
    if(!ghost){if(choosing)cancel();else choose();return;}
    const target=document.elementFromPoint(e.clientX,e.clientY);
    if(target && surface.contains(target) && !target.closest('.leaflet-control'))panorama(map.mouseEventToLatLng(e));
    else cancel();
  };
  peg.onpointercancel=()=>{start=undefined;cancel()};
  peg.onclick=e=>{if(e.detail===0){if(choosing)cancel();else choose();}};
  surface.addEventListener('click',e=>{
    if(!choosing || (e.target as Element).closest('.leaflet-control'))return;
    e.stopImmediatePropagation();
    panorama(map.mouseEventToLatLng(e));
  },true);
  surface.addEventListener('keydown',e=>{
    if(e.key==='Escape'){start=undefined;cancel();}
    if(choosing && e.key==='Enter'){e.preventDefault();panorama(map.getCenter());}
  });
}
