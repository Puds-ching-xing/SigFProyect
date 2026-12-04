import {test,expect} from '@playwright/test';

test('Veterinaria conserva tres niveles, dos escaleras por tramo y jardín lateral',async({page})=>{
 await page.route('**/veterinaria-preview',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));await page.goto('/veterinaria-preview');
 const r=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {buildVeterinaria}=await import('/src/veterinaria-model.ts');
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {indoorFacultyForName}=await import('/src/indoor-registry.ts');
  const a=buildVeterinaria({add:()=>{}},false),b=buildVeterinaria({add:()=>{}},true);
  return {registry:indoorFacultyForName('Facultad de Ciencias Veterinarias'),levels:a.floors.length,stairs:a.stairGroups.map((g:{userData:{lowerFloor:number}})=>g.userData.lowerFloor),dean:a.end.toArray(),vice:b.end.toArray(),ys:a.points.concat(b.points).map((p:{y:number})=>p.y),names:a.outside.children.map((o:{name:string})=>o.name),doors:a.floors[0].children.filter((o:{name:string})=>o.name.startsWith('veterinaria-door-')).map((o:{name:string})=>o.name)};
 });
 expect(r.registry).toBe('VETERINARIA');expect(r.levels).toBe(3);expect(r.stairs.filter((f:number)=>f===0)).toHaveLength(2);expect(r.stairs.filter((f:number)=>f===1)).toHaveLength(2);
 expect(r.vice[2]).toBeLessThan(r.dean[2]);expect(r.dean[0]).toBeLessThan(-1.8);expect(r.vice[0]).toBeLessThan(-1.8);expect(Math.max(...r.ys)).toBeLessThan(.5);
 expect(r.names).toContain('veterinaria-green-area');expect(r.names).toContain('veterinaria-flowers');expect(r.names.filter((n:string)=>n==='veterinaria-tree')).toHaveLength(8);expect(r.names.filter((n:string)=>n==='veterinaria-bench')).toHaveLength(4);expect(r.doors).toContain('veterinaria-door-BIBLIOTECA-EXTERIOR');
});
