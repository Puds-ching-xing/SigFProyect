import {test,expect} from '@playwright/test';

test('Jurídicas: cuatro niveles con oficinas en planta baja con destinos distintos',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/juridicas-preview',route=>route.fulfill({contentType:'text/html',body:`<html lang="es"><body><button id="dean">Decanatura</button><button id="vice">Vicedecanatura</button><script type="module">import {openIndoorTour} from '/src/indoor.ts';document.querySelector('#dean').onclick=()=>openIndoorTour('Decanatura','JURIDICAS');document.querySelector('#vice').onclick=()=>openIndoorTour('Vicedecanatura','JURIDICAS');</script></body></html>`}));
 await page.goto('/juridicas-preview');
 for(const office of ['Decanatura','Vicedecanatura']){
  await page.getByRole('button',{name:office,exact:true}).click();const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:office+' · Ciencias Jurídicas'})).toBeVisible();await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByLabel('Explorar nivel').locator('option')).toHaveCount(5);await expect(dialog.locator('.indoor-note')).toContainText('cuatro niveles');await expect(dialog.getByRole('checkbox',{name:'Abrir edificio para ver el interior'})).not.toBeChecked();await dialog.getByRole('checkbox',{name:'Abrir edificio para ver el interior'}).check();
  await dialog.getByLabel('Explorar nivel').selectOption('0');await dialog.getByRole('button',{name:'Ver desde arriba'}).click();
  await expect(dialog.locator('.indoor-floor-description')).toContainText('Dirección de Carrera de Derecho');
  await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();await expect(dialog.locator('.indoor-status')).toContainText('planta baja');
  await page.setViewportSize({width:390,height:844});expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await page.setViewportSize({width:1440,height:1000});
 }
 expect(errors).toEqual([]);
});

test('Jurídicas conserva el pasillo y el orden de las puertas',async({page})=>{
 await page.route('**/juridicas-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/juridicas-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildJuridicas}=await import('/src/juridicas-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const parent={add:()=>{}};const dean=buildJuridicas(parent,false),vice=buildJuridicas(parent,true);
  return {registry:indoorFacultyForName('Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales'),levels:dean.floors.length,stairs:dean.stairGroups.length,neighbor:dean.outside.children.some((o:{name:string})=>o.name==='juridicas-secondary-closed'),pillars:dean.floors.map((f:{children:{name:string}[]})=>f.children.some(o=>o.name==='juridicas-stair-pillar')),dean:dean.end.toArray(),vice:vice.end.toArray(),doors:dean.floors[0].children.filter((o:{name:string})=>o.name.startsWith('juridicas-door-')&&!o.name.includes('CONEXIÓN')).map((o:{name:string;position:{z:number}})=>({name:o.name,z:o.position.z})),entry:dean.points[0].toArray(),stops:dean.stops};
 });
 expect(result.registry).toBe('JURIDICAS');expect(result.levels).toBe(4);expect(result.stairs).toBe(3);expect(result.neighbor).toBe(true);expect(result.pillars.every(Boolean)).toBe(true);expect(result.doors).toHaveLength(3);
 expect(result.doors[0].name).toContain('DECANATURA');expect(result.doors[1].name).toContain('DERECHO');expect(result.doors[2].name).toContain('VICEDECANATURA');
 expect(result.entry[2]).toBeLessThan(result.dean[2]);expect(result.dean[2]).toBeLessThan(result.vice[2]);
 expect(result.dean[1]).toBe(.35);expect(result.vice[1]).toBe(.35);expect(result.stops).toHaveLength(3);
});
