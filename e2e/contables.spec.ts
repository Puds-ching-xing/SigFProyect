import {test,expect} from '@playwright/test';

test('Ciencias Contables: dos destinos en planta baja y dos plantas explorables',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/contables-preview',route=>route.fulfill({contentType:'text/html',body:`<html lang="es"><body><button id="dean">Decanatura</button><button id="vice">Vicedecanatura</button><script type="module">import {openIndoorTour} from '/src/indoor.ts';document.querySelector('#dean').onclick=()=>openIndoorTour('Decanatura','CONTABLES');document.querySelector('#vice').onclick=()=>openIndoorTour('Vicedecanatura','CONTABLES');</script></body></html>`}));
 await page.goto('/contables-preview');
 for(const office of ['Decanatura','Vicedecanatura']){
  await page.getByRole('button',{name:office,exact:true}).click();const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:office+' · Ciencias Contables'})).toBeVisible();
  await expect(dialog.locator('canvas')).toBeVisible();await expect(dialog.getByLabel('Explorar nivel').locator('option')).toHaveCount(3);
  await expect(dialog.locator('.indoor-steps button')).toHaveCount(3);
  await expect(dialog.locator('.indoor-intro')).toContainText(office==='Decanatura'?'derecha':'central');
  if(office==='Decanatura')await page.screenshot({path:'tmp/contables-maqueta.png'});
  await dialog.getByLabel('Explorar nivel').selectOption('0');await dialog.getByRole('button',{name:'Ver desde arriba'}).click();
  await expect(dialog.locator('.indoor-floor-description')).toContainText('seis ambientes');
  if(office==='Decanatura')await page.screenshot({path:'tmp/contables-pb.png'});
  await dialog.getByLabel('Explorar nivel').selectOption('1');await expect(dialog.locator('.indoor-floor-description')).toContainText('segundo croquis');
  await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Pausar',exact:true}).click();await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();
  await expect(dialog.locator('.indoor-status')).toContainText('planta baja');
  await page.setViewportSize({width:390,height:844});expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
  if(office==='Decanatura')await page.screenshot({path:'tmp/contables-mobile.png'});
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await page.setViewportSize({width:1440,height:1000});
 }
 expect(errors).toEqual([]);
});

test('Contables mantiene los destinos en sus ambientes de PB',async({page})=>{
 await page.route('**/contables-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/contables-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildContables}=await import('/src/contables-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const parent={add:()=>{}};const dean=buildContables(parent,false),vice=buildContables(parent,true);
  return {registry:indoorFacultyForName('Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas'),annexes:dean.floors.map((f:{children:{name:string}[]})=>f.children.some(o=>o.name.startsWith('contables-classroom-block-'))),bridge:dean.floors[1].children.some((o:{name:string})=>o.name==='contables-upper-bridges'),annexCut:dean.upperWalls.filter((w:{parent:{name:string}})=>w.parent?.name.startsWith('contables-classroom-block-')).length,levels:dean.floors.length,stairs:dean.stairGroups.length,dean:dean.end.toArray(),vice:vice.end.toArray(),route:dean.points.map((p:{x:number;y:number;z:number})=>[p.x,p.y,p.z]),points:[...dean.points,...vice.points].map((p:{y:number})=>p.y),stops:dean.stops};
 });
 expect(result.annexes.every(Boolean)).toBe(true);expect(result.bridge).toBe(true);expect(result.annexCut).toBeGreaterThan(0);expect(result.registry).toBe('CONTABLES');expect(result.levels).toBe(2);expect(result.stairs).toBe(1);
 expect(result.dean[0]).toBeGreaterThan(6);expect(result.dean[0]).toBeLessThan(18);
 expect(result.vice[0]).toBeGreaterThan(-11);expect(result.vice[0]).toBeLessThan(6);
 expect(Math.max(...result.points)).toBeLessThan(.5);expect(result.dean[2]).toBeGreaterThan(-2);expect(result.vice[2]).toBeGreaterThan(-2);
 expect(result.route[0]).toEqual([10,.2,-21]);expect(result.route[2]).toEqual([21.5,.2,-12]);expect(result.route[3]).toEqual([21.5,.2,12]);expect(result.route.slice(0,-2).every(([x,,z]:number[])=>Math.abs(x)>18||Math.abs(z)>10)).toBe(true);
 expect(result.stops).toHaveLength(3);expect(result.stops.at(-1)).toBe(1);
});
