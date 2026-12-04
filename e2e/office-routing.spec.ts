import {test,expect} from '@playwright/test';

test('FICCT llega por el sendero frontal sin modificar el inventario',async({page})=>{
 await page.route('**/route-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.route('**/src/routing.ts*',route=>route.fulfill({contentType:'application/javascript',body:`
 export async function walkingRoute(origin,destination){
  return {points:[origin,origin[0]===0?[0,0]:destination],distanceKm:1,durationMinutes:12,instructions:['Seguí el sendero']};
 }`}));
 await page.goto('/route-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {walkingRouteToOffice,officeRouteDestination}=await import('/src/office-routing.ts');
  const office={properties:{facultad:'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones',tipo:'DECANATURA'},geometry:{type:'Point',coordinates:[-63.19505989551545,-17.776340160314223]}};
  const before=JSON.stringify(office);
  const dean=await walkingRouteToOffice([-17.777,-63.196],office);
  const vice=await walkingRouteToOffice([-17.777,-63.196],{...office,properties:{...office.properties,tipo:'VICEDECANATURA'}});
  const other={...office,properties:{facultad:'Otra facultad'}};
  const regular=await walkingRouteToOffice([-17.777,-63.196],other);
  let farError='';try{await walkingRouteToOffice([0,0],office)}catch(error){farError=(error as Error).message}
  return {dean,vice,destination:officeRouteDestination(office),regular,regularDestination:officeRouteDestination(other),unchanged:before===JSON.stringify(office),farError};
 });
 expect(result.unchanged).toBe(true);
 expect(result.dean.points.at(-1)).toEqual(result.destination);
 expect(result.vice.points).toEqual(result.dean.points);
 expect(result.destination[0]).toBeCloseTo(-17.7760263,6);
 const approach=result.dean.points.at(-2)!;
 expect(approach[0]).toBeGreaterThan(result.destination[0]);
 expect(Math.abs(approach[1]-result.destination[1])).toBeLessThan(.00003);
 expect(result.dean.distanceKm).toBeGreaterThan(1);
 expect(result.dean.instructions.at(-1)).toContain('acceso frontal');
 expect(result.regular.points).toHaveLength(2);
 expect(result.regular.points.at(-1)).toEqual(result.regularDestination);
 expect(result.farError).toContain('no alcanzó el sendero');
});

test('Contables usa módulo 213 y el acceso con giros desde la vía norte',async({page})=>{
 await page.route('**/route-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.route('**/src/routing.ts*',route=>route.fulfill({contentType:'application/javascript',body:`export async function walkingRoute(origin,destination){return {points:[origin,destination],distanceKm:1,durationMinutes:12,instructions:[]}}`}));
 await page.goto('/route-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {walkingRouteToOffice,officeRouteDestination}=await import('/src/office-routing.ts');
  const office={properties:{facultad:'Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas',modulo_referencia:'213',tipo:'DECANATURA'},geometry:{type:'Point',coordinates:[-63.19408357143403,-17.776299772837916]}};
  const before=JSON.stringify(office);
  const dean=await walkingRouteToOffice([-17.7765,-63.195],office);
  const vice=await walkingRouteToOffice([-17.7765,-63.195],{...office,properties:{...office.properties,tipo:'VICEDECANATURA'}});
  return {dean,vice,destination:officeRouteDestination(office),unchanged:before===JSON.stringify(office)};
 });
 expect(result.unchanged).toBe(true);expect(result.vice.points).toEqual(result.dean.points);
 expect(result.dean.points[1]).toEqual([-17.7760079,-63.1941212]);
 expect(result.dean.points.at(-1)).toEqual(result.destination);
 expect(result.destination).toEqual([-17.776414,-63.19415]);
 expect(result.dean.points.length).toBeGreaterThan(5);
 expect(result.dean.distanceKm).toBeGreaterThan(1);expect(result.dean.instructions.at(-1)).toContain('módulo 213');
});


test('Jurídicas llega por el segundo anillo siguiendo los giros del croquis',async({page})=>{
 await page.route('**/route-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.route('**/src/routing.ts*',route=>route.fulfill({contentType:'application/javascript',body:`export async function walkingRoute(origin,destination){return {points:[origin,origin[0]===0?[0,0]:destination],distanceKm:1,durationMinutes:12,instructions:[]}}`}));
 await page.goto('/route-preview');
 const result=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {walkingRouteToOffice,officeRouteDestination}=await import('/src/office-routing.ts');
  const office={properties:{facultad:'Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales',tipo:'DECANATURA'},geometry:{type:'Point',coordinates:[-63.1929688,-17.7792048]}};
  const before=JSON.stringify(office),dean=await walkingRouteToOffice([-17.78,-63.194],office),vice=await walkingRouteToOffice([-17.78,-63.194],{...office,properties:{...office.properties,tipo:'VICEDECANATURA'}});
  let error='';try{await walkingRouteToOffice([0,0],office)}catch(e){error=(e as Error).message}
  return {dean,vice,destination:officeRouteDestination(office),unchanged:JSON.stringify(office)===before,error};
 });
 expect(result.unchanged).toBe(true);expect(result.dean.points).toEqual(result.vice.points);expect(result.dean.points[1]).toEqual([-17.7785216,-63.1932072]);expect(result.dean.points.at(-1)).toEqual(result.destination);expect(result.dean.points.length).toBeGreaterThan(6);expect(result.dean.instructions.at(-1)).toContain('planta baja');expect(result.error).toContain('segundo anillo');
});


test('Hábitat llega por fuera desde la avenida y distingue las puertas',async({page})=>{
 await page.route('**/route-preview',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.route('**/src/routing.ts*',route=>route.fulfill({contentType:'application/javascript',body:`export async function walkingRoute(origin,destination){return {points:[origin,origin[0]===0?[0,0]:destination],distanceKm:1,durationMinutes:12,instructions:[]}}`}));
 await page.goto('/route-preview');
 const r=await page.evaluate(async()=>{
  // @ts-expect-error Módulo TypeScript servido por Vite.
  const {walkingRouteToOffice,officeRouteDestination}=await import('/src/office-routing.ts');
  const o={geometry:{type:'Point',coordinates:[-63.1920414,-17.770087]},properties:{facultad:'Facultad de Ciencias del Hábitat, Diseño y Arte',tipo:'DECANATURA'}},v={...o,properties:{...o.properties,tipo:'VICEDECANATURA'}};
  const before=JSON.stringify(o),dean=await walkingRouteToOffice([-17.771,-63.193],o),vice=await walkingRouteToOffice([-17.771,-63.193],v);let error='';try{await walkingRouteToOffice([0,0],o)}catch(e){error=(e as Error).message}
  return {dean,vice,destination:officeRouteDestination(o),viceDestination:officeRouteDestination(v),unchanged:JSON.stringify(o)===before,error};
 });
 expect(r.unchanged).toBe(true);expect(r.dean.points[1]).toEqual([-17.77026,-63.19208]);expect(r.dean.points.at(-1)).toEqual(r.destination);expect(r.vice.points.at(-1)).toEqual(r.viceDestination);expect(r.destination).not.toEqual(r.viceDestination);expect(r.error).toContain('Av. San Martín');
});
