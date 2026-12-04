import {test,expect} from '@playwright/test';

// Monta el mismo módulo del visor sin depender de mosaicos ni claves externas.
test('Recorrido interior FICCT: pasos, reproducción, corte y cierre',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/indoor-preview',route=>route.fulfill({contentType:'text/html',body:'<html lang="es"><body><button id="open">Abrir</button><script type="module">import {openIndoorTour} from "/src/indoor.ts";document.querySelector("button").onclick=()=>openIndoorTour("Decanatura");</script></body></html>'}));
 await page.goto('/indoor-preview');await page.getByRole('button',{name:'Abrir',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await expect(dialog.getByRole('heading',{name:'Decanatura · FICCT'})).toBeVisible();
 await expect(dialog.locator('canvas')).toBeVisible();await expect(dialog).toContainText('pendientes de confirmar');
 await dialog.locator('.indoor-steps button').nth(1).click();await expect(dialog.locator('.indoor-status')).toContainText('piso 1');
 await dialog.getByRole('button',{name:'Ver recorrido',exact:true}).click();await expect(dialog.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
 await dialog.getByRole('button',{name:'Pausar',exact:true}).click();await expect(dialog.getByRole('button',{name:'Continuar',exact:true})).toBeVisible();
 await dialog.getByLabel('Abrir edificio para ver el interior').uncheck();await dialog.getByLabel('Abrir edificio para ver el interior').check();
 await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();await expect(dialog.locator('.indoor-status')).toContainText('tercer piso');
 await page.screenshot({path:'tmp/ficct-interior-desktop.png'});
 await dialog.getByLabel('Explorar nivel').selectOption('0');await expect(dialog.locator('.indoor-floor-description')).toContainText('bancos sin respaldo');
 await dialog.getByRole('button',{name:'Ver desde arriba'}).click();await page.screenshot({path:'tmp/ficct-pb-planta.png'});
 await dialog.getByLabel('Explorar nivel').selectOption('1');await expect(dialog.locator('.indoor-floor-description')).toContainText('puerta central de vidrio');
 await dialog.getByRole('button',{name:'Ver desde arriba'}).click();await page.screenshot({path:'tmp/ficct-piso1-balcon.png'});
 await dialog.getByLabel('Explorar nivel').selectOption('3');await expect(dialog.locator('.indoor-floor-description')).toContainText('decanatura a la derecha');
 await dialog.getByRole('button',{name:'Ver desde arriba'}).click();await page.screenshot({path:'tmp/ficct-piso3-planta.png'});
 await dialog.getByLabel('Explorar nivel').selectOption('4');await expect(dialog.locator('.indoor-floor-description')).toContainText('auditorio');
 await page.screenshot({path:'tmp/ficct-piso4.png'});
 await dialog.getByRole('button',{name:'Ver todo',exact:true}).click();
 await page.setViewportSize({width:390,height:844});await expect(dialog.locator('canvas')).toBeVisible();
 expect(await dialog.evaluate(element=>element.scrollWidth<=window.innerWidth)).toBe(true);
 await page.screenshot({path:'tmp/ficct-interior-mobile.png'});
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 await page.getByRole('button',{name:'Abrir',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('button',{name:'Cerrar recorrido interior'}).click();await expect(page.getByRole('dialog')).toHaveCount(0);expect(errors).toEqual([]);
});

test('Decanatura y vicedecanatura tienen destinos distintos en el piso 3',async({page})=>{
 await page.route('**/indoor-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/indoor-preview');
 const model=await page.evaluate(async()=>{
  // @ts-expect-error Vite resuelve estos módulos TypeScript en el navegador.
  const {buildFicct,FLOOR_HEIGHT}=await import('/src/ficct-model.ts');
  const parent={add:()=>{}};
  const dean=buildFicct(parent,false),vice=buildFicct(parent,true);
  return {levels:dean.floors.length,stairs:dean.stairGroups.length,dean:dean.end.toArray(),vice:vice.end.toArray(),targetHeight:3*FLOOR_HEIGHT+.4,stops:dean.stops,entry:dean.points[0].toArray()};
 });
 expect(model.levels).toBe(5);expect(model.stairs).toBe(4);
 expect(model.dean[1]).toBeCloseTo(model.targetHeight);expect(model.vice[1]).toBeCloseTo(model.targetHeight);
 expect(model.dean[2]).toBeLessThan(0);expect(model.vice[2]).toBeGreaterThan(0);
 expect(model.entry[0]).toBeLessThan(-18);expect(model.stops).toHaveLength(5);
 expect(model.stops.at(-1)).toBe(1);expect(model.stops.every((stop:number,i:number)=>i===0||stop>model.stops[i-1])).toBe(true);
 // @ts-expect-error Módulo servido por Vite, ajeno a la resolución de Playwright.
 await page.evaluate(async()=>{const {openIndoorTour}=await import('/src/indoor.ts');openIndoorTour('Vicedecanatura')});
 await expect(page.getByRole('heading',{name:'Vicedecanatura · FICCT'})).toBeVisible();
 await expect(page.locator('.indoor-steps button').last()).toContainText('izquierda: vicedecanatura');
});

test('CLAVE alterna sus dos frases cada diez segundos',async({page})=>{
 await page.route('**/indoor-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/indoor-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo local resuelto por Vite.
  const {buildFicct}=await import('/src/ficct-model.ts');
  const model=buildFicct({add:()=>{}},false);
  const initial=model.characterDialogue.userData.text;
  const unchanged=model.updateCharacterDialogue(9999);
  const second=model.updateCharacterDialogue(10000);
  const stillSecond=model.updateCharacterDialogue(19999);
  const repeated=model.updateCharacterDialogue(20000);
  return {initial,unchanged,second,stillSecond,repeated,floor:model.characterDialogue.parent===model.floors[0]};
 });
 expect(result.initial).toBe('10 razones por las que CLAVE debió ganar');
 expect(result.unchanged).toBe(null);expect(result.second).toBe('CLAVE era clave');
 expect(result.stillSecond).toBe(null);expect(result.repeated).toBe(result.initial);expect(result.floor).toBe(true);
});
