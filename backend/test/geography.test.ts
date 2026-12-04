import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Cada facultad conserva dos oficinas y admite puertas reportadas por separado', async () => {
  const data = JSON.parse(await readFile(new URL('../data/oficinas.geojson', import.meta.url), 'utf8'));
  assert.equal(data.features.length, 36);

  const faculties = new Map<string, any[]>();
  for (const feature of data.features) {
    const name = feature.properties.facultad;
    faculties.set(name, [...(faculties.get(name) || []), feature]);
  }
  assert.equal(faculties.size, 18);
  for (const features of faculties.values()) assert.equal(features.length, 2);
  assert.ok(new Set(data.features.map((feature: any) => feature.geometry.coordinates.join(','))).size >= 18);

  const modules = JSON.parse(await readFile(new URL('../data/layers/modulos.geojson', import.meta.url), 'utf8'));
  assert.ok(modules.features.length >= 70);
  for (const feature of data.features) {
    const coordinateSource = String(feature.properties.fuente_coordenada || '');
    const fieldRecord = String(feature.properties.fuente_registro || '');
    assert.ok(coordinateSource.startsWith('https:') || fieldRecord.includes('Registro_ubicaciones.docx'));
    if (feature.properties.nivel_geografico === 'modulo_institucional') {
      const module = modules.features.find((item: any) => item.properties.modulo === feature.properties.modulo_referencia);
      assert.ok(module);
      const [lat, lng] = module.properties.centro_publicado;
      assert.deepEqual(feature.geometry.coordinates, [lng, lat]);
    }
  }
});

test('Superficies y longitudes están expresadas en metros y geometrías válidas', async () => {
  for (const name of ['modulos', 'sedes', 'edificios', 'senderos']) {
    const layer = JSON.parse(await readFile(new URL(`../data/layers/${name}.geojson`, import.meta.url), 'utf8'));
    for (const feature of layer.features) {
      assert.equal(feature.properties.geometria_valida, true, feature.properties.codigo);
      const value = name === 'senderos' ? feature.properties.longitud_m : feature.properties.area_m2;
      assert.ok(Number.isFinite(value) && value > 0, feature.properties.codigo);
      assert.ok(['Elipsoide WGS84; QgsDistanceArea', ...(name === 'senderos' ? ['Haversine; radio medio terrestre'] : [])].includes(feature.properties.metodo_medicion));
    }
  }
});

test('Infraestructura complementaria distingue cartografía pública, referencias y reportes del equipo', async () => {
  const accesses = JSON.parse(await readFile(new URL('../data/layers/accesos_facultades.geojson', import.meta.url), 'utf8'));
  const gardens = JSON.parse(await readFile(new URL('../data/layers/jardines.geojson', import.meta.url), 'utf8'));
  const services = JSON.parse(await readFile(new URL('../data/layers/servicios.geojson', import.meta.url), 'utf8'));
  const extinguishers = JSON.parse(await readFile(new URL('../../web/public/extintores.geojson', import.meta.url), 'utf8'));

  assert.equal(accesses.features.length, 18);
  assert.equal(new Set(accesses.features.map((feature: any) => feature.properties.facultad)).size, 18);
  assert.equal(extinguishers.features.length, 20);
  assert.equal(new Set(extinguishers.features.map((feature: any) => feature.properties.facultad)).size, 18);
  assert.equal(gardens.features.length, 25);
  assert.deepEqual(services.features.reduce((counts: any, feature: any) => ({ ...counts, [feature.properties.tipo]: (counts[feature.properties.tipo] || 0) + 1 }), {}), { biblioteca: 2, bano: 8, modulo_servicios: 1 });

  for (const feature of accesses.features) {
    assert.ok(['pendiente_de_verificacion', 'reportado_por_equipo'].includes(feature.properties.estado));
    if (feature.properties.estado === 'pendiente_de_verificacion') assert.match(feature.properties.precision, /no representa|no representa una puerta/i);
    else assert.ok(feature.properties.foto_urls.length > 0);
  }
  for (const feature of [...gardens.features, ...services.features, ...extinguishers.features]) {
    assert.ok(['cartografia_osm', 'pendiente_de_verificacion', 'reportado_por_equipo'].includes(feature.properties.estado));
    assert.ok(String(feature.properties.fuente).startsWith('https://') || String(feature.properties.fuente).endsWith('.docx'));
  }

  const ficctBathroom = services.features.find((feature: any) => feature.properties.codigo === 'REPORTADO-BANO-FICCT');
  const ficctExtinguisher = extinguishers.features.find((feature: any) => feature.properties.codigo === 'REPORTADO-EXT-FICCT');
  const veterinaryBathroom = services.features.find((feature: any) => feature.properties.codigo === 'REPORTADO-BANO-VETERINARIA-PB');
  const fireConnection = extinguishers.features.find((feature: any) => feature.properties.codigo === 'SISTEMA-INCENDIOS-POLI-2');
  assert.match(ficctBathroom.properties.pisos, /Planta baja.*piso 4/);
  assert.match(ficctExtinguisher.properties.pisos, /Planta baja.*piso 4/);
  assert.equal(veterinaryBathroom.properties.piso, 'Planta baja');
  assert.equal(fireConnection.properties.tipo, 'sistema_contra_incendios');
});

test('FCET tiene referencia aportada propia y conserva Económicas en su módulo',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/oficinas.geojson',import.meta.url),'utf8'));
 const fcet=data.features.filter((f:any)=>f.properties.facultad==='Facultad de Ciencias Exactas y Tecnología');
 const economics=data.features.find((f:any)=>f.properties.facultad==='Facultad de Ciencias Económicas y Empresariales'&&f.properties.tipo==='DECANATURA');
 assert.equal(fcet.length,2);
 for(const office of fcet){
  assert.deepEqual(office.geometry.coordinates,[-63.195723,-17.775505]);
  assert.equal(office.properties.nivel_geografico,'referencia_aportada');
  assert.match(office.properties.piso,/^1 /);
  assert.match(office.properties.precision,/no representa una puerta exacta/);
  assert.notDeepEqual(office.geometry.coordinates,economics.geometry.coordinates);
 }
 assert.equal(economics.properties.nivel_geografico,'modulo_institucional');
});

test('Contables se reubica en el módulo 213 manteniendo el punto como referencia de edificio',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/oficinas.geojson',import.meta.url),'utf8'));
 const offices=data.features.filter((f:any)=>f.properties.facultad==='Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas');
 assert.equal(offices.length,2);
 for(const office of offices){
  assert.equal(office.properties.modulo_referencia,'213');
  assert.deepEqual(office.geometry.coordinates,[-63.19408357143403,-17.776299772837916]);
  assert.equal(office.properties.nivel_geografico,'referencia_aportada');
  assert.match(office.properties.precision,/no puerta exacta/);assert.match(office.properties.piso,/^0 /);
 }
});


test('Humanidades usa el módulo 254 junto al curichi y oficinas en PB',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/oficinas.geojson',import.meta.url),'utf8'));
 const modules=JSON.parse(await readFile(new URL('../data/layers/modulos.geojson',import.meta.url),'utf8'));
 const module=modules.features.find((m:any)=>m.properties.modulo==='254');const [lat,lng]=module.properties.centro_publicado;
 const offices=data.features.filter((f:any)=>f.properties.facultad==='Facultad de Humanidades');assert.equal(offices.length,2);
 for(const office of offices){assert.equal(office.properties.modulo_referencia,'254');assert.deepEqual(office.geometry.coordinates,[lng,lat]);assert.equal(office.properties.latitud,lat);assert.equal(office.properties.longitud,lng);assert.match(office.properties.piso,/^0 /);assert.match(office.properties.precision,/no puerta exacta/)}
});


test('Económicas conserva decanato en primer piso del 244 y mueve vice al edificio señalado',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/oficinas.geojson',import.meta.url),'utf8'));
 const offices=data.features.filter((f:any)=>f.properties.facultad==='Facultad de Ciencias Económicas y Empresariales');assert.equal(offices.length,2);
 const dean=offices.find((f:any)=>f.properties.tipo==='DECANATURA'),vice=offices.find((f:any)=>f.properties.tipo==='VICEDECANATURA');
 assert.equal(dean.properties.modulo_referencia,'244');assert.match(dean.properties.piso,/^1 /);assert.equal(dean.properties.nivel_geografico,'modulo_institucional');
 assert.equal(vice.properties.edificio_referencia,'OSM-W250729604');assert.equal(vice.properties.modulo_referencia,'257');assert.match(vice.properties.piso,/^0 /);assert.equal(vice.properties.nivel_geografico,'referencia_aportada');assert.match(vice.properties.precision,/no puerta exacta/);assert.notDeepEqual(vice.geometry.coordinates,dean.geometry.coordinates);
 assert.equal(vice.geometry.coordinates[0],vice.properties.longitud);assert.equal(vice.geometry.coordinates[1],vice.properties.latitud);
 const buildings=JSON.parse(await readFile(new URL('../data/layers/edificios.geojson',import.meta.url),'utf8'));const building=buildings.features.find((f:any)=>f.properties.codigo===vice.properties.edificio_referencia);assert.ok(building);
 const ring=building.geometry.coordinates[0];const [x,y]=vice.geometry.coordinates;assert.ok(x>Math.min(...ring.map((p:number[])=>p[0]))&&x<Math.max(...ring.map((p:number[])=>p[0])));assert.ok(y>Math.min(...ring.map((p:number[])=>p[1]))&&y<Math.max(...ring.map((p:number[])=>p[1])));
});
