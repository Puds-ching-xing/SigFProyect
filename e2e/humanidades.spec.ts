import {test,expect} from '@playwright/test';

test('Humanidades ofrece solo PB y dos recorridos desde el acceso izquierdo',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/humanidades-preview',route=>route.fulfill({contentType:'text/html',body:`<html lang="es"><body><button id="dean">Decanatura</button><button id="vice">Vicedecanatura</button><script type="module">import {openIndoorTour} from '/src/indoor.ts';document.querySelector('#dean').onclick=()=>openIndoorTour('Decanatura','HUMANIDADES');document.querySelector('#vice').onclick=()=>openIndoorTour('Vicedecanatura','HUMANIDADES');</script></body></html>`}));
 await page.goto('/humanidades-preview');
 for(const office of ['Decanatura','Vicedecanatura']){
  await page.getByRole('button',{name:office,exact:true}).click();const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:office+' · Humanidades'})).toBeVisible();await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByLabel('Explorar nivel').locator('option')).toHaveCount(2);
  await expect(dialog.locator('.indoor-intro')).toContainText('planta baja');await expect(dialog.locator('.indoor-note')).toContainText('curichi');
  if(office==='Decanatura')await page.screenshot({path:'tmp/humanidades-maqueta.png'});
  await dialog.getByLabel('Explorar nivel').selectOption('0');await dialog.getByRole('button',{name:'Ver desde arriba'}).click();
  await expect(dialog.locator('.indoor-floor-description')).toContainText('Solo planta baja');
  if(office==='Decanatura')await page.screenshot({path:'tmp/humanidades-pb.png'});
  await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Pausar',exact:true}).click();await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();
  await expect(dialog.locator('.indoor-status')).toContainText('planta baja');
  await page.setViewportSize({width:390,height:844});expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
  if(office==='Decanatura')await page.screenshot({path:'tmp/humanidades-mobile.png'});
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await page.setViewportSize({width:1440,height:1000});
 }
 expect(errors).toEqual([]);
});

test('Humanidades mantiene oficinas a izquierda y derecha en un solo nivel',async({page})=>{
 await page.route('**/humanidades-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/humanidades-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildHumanidades}=await import('/src/humanidades-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const parent={add:()=>{}};const dean=buildHumanidades(parent,false),vice=buildHumanidades(parent,true);
  return {registry:indoorFacultyForName('Facultad de Humanidades'),levels:dean.floors.length,stairs:dean.stairGroups.length,dean:dean.end.toArray(),vice:vice.end.toArray(),points:[...dean.points,...vice.points].map((p:{y:number})=>p.y),entry:dean.points[0].toArray(),stops:dean.stops,approach:dean.points.at(-3).toArray(),doors:dean.floors[0].children.filter((o:{name:string})=>o.name.startsWith('humanidades-door-')).map((o:{name:string})=>o.name)};
 });
 expect(result.registry).toBe('HUMANIDADES');expect(result.levels).toBe(1);expect(result.stairs).toBe(0);
 expect(result.doors.filter((name:string)=>name.endsWith('wood'))).toHaveLength(4);expect(result.doors.filter((name:string)=>name.endsWith('glass'))).toHaveLength(2);expect(result.approach[2]).toBe(-16);
 expect(result.entry[0]).toBeLessThan(-25);expect(result.dean[0]).toBeLessThan(result.vice[0]);
 expect(Math.max(...result.points)).toBeLessThan(.5);expect(result.stops).toHaveLength(3);expect(result.stops.at(-1)).toBe(1);
});
