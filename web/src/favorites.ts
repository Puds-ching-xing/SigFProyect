import {apiBase} from './api';
import {authToken} from './auth';

const favorites=new Set<string>();
let filterActive=false;
let onChange=()=>{};
let filterButton:HTMLButtonElement;

export const isFavorite=(code:string)=>favorites.has(code);
export const filteringFavorites=()=>filterActive;

function updateFilter(){
 const signedIn=Boolean(authToken());
 filterButton.hidden=!signedIn;
 if(!signedIn)filterActive=false;
 filterButton.setAttribute('aria-pressed',String(filterActive));
 filterButton.textContent=`★ Mis favoritos${favorites.size?` (${favorites.size})`:''}`;
}

export function initFavorites(refresh:()=>void){
 onChange=refresh;
 filterButton=document.createElement('button');
 filterButton.type='button';
 filterButton.className='favorites-filter';
 filterButton.hidden=true;
 filterButton.onclick=()=>{filterActive=!filterActive;updateFilter();onChange()};
 document.querySelector('#search')!.closest('label')!.after(filterButton);
}

export async function syncFavorites(){
 favorites.clear();
 const token=authToken();
 if(token){
  try{
   const response=await fetch(`${apiBase}/api/v1/favorites`,{headers:{Authorization:`Bearer ${token}`}});
   if(response.ok){const result=await response.json() as {codes:string[]};if(authToken()===token)result.codes.forEach(code=>favorites.add(code))}
  }catch{/* El atlas sigue disponible si falla la red. */}
 }
 updateFilter();onChange();
}

export function addFavoriteAction(host:Element,code:string){
 if(!authToken())return;
 const button=document.createElement('button');
 button.type='button';button.className='favorite-action';
 const label=()=>{button.textContent=isFavorite(code)?'★ Quitar de favoritos':'☆ Guardar en favoritos';button.setAttribute('aria-pressed',String(isFavorite(code)))};
 label();
 button.onclick=async()=>{
  const token=authToken();if(!token)return;
  const save=!isFavorite(code);button.disabled=true;
  try{
   const response=await fetch(`${apiBase}/api/v1/favorites/${encodeURIComponent(code)}`,{method:save?'PUT':'DELETE',headers:{Authorization:`Bearer ${token}`}});
   if(!response.ok)throw Error('No se pudo guardar. Intentá de nuevo.');
   if(save)favorites.add(code);else favorites.delete(code);
   updateFilter();label();onChange();
  }catch(error){button.textContent=(error as Error).message;setTimeout(label,2500)}
  finally{button.disabled=false}
 };
 host.append(button);
}
