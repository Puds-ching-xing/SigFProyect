import {test,expect} from '@playwright/test';

test('Politécnica: dos destinos en PB, envolvente, corte y referencias',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});
 await page.route('**/politecnica-preview',route=>route.fulfill({contentType:'text/html',body:`<html lang="es"><body><button id="dean">Decanatura</button><button id="vice">Vicedecanatura</button><script type="module">import {openIndoorTour} from '/src/indoor.ts';document.querySelector('#dean').onclick=()=>openIndoorTour('Decanatura','POLITECNICA');document.querySelector('#vice').onclick=()=>openIndoorTour('Vicedecanatura','POLITECNICA');</script></body></html>`}));
 await page.goto('/politecnica-preview');
 for(const office of ['Decanatura','Vicedecanatura']){
  await page.getByRole('button',{name:office,exact:true}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:office+' · Politécnica'})).toBeVisible();
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByLabel('Explorar nivel').locator('option')).toHaveCount(2);
  await expect(dialog.locator('.indoor-intro')).toContainText('planta baja del módulo 212');
  await expect(dialog.locator('.indoor-steps button')).toHaveCount(4);
  await expect(dialog.locator('.indoor-steps button').last()).toContainText(office.toLowerCase());
  await expect(dialog.getByLabel('Abrir edificio para ver el interior')).not.toBeChecked();
  await dialog.getByRole('button',{name:'Restablecer cámara'}).click();
  if(office==='Decanatura')await page.screenshot({path:'tmp/politecnica-exterior.png'});
  await dialog.getByLabel('Explorar nivel').selectOption('0');
  await dialog.getByLabel('Abrir edificio para ver el interior').check();
  await dialog.getByRole('button',{name:'Ver desde arriba'}).click();
  await expect(dialog.locator('.indoor-floor-description')).toContainText('disposición exacta');
  if(office==='Decanatura')await page.screenshot({path:'tmp/politecnica-pb-planta.png'});
  await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();
  await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Pausar',exact:true}).click();
  await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();
  await expect(dialog.locator('.indoor-status')).toContainText('planta baja');
  await dialog.locator('summary').click();
  await expect(dialog.getByRole('link',{name:'Directorio: oficinas en PB'})).toHaveAttribute('href',/directorio_pisos.webp$/);
  if(office==='Decanatura'){
   await page.setViewportSize({width:390,height:844});
   expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
   await page.screenshot({path:'tmp/politecnica-mobile.png'});
   await page.setViewportSize({width:1440,height:1000});
  }
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});

test('Registro y geometría mantienen destinos propios para cada facultad',async({page})=>{
 await page.route('**/politecnica-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/politecnica-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo local servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  // @ts-expect-error Módulo local servido por Vite.
  const {buildPolitecnica}=await import('/src/politecnica-model.ts');
  const scene={add:()=>{}};
  const dean=buildPolitecnica(scene,false),vice=buildPolitecnica(scene,true);
  return {registry:indoorFacultyForName('Facultad Politécnica'),unknown:indoorFacultyForName('Otra facultad'),dean:dean.end.toArray(),vice:vice.end.toArray(),levels:dean.floors.length,stairs:dean.stairGroups.length,points:dean.points.map((p:{y:number})=>p.y),stops:dean.stops};
 });
 expect(result.registry).toBe('POLITECNICA');expect(result.unknown).toBe(null);
 expect(result.levels).toBe(1);expect(result.stairs).toBe(0);
 expect(result.dean[2]).not.toBe(result.vice[2]);expect(Math.max(...result.points)).toBeLessThan(.5);
 expect(result.stops).toHaveLength(4);expect(result.stops.at(-1)).toBe(1);
});
