import {test,expect} from '@playwright/test';

test('Hábitat ofrece destinos distintos en planta baja desde la misma entrada',async({page})=>{
 await page.route('**/habitat-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/habitat-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildHabitat}=await import('/src/habitat-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const dean=buildHabitat({add:()=>{}},false),vice=buildHabitat({add:()=>{}},true);
  return {registry:indoorFacultyForName('Facultad de Ciencias del Hábitat, Diseño y Arte'),levels:dean.floors.length,stairs:dean.stairGroups.length,route:dean.points.map((p:{x:number;y:number;z:number})=>[p.x,p.y,p.z]),dean:dean.end.toArray(),vice:vice.end.toArray(),entry:dean.points[0].toArray(),viceEntry:vice.points[0].toArray(),ys:dean.points.concat(vice.points).map((p:{y:number})=>p.y),stops:dean.stops};
 });
 expect(result.registry).toBe('HABITAT');expect(result.levels).toBe(5);expect(result.stairs).toBe(4);expect(result.route.slice(0,-2).every((p:number[])=>Math.abs(p[0])>26||Math.abs(p[2])>6)).toBe(true);expect(result.dean).not.toEqual(result.vice);expect(result.entry).toEqual(result.viceEntry);
 expect(result.dean[2]).toBeLessThan(-3);expect(result.vice[2]).toBeLessThan(-3);expect(result.route[2]).toEqual([-29,.35,-9]);expect(result.dean[1]).toBe(.35);expect(result.vice[1]).toBe(.35);expect(result.ys.every((y:number)=>y<1)).toBe(true);expect(result.stops).toHaveLength(3);
});
