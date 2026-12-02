import type {Office} from './api';
export function renderTable(container:HTMLElement,offices:Office[],onSelect:(office:Office)=>void):void {
 container.replaceChildren();const table=document.createElement('table');const caption=table.createCaption();caption.textContent=`Inventario filtrado: ${offices.length} oficinas`;
 const header=table.createTHead().insertRow();for(const label of ['Facultad','Oficina','Localidad','MÃ³dulo','UbicaciÃ³n']){const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th)}
 const body=table.createTBody();for(const office of offices){const p=office.properties;const row=body.insertRow();const button=document.createElement('button');button.className='table-link';button.textContent=String(p.facultad);button.onclick=()=>onSelect(office);row.insertCell().append(button);for(const value of [p.tipo==='DECANATURA'?'Decanatura':'Vicedecanatura',p.localidad,p.modulo_referencia||'Pendiente',office.geometry?String(p.estado_ubicacion).replaceAll('_',' '):'Sin coordenadas'])row.insertCell().textContent=String(value)}container.append(table);
}
