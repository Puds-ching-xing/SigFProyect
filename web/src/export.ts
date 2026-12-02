import type {Office} from './api';
export function downloadOffices(offices:Office[]):void {
 const features=offices.map(o=>({type:'Feature',geometry:o.geometry,properties:o.properties}));
 const blob=new Blob([JSON.stringify({type:'FeatureCollection',features},null,2)],{type:'application/geo+json'});
 const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='oficinas-uagrm-filtradas.geojson';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
