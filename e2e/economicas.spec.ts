import {test,expect} from '@playwright/test';

test('Económicas distingue escenas y pisos de ambas oficinas',async({page})=>{
 await page.route('**/economicas-preview',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/economicas-preview');
 const r=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildEconomicas,ECONOMICAS_FLOOR_HEIGHT}=await import('/src/economicas-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const d=buildEconomicas({add:()=>{}},false),v=buildEconomicas({add:()=>{}},true);
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildFcet}=await import('/src/fcet-model.ts');const tech=buildFcet({add:()=>{}},false);
  return {sameBuilding:d.floors[0].children.length===tech.floors[0].children.length&&d.stairGroups[0].children.length===tech.stairGroups[0].children.length,tech:tech.end.toArray(),registry:indoorFacultyForName('Facultad de Ciencias Económicas y Empresariales'),h:ECONOMICAS_FLOOR_HEIGHT,dean:d.end.toArray(),vice:v.end.toArray(),levels:[d.floors.length,v.floors.length],contexts:[d.outside.children.filter((o:{name:string})=>o.name==='economicas-closed-context').length,v.outside.children.filter((o:{name:string})=>o.name==='economicas-closed-context').length],stairs:[d.stairGroups.length,v.stairGroups.length],viceYs:v.points.map((p:{y:number})=>p.y)};
 });
 expect(r.sameBuilding).toBe(true);expect(r.dean[1]).toBe(r.tech[1]);expect(r.dean[2]).toBe(-r.tech[2]);expect(r.vice[2]).toBeGreaterThan(8);expect(r.registry).toBe('ECONOMICAS');expect(r.levels).toEqual([3,3]);expect(r.dean[1]).toBeCloseTo(r.h+.35);expect(r.vice[1]).toBe(.35);expect(Math.max(...r.viceYs)).toBeLessThan(.5);expect(r.contexts).toEqual([0,4]);expect(r.stairs).toEqual([2,2]);
});
