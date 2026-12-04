import {test,expect} from '@playwright/test';

test('FCET: primer piso, patio, referencias y vicedecanato independiente',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/fcet-preview',route=>route.fulfill({contentType:'text/html',body:`<html lang="es"><body><button id="dean">Decanatura</button><button id="vice">Vicedecanatura</button><script type="module">import {openIndoorTour} from '/src/indoor.ts';document.querySelector('#dean').onclick=()=>openIndoorTour('Decanatura','FCET');document.querySelector('#vice').onclick=()=>openIndoorTour('Vicedecanatura','FCET');</script></body></html>`}));
 await page.goto('/fcet-preview');
 for(const office of ['Decanatura','Vicedecanatura']){
  await page.getByRole('button',{name:office,exact:true}).click();const dialog=page.getByRole('dialog');
  await expect(dialog.getByRole('heading',{name:office+' · FCET · Tecnología'})).toBeVisible();
  await expect(dialog.locator('canvas')).toBeVisible();
  await expect(dialog.getByLabel('Explorar nivel').locator('option')).toHaveCount(4);
  await expect(dialog.locator('.indoor-steps button')).toHaveCount(4);
  if(office==='Vicedecanatura'){
   await expect(dialog.locator('.indoor-intro')).toContainText('derecha: vicedecanato');
   await expect(dialog.locator('.indoor-note')).toContainText('vicedecanato a la derecha');
  }else{
   await page.screenshot({path:'tmp/fcet-maqueta.png'});
   await dialog.getByLabel('Explorar nivel').selectOption('1');
   await dialog.getByRole('button',{name:'Ver desde arriba'}).click();
   await expect(dialog.locator('.indoor-floor-description')).toContainText('baño masculino verde');
   await page.screenshot({path:'tmp/fcet-piso2.png'});
  }
  await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await dialog.getByRole('button',{name:'Pausar',exact:true}).click();
  await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();
  await expect(dialog.locator('.indoor-status')).toContainText('primer piso');
  await dialog.locator('summary').click();await expect(dialog.getByRole('link',{name:'Frente DECANATO FCET'})).toHaveAttribute('href',/fcet_original_08.webp$/);
  if(office==='Decanatura'){
   await page.setViewportSize({width:390,height:844});expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
   await page.screenshot({path:'tmp/fcet-mobile.png'});await page.setViewportSize({width:1440,height:1000});
  }
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});

test('FCET divide el frente del primer piso entre decanato izquierdo y vice derecho',async({page})=>{
 await page.route('**/fcet-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/fcet-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulos locales resueltos por Vite.
  const {buildFcet,FCET_FLOOR_HEIGHT}=await import('/src/fcet-model.ts');
  // @ts-expect-error Módulos locales resueltos por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const parent={add:()=>{}};const dean=buildFcet(parent,false),vice=buildFcet(parent,true);
  return {registry:indoorFacultyForName('Facultad de Ciencias Exactas y Tecnología'),levels:dean.floors.length,stairs:dean.stairGroups.length,height:FCET_FLOOR_HEIGHT+.35,dean:dean.end.toArray(),vice:vice.end.toArray(),deanPoints:dean.points.map((p:{toArray:()=>number[]})=>p.toArray()),vicePoints:vice.points.map((p:{toArray:()=>number[]})=>p.toArray()),stops:dean.stops,entry:dean.points[0].toArray(),stairsZ:dean.stairGroups[0].children.map((p:{position:{z:number}})=>p.position.z)};
 });
 expect(result.entry[0]).toBeLessThan(-14);expect(result.entry[2]).toBe(0);expect(Math.max(...result.stairsZ)).toBeLessThan(3);expect(Math.min(...result.stairsZ)).toBeGreaterThan(-3);
 expect(result.registry).toBe('FCET');expect(result.levels).toBe(3);expect(result.stairs).toBe(2);
 expect(result.dean[1]).toBeCloseTo(result.height);expect(result.vice[1]).toBeCloseTo(result.height);
 expect(result.vicePoints.slice(0,-3)).toEqual(result.deanPoints.slice(0,-3));
 expect(result.dean[0]).toBeLessThan(result.vice[0]);
 expect(result.dean).toEqual([-2.4,result.height,-17.7]);
 expect(result.vice).toEqual([3.4,result.height,-17.7]);
 expect(result.vice).not.toEqual(result.dean);expect(result.stops).toHaveLength(4);
 expect(result.stops.every((value:number,i:number)=>i===0||value>result.stops[i-1])).toBe(true);
});
