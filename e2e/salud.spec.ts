import {test,expect} from '@playwright/test';

test('Salud ofrece cuatro niveles y destinos de PB separados',async({page})=>{
 await page.route('**/salud-preview',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/salud-preview');
 const m=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildSalud}=await import('/src/salud-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {showFacultyMarker}=await import('/src/faculty-presentation.ts');
  const a=buildSalud({add:()=>{}},false),b=buildSalud({add:()=>{}},true);
  return {levels:a.floors.length,stairs:a.stairGroups.map((g:{userData:{lowerFloor:number}})=>g.userData.lowerFloor),dean:a.end.toArray(),vice:b.end.toArray(),heights:a.points.concat(b.points).map((p:{y:number})=>p.y),blocks:a.floors.map((f:{children:{name:string}[]})=>f.children.filter(o=>o.name.startsWith('salud-')).map(o=>o.name)),registry:indoorFacultyForName('Facultad de Ciencias de la Salud Humana'),pharma:showFacultyMarker('Facultad de Ciencias Farmacéuticas y Bioquímicas'),health:showFacultyMarker('Facultad de Ciencias de la Salud Humana')};
 });
 expect(m.levels).toBe(4);expect(m.registry).toBe('SALUD');expect(m.pharma).toBe(false);expect(m.health).toBe(true);
 expect(m.stairs.filter((f:number)=>f===0)).toHaveLength(4);expect(m.stairs.filter((f:number)=>f===1)).toHaveLength(3);expect(m.stairs.filter((f:number)=>f===2)).toHaveLength(3);
 expect(m.dean).not.toEqual(m.vice);expect(m.dean[1]).toBe(.35);expect(m.vice[1]).toBe(.35);expect(Math.max(...m.heights)).toBeLessThan(.5);
 expect(m.blocks[0]).toHaveLength(5);expect(m.blocks[3]).toHaveLength(4);
});
